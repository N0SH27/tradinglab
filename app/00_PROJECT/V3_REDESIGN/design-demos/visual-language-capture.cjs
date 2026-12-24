const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const origin = 'http://127.0.0.1:7100/'
const outDir = path.join(__dirname, process.env.CAPTURE_DIR || 'visual-language-after')
const viewports = [
  ['desktop', { width: 1440, height: 1000 }],
  ['mobile', { width: 375, height: 812 }],
]
const results = { runAt: new Date().toISOString(), browser: '', viewports: {} }

;(async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const [name, viewport] of viewports) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      const page = await context.newPage()
      const record = results.viewports[name] = { viewport, consoleErrors: [], pageErrors: [], localRequestFailures: [], localResponseErrors: [] }
      page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(message.text()) })
      page.on('pageerror', (error) => record.pageErrors.push(error.message))
      page.on('requestfailed', (request) => {
        if (request.url().startsWith(origin)) record.localRequestFailures.push({ url: request.url(), error: request.failure()?.errorText })
      })
      page.on('response', (response) => {
        if (response.url().startsWith(origin) && response.status() >= 400) record.localResponseErrors.push({ url: response.url(), status: response.status() })
      })
      await page.goto(origin, { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => (document.querySelector('h1')?.textContent?.trim().length || 0) > 5)
      await page.evaluate(() => document.fonts.ready)
      await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((element) => Number(getComputedStyle(element).opacity) === 1))
      await page.waitForFunction(() => [...document.images].every((image) => image.complete))
      await page.waitForTimeout(100)
      record.metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth,
        scrollHeight: document.documentElement.scrollHeight,
        brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')),
        plum: (() => {
          const image = document.querySelector('main section:first-child img')
          return image ? { src: image.getAttribute('src'), complete: image.complete, naturalWidth: image.naturalWidth } : null
        })(),
      }))
      await page.screenshot({ path: path.join(outDir, `home-${name}.png`), fullPage: true })
      await page.screenshot({ path: path.join(outDir, `home-${name}-fold.png`) })
      const nowSection = page.getByText('NOW · 正在观察的变化', { exact: true }).locator('xpath=ancestor::section[1]')
      await nowSection.screenshot({ path: path.join(outDir, `now-${name}.png`) })
      const changesSection = page.getByText('WHAT CHANGED', { exact: true }).locator('xpath=ancestor::section[1]')
      await changesSection.screenshot({ path: path.join(outDir, `changes-${name}.png`) })
      await context.close()
      console.log(`${name}: 首页与两个认知场景截图完成`)
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(outDir, 'capture.json'), JSON.stringify(results, null, 2) + '\n')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
