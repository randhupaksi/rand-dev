import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { getSeoRoute, getStructuredData, notFoundSeo } from '@/data/seo-routes'
import { siteBrandName, siteOrigin } from '@/data/site'

function setMetaTag(attribute: 'name' | 'property', key: string, content: string | null) {
  const selector = 'meta[' + attribute + '="' + key + '"]'
  let meta = document.head.querySelector<HTMLMetaElement>(selector)

  if (!content) {
    meta?.remove()
    return
  }

  meta ??= document.createElement('meta')
  meta.setAttribute(attribute, key)
  meta.content = content
  if (!meta.isConnected) document.head.append(meta)
}

function setCanonical(url: string | null) {
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')

  if (!url) {
    canonical?.remove()
    return
  }

  canonical ??= document.createElement('link')
  canonical.rel = 'canonical'
  canonical.href = url
  if (!canonical.isConnected) document.head.append(canonical)
}

function setStructuredData(value: Record<string, unknown> | undefined) {
  let script = document.head.querySelector<HTMLScriptElement>('#structured-data')

  if (!value) {
    script?.remove()
    return
  }

  script ??= document.createElement('script')
  script.id = 'structured-data'
  script.type = 'application/ld+json'
  script.textContent = JSON.stringify(value).replaceAll('<', '\\u003c')
  if (!script.isConnected) document.head.append(script)
}

export function usePageMeta(title?: string, description?: string, canonicalPath?: string | null) {
  const { pathname } = useLocation()

  useEffect(() => {
    const route = canonicalPath === null ? undefined : getSeoRoute(pathname)
    const pageTitle = route?.title ?? title ?? notFoundSeo.title
    const pageDescription = route?.description ?? description ?? notFoundSeo.description
    const canonicalUrl = route ? new URL(route.path, siteOrigin).href : null
    const imageUrl = route ? new URL(route.image, siteOrigin).href : null

    document.title = pageTitle
    document.documentElement.lang = 'en'
    setMetaTag('name', 'description', pageDescription)
    setMetaTag('name', 'author', route ? 'Randhu Paksi Membumi' : null)
    setMetaTag('name', 'robots', route ? null : notFoundSeo.robots)
    setCanonical(canonicalUrl)
    setMetaTag('property', 'og:type', route ? 'website' : null)
    setMetaTag('property', 'og:site_name', route ? siteBrandName : null)
    setMetaTag('property', 'og:url', canonicalUrl)
    setMetaTag('property', 'og:title', route ? pageTitle : null)
    setMetaTag('property', 'og:description', route ? pageDescription : null)
    setMetaTag('property', 'og:locale', route ? 'en_US' : null)
    setMetaTag('property', 'og:image', imageUrl)
    setMetaTag('property', 'og:image:alt', route ? route.imageAlt : null)
    setMetaTag('name', 'twitter:card', route ? 'summary_large_image' : null)
    setMetaTag('name', 'twitter:title', route ? pageTitle : null)
    setMetaTag('name', 'twitter:description', route ? pageDescription : null)
    setMetaTag('name', 'twitter:image', imageUrl)
    setMetaTag('name', 'twitter:image:alt', route ? route.imageAlt : null)
    setStructuredData(route ? getStructuredData(pathname) : undefined)
  }, [canonicalPath, description, pathname, title])
}
