import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const prototypeRoot = path.dirname(fileURLToPath(import.meta.url))
const appRoot = path.resolve(prototypeRoot, '../../..')
const args = process.argv.slice(2)

function option(name, fallback) {
  const exact = args.indexOf(`--${name}`)
  if (exact >= 0 && args[exact + 1] && !args[exact + 1].startsWith('--')) return args[exact + 1]
  const inline = args.find((arg) => arg.startsWith(`--${name}=`))
  return inline ? inline.slice(name.length + 3) : fallback
}

const host = option('host', '127.0.0.1')
const port = Number(option('port', '7100'))
const require = createRequire(path.join(appRoot, 'package.json'))
const viteEntry = require.resolve('vite')
const { createServer } = await import(pathToFileURL(viteEntry).href)

/* 原配置的 loadEnv 以 cwd 为基准；预览只复用原应用，不复制或改写其源码。 */
process.chdir(appRoot)

const routeScript = `
(() => {
  const legacyRoutes = {
    '/system.html': '#/system',
    '/thesis.html': '#/thesis/compute',
    '/research.html': '#/research/report-8',
    '/world.html': '#/map',
    '/journal.html': '#/journal',
    '/wuwei.html': '#/wuwei'
  }
  const legacy = legacyRoutes[window.location.pathname]
  if (legacy && !window.location.hash) {
    window.history.replaceState(null, '', '/' + legacy)
  }
  const syncReadingRoute = () => {
    const hash = window.location.hash.split('@')[0]
    const route = hash === '#/system'
      ? 'system'
      : hash.startsWith('#/thesis/')
        ? 'thesis'
        : hash.startsWith('#/research/')
          ? 'research'
          : hash === '#/journal'
            ? 'journal'
            : hash === '#/wuwei'
              ? 'wuwei'
              : 'original'
    document.documentElement.dataset.readingRoute = route
    document.documentElement.dataset.pageRoute = hash === '' || hash === '#/' ? 'home' : 'other'
  }
  syncReadingRoute()
  window.addEventListener('hashchange', syncReadingRoute)
})()
`

const server = await createServer({
  root: appRoot,
  configFile: path.join(appRoot, 'vite.config.ts'),
  plugins: [
    {
      name: 'tradinglabb-reading-rhythm-preview',
      transformIndexHtml: {
        order: 'pre',
        handler() {
          return [
            { tag: 'script', children: routeScript, injectTo: 'head' },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/reading-rhythm.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-language.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-accents.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-expansion.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-synthesis.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-system.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-depth.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/home-composition.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'link',
              attrs: {
                rel: 'stylesheet',
                href: '/00_PROJECT/V3_REDESIGN/page-narratives/global-ink.css',
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              attrs: {
                type: 'module',
                src: '/00_PROJECT/V3_REDESIGN/page-narratives/visual-system.js',
              },
              injectTo: 'body',
            },
            {
              tag: 'script',
              attrs: {
                type: 'module',
                src: '/00_PROJECT/V3_REDESIGN/page-narratives/home-composition.js',
              },
              injectTo: 'body',
            },
            {
              tag: 'script',
              attrs: {
                type: 'module',
                src: '/00_PROJECT/V3_REDESIGN/page-narratives/global-ink.js',
              },
              injectTo: 'body',
            },
          ]
        },
      },
    },
  ],
  server: { host, port, strictPort: true },
})

await server.listen()
console.log(`TradingLabb 原站阅读微调：http://${host}:${port}/`)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await server.close()
    process.exit(0)
  })
}
