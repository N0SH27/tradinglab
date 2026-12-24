const { chromium } = require('playwright')
const fs = require('fs')
const path = require('path')

const origin = 'http://127.0.0.1:7100/'
const outDir = path.join(__dirname, process.env.AUDIT_DIR || 'original-pages-audit')
fs.mkdirSync(outDir, { recursive: true })

const routes = [
  ['manifesto', '/manifesto'],
  ['system', '/system'],
  ['thesis', '/thesis'],
  ['map', '/map'],
  ['cycle', '/cycle'],
  ['dimensions', '/dimensions'],
  ['essays', '/essays'],
  ['wuwei', '/wuwei'],
  ['framework', '/framework'],
  ['method', '/method'],
  ['journal', '/journal'],
  ['research', '/research'],
  ['thesis-detail', '/thesis/compute'],
  ['essay-detail', '/essays/key-person-risk'],
  ['report-1', '/research/report-1'],
  ['report-7', '/research/report-7'],
  ['report-8', '/research/report-8'],
]
const viewports = [
  ['desktop', { width: 1440, height: 1000 }],
  ['mobile', { width: 375, height: 812 }],
]
const results = { runAt: new Date().toISOString(), browser: '', routes: {} }

function save() {
  fs.writeFileSync(path.join(outDir, 'audit.json'), JSON.stringify(results, null, 2) + '\n')
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const [viewportName, viewport] of viewports) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      for (const [name, route] of routes) {
        const key = `${name}-${viewportName}`
        const page = await context.newPage()
        const record = results.routes[key] = {
          name,
          route,
          viewport,
          consoleErrors: [],
          pageErrors: [],
          localRequestFailures: [],
          localResponseErrors: [],
        }
        page.on('console', (msg) => {
          if (msg.type() === 'error') record.consoleErrors.push(msg.text())
        })
        page.on('pageerror', (error) => record.pageErrors.push(error.message))
        page.on('requestfailed', (request) => {
          if (request.url().startsWith(origin)) record.localRequestFailures.push({ url: request.url(), error: request.failure()?.errorText })
        })
        page.on('response', (response) => {
          if (response.url().startsWith(origin) && response.status() >= 400) record.localResponseErrors.push({ url: response.url(), status: response.status() })
        })
        try {
          await page.goto(`${origin}#${route}`, { waitUntil: 'domcontentloaded' })
          await page.waitForFunction(() => (document.querySelector('main')?.textContent?.trim().length || 0) > 20)
          await page.evaluate(() => document.fonts.ready)
          await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((el) => Number(getComputedStyle(el).opacity) === 1))
          await page.waitForFunction(() => [...document.images].every((img) => img.complete))
          await page.waitForTimeout(100)
          record.metrics = await page.evaluate(() => {
            const visible = (el) => {
              const s = getComputedStyle(el)
              const r = el.getBoundingClientRect()
              return s.visibility !== 'hidden' && s.display !== 'none' && Number(s.opacity) > 0 && r.width > 0 && r.height > 0
            }
            const edge = document.querySelector('canvas.fixed.right-0.top-0')
            return {
              title: document.querySelector('h1')?.textContent?.trim() || '',
              edgeOpacity: edge ? getComputedStyle(edge).opacity : null,
              scrollWidth: document.documentElement.scrollWidth,
              innerWidth,
              scrollHeight: document.documentElement.scrollHeight,
              textLength: document.querySelector('main')?.textContent?.trim().length || 0,
              images: [...document.images].map((img) => ({ src: img.getAttribute('src'), complete: img.complete, naturalWidth: img.naturalWidth })),
              reveals: [...document.querySelectorAll('[data-reveal]')].map((el) => getComputedStyle(el).opacity),
              smallButtons: [...document.querySelectorAll('main button')].filter(visible).map((el) => {
                const r = el.getBoundingClientRect()
                return { label: el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 80), width: Math.round(r.width), height: Math.round(r.height) }
              }).filter((r) => r.height < 40 || r.width < 40),
              mainLinks: [...document.querySelectorAll('main a')].filter(visible).length,
              mainButtons: [...document.querySelectorAll('main button')].filter(visible).length,
            }
          })
          await page.screenshot({ path: path.join(outDir, `${key}.png`), fullPage: true })
          await page.evaluate(() => window.scrollTo(0, 0))
          await page.screenshot({ path: path.join(outDir, `${key}-fold.png`), fullPage: false })
        } catch (error) {
          record.fatal = error instanceof Error ? error.message : String(error)
        }
        save()
        console.log(`${key}: ${record.fatal ? `FATAL ${record.fatal}` : `${record.metrics.scrollWidth}/${record.metrics.innerWidth}, height ${record.metrics.scrollHeight}, errors ${record.consoleErrors.length + record.pageErrors.length}`}`)
        await page.close()
      }
      await context.close()
    }
  } finally {
    await browser.close()
  }
  save()
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
