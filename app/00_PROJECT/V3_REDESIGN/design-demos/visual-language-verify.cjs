const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const origin = 'http://127.0.0.1:7100/'
const outFile = path.join(__dirname, 'visual-language-after', 'interaction.json')
const widths = [320, 375, 768, 1024, 1280, 1440]
const results = { runAt: new Date().toISOString(), browser: '', viewports: [], interactions: [] }

async function ready(page) {
  await page.goto(origin, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => (document.querySelector('h1')?.textContent?.trim().length || 0) > 5)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((element) => Number(getComputedStyle(element).opacity) === 1))
  await page.waitForFunction(() => [...document.images].every((image) => image.complete))
}

async function checkDayDialog(page, selector, expectedText) {
  const button = page.locator(selector).first()
  assert.equal(await button.count(), 1, `找不到可点击日期：${selector}`)
  const label = await button.getAttribute('aria-label')
  const date = label.split(' · ')[0]
  await button.click()
  const dialog = page.getByRole('dialog', { name: `${date} 的观察` })
  await dialog.waitFor({ state: 'visible' })
  assert.ok((await dialog.textContent()).includes(expectedText), `弹层缺少内容：${expectedText}`)
  assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden')
  return { date, label, escapeCloses: true, scrollLockRestored: true }
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      const page = await context.newPage()
      const record = { width, consoleErrors: [], pageErrors: [], localFailures: [] }
      results.viewports.push(record)
      page.on('console', (message) => { if (message.type() === 'error') record.consoleErrors.push(message.text()) })
      page.on('pageerror', (error) => record.pageErrors.push(error.message))
      page.on('requestfailed', (request) => {
        if (request.url().startsWith(origin)) record.localFailures.push({ url: request.url(), error: request.failure()?.errorText })
      })
      page.on('response', (response) => {
        if (response.url().startsWith(origin) && response.status() >= 400) record.localFailures.push({ url: response.url(), status: response.status() })
      })
      await ready(page)
      Object.assign(record, await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth,
        brokenImages: [...document.images].filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')),
        marks: document.querySelectorAll('[data-observation-mark]').length,
        strokes: document.querySelectorAll('[data-revision-stroke]').length,
        plum: (() => {
          const image = document.querySelector('main section:first-child img')
          return image ? { src: image.getAttribute('src'), complete: image.complete, naturalWidth: image.naturalWidth } : null
        })(),
      })))
      assert.equal(record.scrollWidth, width, `${width}px 出现横向溢出`)
      assert.deepEqual(record.brokenImages, [], `${width}px 存在坏图`)
      assert.ok(record.marks > 0 && record.strokes > 0, `${width}px 缺少认知记号`)
      assert.equal(record.plum?.src, 'ink/plum-sparse.png')
      assert.equal(record.plum?.naturalWidth, 1024)

      if (width === 375 || width === 1440) {
        const observation = await checkDayDialog(page, 'button[aria-label*="条观察"]', '条观察')
        const watch = await checkDayDialog(page, 'button:has([data-observation-mark="watch"])', '待验证')
        const change = page.locator('a[href^="#/thesis/"]').filter({ has: page.locator('[data-revision-stroke]') }).first()
        const href = await change.getAttribute('href')
        await change.click()
        await page.waitForURL((url) => url.hash === href)
        await page.waitForFunction(() => (document.querySelector('h1')?.textContent?.trim().length || 0) > 0)
        assert.equal(new URL(page.url()).hash, href)
        results.interactions.push({ width, observation, watch, thesisLink: href, thesisNavigation: true })
      }

      assert.deepEqual(record.consoleErrors, [], `${width}px 存在控制台错误`)
      assert.deepEqual(record.pageErrors, [], `${width}px 存在页面异常`)
      assert.deepEqual(record.localFailures, [], `${width}px 存在本地资源错误`)
      await context.close()
      console.log(`${width}px：布局、资源与交互检查通过`)
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(outFile, JSON.stringify(results, null, 2) + '\n')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
