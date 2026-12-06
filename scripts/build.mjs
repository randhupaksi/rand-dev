import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const scriptArguments = process.argv.slice(2)
const outDirIndex = scriptArguments.indexOf('--outDir')
const requestedOutDir =
  (outDirIndex >= 0 ? scriptArguments[outDirIndex + 1] : undefined) ??
  process.env.PORTFOLIO_BUILD_OUT_DIR ??
  'dist'
const outDir = path.resolve(projectRoot, requestedOutDir)
const distRoot = path.resolve(projectRoot, 'dist')
const relativeOutDir = path.relative(projectRoot, outDir)

if (outDir !== distRoot && !outDir.startsWith(distRoot + path.sep)) {
  throw new Error('Build output must stay inside dist/.')
}

function run(label, commandPath, arguments_) {
  console.log('\n' + label)
  const result = spawnSync(process.execPath, [commandPath, ...arguments_], {
    cwd: projectRoot,
    stdio: 'inherit',
  })

  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}

const tscPath = path.join(projectRoot, 'node_modules/typescript/bin/tsc')
const vitePath = path.join(projectRoot, 'node_modules/vite/bin/vite.js')
const prerenderPath = path.join(projectRoot, 'scripts/prerender-seo.mjs')

run('TypeScript project build', tscPath, ['-b'])
run('Vite production build', vitePath, ['build', '--outDir', relativeOutDir])
run('SEO prerender and HTTP smoke check', prerenderPath, ['--outDir', relativeOutDir])
