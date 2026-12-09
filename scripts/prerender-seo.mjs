import assert from 'node:assert/strict'
import { createServer as createHttpServer } from 'node:http'
import { readFile, mkdir, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { createElement, StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { createServer as createViteServer } from 'vite'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const optionIndex = process.argv.indexOf('--outDir')
const requestedOutDir =
  (optionIndex >= 0 ? process.argv[optionIndex + 1] : undefined) ??
  process.env.PORTFOLIO_BUILD_OUT_DIR ??
  'dist'
const outputDirectory = path.resolve(projectRoot, requestedOutDir)
const distRoot = path.resolve(projectRoot, 'dist')

if (outputDirectory !== distRoot && !outputDirectory.startsWith(distRoot + path.sep)) {
  throw new Error('Prerender output must stay inside dist/.')
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function safeJson(value) {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
}

const vite = await createViteServer({
  configFile: path.join(projectRoot, 'vite.config.ts'),
  root: projectRoot,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
})

let publicSeoRoutes
let notFoundSeo
let siteOrigin
let siteBrandName
let PrerenderApp
let ErrorBoundary
let ScrollToTop
let MemoryRouter

try {
  const [seoModule, siteModule, appModule, errorModule, scrollModule, routerModule] =
    await Promise.all([
      vite.ssrLoadModule('/src/data/seo-routes.ts'),
      vite.ssrLoadModule('/src/data/site.ts'),
      vite.ssrLoadModule('/src/seo/prerender-app.tsx'),
      vite.ssrLoadModule('/src/components/common/error-boundary.tsx'),
      vite.ssrLoadModule('/src/components/common/scroll-to-top.tsx'),
      import('react-router-dom'),
    ])

  publicSeoRoutes = seoModule.publicSeoRoutes
  notFoundSeo = seoModule.notFoundSeo
  siteOrigin = siteModule.siteOrigin
  siteBrandName = siteModule.siteBrandName
  PrerenderApp = appModule.default
  ErrorBoundary = errorModule.ErrorBoundary
  ScrollToTop = scrollModule.ScrollToTop
  MemoryRouter = routerModule.MemoryRouter

  const baseTemplate = await readFile(path.join(outputDirectory, 'index.html'), 'utf8')
  const expectedRoot = '<div id="root"></div>'

  assert(baseTemplate.includes(expectedRoot), 'Vite HTML shell is missing the app root.')
  assert(
    baseTemplate.includes('<!-- ROUTE_SEO_START -->') &&
      baseTemplate.includes('<!-- ROUTE_SEO_END -->'),
    'Vite HTML shell is missing the route metadata markers.',
  )
  assert(publicSeoRoutes.length === 12, 'Expected five public pages and seven public case studies.')
  assert(
    new Set(publicSeoRoutes.map(route => route.path)).size === publicSeoRoutes.length,
    'Public route paths must be unique.',
  )
  assert(
    new Set(publicSeoRoutes.map(route => route.title)).size === publicSeoRoutes.length,
    'Public route titles must be unique.',
  )
  assert(
    new Set(publicSeoRoutes.map(route => route.description)).size === publicSeoRoutes.length,
    'Public route descriptions must be unique.',
  )

  const routeHead = route => {
    const canonicalUrl = new URL(route.path, siteOrigin).href
    const imageUrl = new URL(route.image, siteOrigin).href
    const imageAlt = escapeHtml(route.imageAlt)
    const title = escapeHtml(route.title)
    const description = escapeHtml(route.description)
    const schema = route.structuredData
      ? '<script id="structured-data" type="application/ld+json">' +
        safeJson(route.structuredData) +
        '</script>'
      : ''

    return [
      '<title>' + title + '</title>',
      '<meta name="description" content="' + description + '" />',
      '<meta name="author" content="Randhu Paksi Membumi" />',
      '<link rel="canonical" href="' + canonicalUrl + '" />',
      '<meta property="og:type" content="website" />',
      '<meta property="og:site_name" content="' + escapeHtml(siteBrandName) + '" />',
      '<meta property="og:url" content="' + canonicalUrl + '" />',
      '<meta property="og:title" content="' + title + '" />',
      '<meta property="og:description" content="' + description + '" />',
      '<meta property="og:locale" content="en_US" />',
      '<meta property="og:image" content="' + imageUrl + '" />',
      '<meta property="og:image:alt" content="' + imageAlt + '" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      '<meta name="twitter:title" content="' + title + '" />',
      '<meta name="twitter:description" content="' + description + '" />',
      '<meta name="twitter:image" content="' + imageUrl + '" />',
      '<meta name="twitter:image:alt" content="' + imageAlt + '" />',
      schema,
    ]
      .filter(Boolean)
      .join('\n    ')
  }

  const errorHead = [
    '<title>' + escapeHtml(notFoundSeo.title) + '</title>',
    '<meta name="description" content="' + escapeHtml(notFoundSeo.description) + '" />',
    '<meta name="robots" content="' + notFoundSeo.robots + '" />',
  ].join('\n    ')

  const renderRoute = (pathname, route) => {
    const tree = createElement(
      StrictMode,
      null,
      createElement(
        ErrorBoundary,
        null,
        createElement(
          MemoryRouter,
          { initialEntries: [pathname] },
          createElement(ScrollToTop),
          createElement(PrerenderApp),
        ),
      ),
    )
    let markup = renderToString(tree)
    const resources = []
    markup = markup.replace(/<link rel="preload"[^>]*\/?\s*>/g, tag => {
      resources.push(tag)
      return ''
    })
    const resourceHrefs = new Set()
    const headResources = resources.filter(tag => {
      const href = tag.match(/\bhref="([^"]+)"/)?.[1]
      if (!href || resourceHrefs.has(href)) return false
      resourceHrefs.add(href)
      return true
    })
    if (route?.path === '/' && !resourceHrefs.has('/images/profile/randhu-no-bg-clean.webp')) {
      headResources.push(
        '<link rel="preload" href="/images/profile/randhu-no-bg-clean.webp" as="image" type="image/webp" fetchpriority="high" />',
      )
    }

    const metadata = route ? routeHead(route) : errorHead
    const html = baseTemplate
      .replace(
        /<!-- ROUTE_SEO_START -->[\s\S]*?<!-- ROUTE_SEO_END -->/,
        [...headResources, metadata].filter(Boolean).join('\n    '),
      )
      .replace(expectedRoot, '<div id="root">' + markup + '</div>')

    assert(html.includes('<h1'), 'Rendered route ' + pathname + ' has no visible h1.')
    assert(html.includes('lang="en"'), 'Rendered route ' + pathname + ' is not marked as English.')
    return html
  }

  const staticPagePath = pathname => (pathname === '/' ? 'index.html' : pathname.slice(1) + '.html')

  for (const route of publicSeoRoutes) {
    const html = renderRoute(route.path, route)
    const destination = path.join(outputDirectory, staticPagePath(route.path))
    await mkdir(path.dirname(destination), { recursive: true })
    await writeFile(destination, html, 'utf8')
    await stat(path.join(outputDirectory, route.image.slice(1)))
  }

  const errorHtml = renderRoute('/__seo_not_found__', null)
  await writeFile(path.join(outputDirectory, '404.html'), errorHtml, 'utf8')

  const robotsTxt =
    'User-agent: *\nAllow: /\n\nSitemap: ' + new URL('/sitemap.xml', siteOrigin).href + '\n'
  const sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    publicSeoRoutes
      .map(
        route => '  <url><loc>' + escapeXml(new URL(route.path, siteOrigin).href) + '</loc></url>',
      )
      .join('\n') +
    '\n</urlset>\n'

  await writeFile(path.join(outputDirectory, 'robots.txt'), robotsTxt, 'utf8')
  await writeFile(path.join(outputDirectory, 'sitemap.xml'), sitemapXml, 'utf8')
} finally {
  await vite.close()
}

function createStaticServer() {
  return createHttpServer(async (request, response) => {
    let pathname

    try {
      pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://127.0.0.1').pathname)
    } catch {
      response.writeHead(400).end('Bad request')
      return
    }

    const normalizedPath = path.posix.normalize('/' + pathname.replaceAll('\\', '/'))
    const relativePath = normalizedPath.startsWith('/') ? normalizedPath.slice(1) : normalizedPath
    const exactPath = path.resolve(outputDirectory, relativePath || 'index.html')
    const cleanPath = path.extname(relativePath)
      ? exactPath
      : path.resolve(outputDirectory, relativePath + '.html')
    const allowedRoot = outputDirectory + path.sep
    const isWithinOutput = candidate =>
      candidate === outputDirectory || candidate.startsWith(allowedRoot)

    let status = 200
    let filePath = null

    for (const candidate of [exactPath, cleanPath]) {
      if (!isWithinOutput(candidate)) continue
      try {
        const candidateStat = await stat(candidate)
        if (!candidateStat.isFile()) continue
        filePath = candidate
        break
      } catch {
        // Try the next static path candidate.
      }
    }

    if (!filePath) {
      filePath = path.join(outputDirectory, '404.html')
      status = 404
    }

    try {
      const body = await readFile(filePath)
      const contentTypes = {
        '.avif': 'image/avif',
        '.css': 'text/css; charset=utf-8',
        '.html': 'text/html; charset=utf-8',
        '.jpeg': 'image/jpeg',
        '.jpg': 'image/jpeg',
        '.js': 'text/javascript; charset=utf-8',
        '.pdf': 'application/pdf',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
        '.txt': 'text/plain; charset=utf-8',
        '.webp': 'image/webp',
        '.woff2': 'font/woff2',
        '.xml': 'application/xml; charset=utf-8',
      }
      const extension = path.extname(filePath).toLowerCase()
      response.writeHead(status, {
        'content-type': contentTypes[extension] ?? 'application/octet-stream',
        'content-length': body.length,
        'cache-control': 'no-store',
      })
      response.end(request.method === 'HEAD' ? undefined : body)
    } catch {
      response.writeHead(500).end('Build output is incomplete')
    }
  })
}

async function listen(server, port = 0) {
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, '127.0.0.1', resolve)
  })
  return server.address().port
}

async function close(server) {
  await new Promise((resolve, reject) => {
    server.close(error => (error ? reject(error) : resolve()))
  })
}

async function verifyHttpOutput() {
  const config = JSON.parse(await readFile(path.join(projectRoot, 'vercel.json'), 'utf8'))
  assert.equal(config.cleanUrls, true, 'Vercel clean URL routing is not enabled.')
  assert.equal(config.trailingSlash, false, 'Vercel trailing slash policy is not explicit.')
  assert.equal(config.rewrites, undefined, 'A catch-all rewrite would hide static 404 responses.')

  const server = createStaticServer()
  const port = await listen(server)
  const origin = 'http://127.0.0.1:' + port

  try {
    for (const route of publicSeoRoutes) {
      const response = await fetch(origin + route.path)
      const html = await response.text()
      assert.equal(response.status, 200, route.path + ' did not return HTTP 200.')
      assert.match(
        response.headers.get('content-type') ?? '',
        /^text\/html/,
        route.path + ' has the wrong MIME type.',
      )

      const title = html.match(/<title>([^<]*)<\/title>/)?.[1]
      const description = html.match(/<meta name="description" content="([^"]*)"\s*\/>/)?.[1]
      const canonical = html.match(/<link rel="canonical" href="([^"]*)"\s*\/>/)?.[1]
      const expectedCanonical = new URL(route.path, siteOrigin).href

      assert.equal(title, escapeHtml(route.title), route.path + ' has the wrong title.')
      assert.equal(
        description,
        escapeHtml(route.description),
        route.path + ' has the wrong description.',
      )
      assert.equal(canonical, expectedCanonical, route.path + ' has the wrong canonical.')
      assert.match(html, /<h1\b/, route.path + ' response has no server-rendered heading.')
      assert.doesNotMatch(
        html,
        /Timeline not published|Case study in progress|your\.email@example\.com/i,
        route.path + ' response exposes a content placeholder.',
      )
      assert.match(
        html,
        /Randhu Paksi Membumi/,
        route.path + ' response is missing the portfolio identity.',
      )
      assert.match(
        html,
        /property="og:image"/,
        route.path + ' response is missing an Open Graph image.',
      )
      assert.match(
        html,
        /name="twitter:card"/,
        route.path + ' response is missing Twitter card metadata.',
      )
    }

    const robotsResponse = await fetch(origin + '/robots.txt')
    const robotsText = await robotsResponse.text()
    assert.equal(robotsResponse.status, 200)
    assert.match(robotsResponse.headers.get('content-type') ?? '', /^text\/plain/)
    assert.ok(robotsText.includes('Sitemap: https://ndhura.com/sitemap.xml'))
    assert.doesNotMatch(robotsText, /<!doctype html/i)

    const sitemapResponse = await fetch(origin + '/sitemap.xml')
    const sitemapText = await sitemapResponse.text()
    assert.equal(sitemapResponse.status, 200)
    assert.match(sitemapResponse.headers.get('content-type') ?? '', /^application\/xml/)
    assert.doesNotMatch(sitemapText, /<!doctype html/i)
    const sitemapUrls = [...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
    const expectedUrls = publicSeoRoutes.map(route => new URL(route.path, siteOrigin).href)
    assert.deepEqual(
      sitemapUrls,
      expectedUrls,
      'Sitemap URLs do not match the public route inventory.',
    )
    assert.equal(new Set(sitemapUrls).size, sitemapUrls.length, 'Sitemap contains duplicate URLs.')
    assert.doesNotMatch(
      sitemapText,
      /<lastmod>/i,
      'Sitemap should not claim unverified modification dates.',
    )

    const structuredData = []
    for (const route of publicSeoRoutes.filter(item => item.structuredData)) {
      const html = await (await fetch(origin + route.path)).text()
      const json = html.match(
        /<script id="structured-data" type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )?.[1]
      assert.ok(json, route.path + ' is missing expected JSON-LD.')
      structuredData.push(JSON.parse(json))
    }
    assert.equal(structuredData.length, 2, 'Expected homepage and About JSON-LD.')
    assert.equal(structuredData[0]['@type'], 'WebSite')
    assert.equal(structuredData[1]['@type'], 'ProfilePage')
    assert.equal(structuredData[1].mainEntity.name, 'Randhu Paksi Membumi')
    assert.equal(
      structuredData[1].mainEntity.sameAs[0],
      'https://id.linkedin.com/in/randhu-paksi-membumi',
    )

    const homeHtml = await (await fetch(origin + '/')).text()
    assert.ok(
      homeHtml.includes('href="/projects/absensi-cn"'),
      'Home is missing the Citra case study link.',
    )
    assert.ok(
      homeHtml.includes('href="/projects/ranmotion"'),
      'Home is missing the RanMotion case study link.',
    )

    const aboutHtml = await (await fetch(origin + '/about')).text()
    assert.ok(
      aboutHtml.includes('href="/projects/absensi-cn"'),
      'About is missing the Citra case study link.',
    )
    assert.ok(
      aboutHtml.includes('href="/projects/ranmotion"'),
      'About is missing the RanMotion case study link.',
    )

    for (const invalidPath of [
      '/unknown-route',
      '/projects/not-a-public-project',
      '/projects/rand-signature-template',
    ]) {
      const response = await fetch(origin + invalidPath)
      const html = await response.text()
      assert.equal(response.status, 404, invalidPath + ' did not return HTTP 404.')
      assert.ok(
        html.includes('This page took a different'),
        invalidPath + ' is missing the not-found UI.',
      )
      assert.ok(
        html.includes('name="robots" content="noindex, follow"'),
        invalidPath + ' is not marked noindex.',
      )
      assert.ok(
        !html.includes('Randhu Project Signature'),
        'A hidden project appeared in a 404 response.',
      )
      assert.ok(
        !html.includes('rel="canonical"'),
        'A 404 response should not have a canonical link.',
      )
    }

    const portraitResponse = await fetch(origin + '/images/profile/randhu-no-bg-clean.webp')
    assert.equal(portraitResponse.status, 200, 'Public profile image is unavailable.')
    assert.match(portraitResponse.headers.get('content-type') ?? '', /^image\/webp/)

    const cvResponse = await fetch(origin + '/files/Randhu_Paksi_Membumi_Frontend_Developer_CV.pdf')
    assert.equal(cvResponse.status, 200, 'Existing CV asset is unavailable.')
    assert.match(cvResponse.headers.get('content-type') ?? '', /^application\/pdf/)

    console.log(
      'SEO smoke passed: ' +
        publicSeoRoutes.length +
        ' public pages, robots.txt, sitemap.xml, JSON-LD, internal links, assets, and 404 statuses.',
    )
  } finally {
    await close(server)
  }
}

if (!Array.isArray(publicSeoRoutes)) {
  throw new Error('SEO route metadata did not load.')
}

await verifyHttpOutput()

if (process.argv.includes('--serve')) {
  const portIndex = process.argv.indexOf('--port')
  const port = portIndex >= 0 ? Number(process.argv[portIndex + 1]) : 4173
  const server = createStaticServer()
  const portNumber = await listen(server, port)
  console.log('SEO static preview available at http://127.0.0.1:' + portNumber)
}
