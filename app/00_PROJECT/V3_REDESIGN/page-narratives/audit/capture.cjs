const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const origin = 'http://127.0.0.1:7100/'
const outDir = path.join(__dirname, 'screenshots')
const routes = [
  ['home', '/'],
  ['world', '/map'],
  ['cycle', '/cycle'],
  ['dimensions', '/dimensions'],
  ['thesis', '/thesis'],
  ['research', '/research'],
  ['method', '/method'],
  ['framework', '/framework'],
  ['system', '/system'],
  ['journal-ledger', '/journal'],
  ['essays', '/essays'],
  ['wuwei', '/wuwei'],
  ['manifesto', '/manifesto'],
  ['thesis-detail', '/thesis/memory-cycle'],
  ['research-long', '/research/report-8'],
]
const results = { runAt: new Date().toISOString(), browser: '', pages: [] }

;(async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const [name, route] of routes) {
      const record = { name, route, desktop: {}, mobile: {}, consoleErrors: [], pageErrors: [], localFailures: [] }
      results.pages.push(record)
      for (const [mode, viewport] of [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]]) {
        const context = await browser.newContext({ viewport, reducedMotion: 'reduce', deviceScaleFactor: 1 })
        const page = await context.newPage()
        page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(`${mode}: ${message.text()}`) })
        page.on('pageerror', (error) => record.pageErrors.push(`${mode}: ${error.message}`))
        page.on('requestfailed', (request) => {
          if (request.url().startsWith(origin)) record.localFailures.push(`${mode}: ${request.url()} ${request.failure()?.errorText}`)
        })
        page.on('response', (response) => {
          if (response.url().startsWith(origin) && response.status() >= 400) record.localFailures.push(`${mode}: ${response.status()} ${response.url()}`)
        })
        await page.goto(`${origin}#${route}`, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => (document.querySelector('main h1')?.textContent?.trim().length || 0) > 0)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((element) => Number(getComputedStyle(element).opacity) === 1))
        await page.waitForFunction(() => [...document.images].every((image) => image.complete))
        await page.waitForTimeout(120)
        record[mode] = await page.evaluate(() => {
          const main = document.querySelector('main')
          const h1 = main?.querySelector('h1')
          const footer = document.querySelector('footer')
          const rect = (element) => element ? { top: Math.round(element.getBoundingClientRect().top + scrollY), width: Math.round(element.getBoundingClientRect().width), height: Math.round(element.getBoundingClientRect().height) } : null
          return {
            title: h1?.textContent?.trim() || '',
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth,
            scrollHeight: document.documentElement.scrollHeight,
            mainHeight: Math.round(main?.getBoundingClientRect().height || 0),
            h1: rect(h1),
            footer: rect(footer),
            mainClass: main?.firstElementChild?.getAttribute('class') || '',
            sections: [...(main?.querySelectorAll('section') || [])].map((section) => ({
              top: Math.round(section.getBoundingClientRect().top + scrollY),
              height: Math.round(section.getBoundingClientRect().height),
              className: section.getAttribute('class') || '',
            })),
            h2: [...(main?.querySelectorAll('h2') || [])].map((heading) => ({ text: heading.textContent?.trim() || '', ...rect(heading) })),
            hairlineTop: main?.querySelectorAll('.hairline-t').length || 0,
            hairlineBottom: main?.querySelectorAll('.hairline-b').length || 0,
            brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')),
          }
        })
        await page.screenshot({ path: path.join(outDir, `${name}-${mode}-fold.png`) })
        await page.screenshot({ path: path.join(outDir, `${name}-${mode}-full.png`), fullPage: true })
        await context.close()
      }
      console.log(`${name}: 桌面与手机证据已留存`)
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(__dirname, 'audit-metrics.json'), JSON.stringify(results, null, 2) + '\n')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
