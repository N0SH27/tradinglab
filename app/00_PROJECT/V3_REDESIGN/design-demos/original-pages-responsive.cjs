const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const origin = 'http://127.0.0.1:7100/'
const outDir = path.join(__dirname, 'original-pages-after')
const routes = [
  ['manifesto', '/manifesto'], ['system', '/system'], ['thesis', '/thesis'], ['map', '/map'],
  ['cycle', '/cycle'], ['dimensions', '/dimensions'], ['essays', '/essays'], ['wuwei', '/wuwei'],
  ['framework', '/framework'], ['method', '/method'], ['journal', '/journal'], ['research', '/research'],
  ['thesis-detail', '/thesis/compute'], ['essay-detail', '/essays/key-person-risk'],
  ['report-1', '/research/report-1'], ['report-7', '/research/report-7'], ['report-8', '/research/report-8'],
]
const widths = [320, 768, 1024, 1280]
const results = { runAt: new Date().toISOString(), browser: '', checks: {} }

;(async () => {
  fs.mkdirSync(outDir, { recursive: true })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      for (const [name, route] of routes) {
        const key = `${name}-${width}`
        const page = await context.newPage()
        const record = results.checks[key] = { route, width, consoleErrors: [], pageErrors: [], localRequestFailures: [], localResponseErrors: [] }
        page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(message.text()) })
        page.on('pageerror', (error) => record.pageErrors.push(error.message))
        page.on('requestfailed', (request) => {
          if (request.url().startsWith(origin)) record.localRequestFailures.push({ url: request.url(), error: request.failure()?.errorText })
        })
        page.on('response', (response) => {
          if (response.url().startsWith(origin) && response.status() >= 400) record.localResponseErrors.push({ url: response.url(), status: response.status() })
        })
        await page.goto(`${origin}#${route}`, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => (document.querySelector('main')?.textContent?.trim().length || 0) > 20)
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((element) => Number(getComputedStyle(element).opacity) === 1))
        await page.waitForFunction(() => [...document.images].every((image) => image.complete))
        Object.assign(record, await page.evaluate(() => {
          const edge = document.querySelector('canvas.fixed.right-0.top-0')
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth,
            textLength: document.querySelector('main')?.textContent?.trim().length || 0,
            edgeOpacity: edge ? Number(getComputedStyle(edge).opacity) : null,
            brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')),
          }
        }))
        assert.equal(record.scrollWidth, record.innerWidth, `${key} 不应横向溢出`)
        assert.equal(record.edgeOpacity, width < 768 ? 0.6 : 1, `${key} 巨字透明度不符合断点`)
        assert.deepEqual(record.brokenImages, [], `${key} 不应有损坏图片`)
        assert.deepEqual(record.consoleErrors, [], `${key} 不应有控制台错误`)
        assert.deepEqual(record.pageErrors, [], `${key} 不应有页面异常`)
        assert.deepEqual(record.localRequestFailures, [], `${key} 不应有本地请求失败`)
        assert.deepEqual(record.localResponseErrors, [], `${key} 不应有本地响应错误`)
        await page.close()
      }
      await context.close()
      console.log(`${width}px: ${routes.length} 个路由全部通过`)
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(outDir, 'responsive.json'), JSON.stringify(results, null, 2) + '\n')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
