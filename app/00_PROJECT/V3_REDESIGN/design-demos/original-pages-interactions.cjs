const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const origin = 'http://127.0.0.1:7100/'
const outDir = path.join(__dirname, 'original-pages-after')
fs.mkdirSync(outDir, { recursive: true })
const viewports = [
  ['desktop', { width: 1440, height: 1000 }],
  ['mobile', { width: 375, height: 812 }],
]
const results = { runAt: new Date().toISOString(), browser: '', viewports: {} }

function watch(page, record) {
  page.on('console', (message) => {
    if (message.type() === 'error') record.consoleErrors.push(message.text())
  })
  page.on('pageerror', (error) => record.pageErrors.push(error.message))
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(origin)) record.localRequestFailures.push({ url: request.url(), error: request.failure()?.errorText })
  })
  page.on('response', (response) => {
    if (response.url().startsWith(origin) && response.status() >= 400) record.localResponseErrors.push({ url: response.url(), status: response.status() })
  })
}

async function openRoute(page, route) {
  await page.goto(`${origin}#${route}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => (document.querySelector('main')?.textContent?.trim().length || 0) > 20)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => [...document.querySelectorAll('[data-reveal]')].every((element) => Number(getComputedStyle(element).opacity) === 1))
}

async function size(locator) {
  const box = await locator.boundingBox()
  assert(box, '目标按钮应可见且有尺寸')
  return { width: Math.round(box.width * 100) / 100, height: Math.round(box.height * 100) / 100 }
}

async function verifyMap(page, viewportName) {
  const record = { consoleErrors: [], pageErrors: [], localRequestFailures: [], localResponseErrors: [] }
  watch(page, record)
  await openRoute(page, '/map')

  const info = page.getByRole('button', { name: '使用说明', exact: true })
  await info.waitFor({ state: 'visible' })
  record.infoButton = await size(info)
  assert(record.infoButton.width >= 44 && record.infoButton.height >= 44, '使用说明入口应至少 44×44')
  assert.equal(await info.getAttribute('aria-expanded'), 'false')

  await info.click()
  const dialog = page.getByRole('dialog', { name: '地图使用说明' })
  await dialog.waitFor({ state: 'visible' })
  assert.equal(await info.getAttribute('aria-expanded'), 'true')
  const close = page.getByRole('button', { name: '关闭使用说明', exact: true })
  await close.waitFor({ state: 'visible' })
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === '关闭使用说明')
  record.closeButton = await size(close)
  record.closeAutoFocused = await close.evaluate((element) => document.activeElement === element)
  assert(record.closeButton.width >= 44 && record.closeButton.height >= 44, '弹层关闭按钮应至少 44×44')
  assert.equal(record.closeAutoFocused, true)
  await page.screenshot({ path: path.join(outDir, `map-info-${viewportName}.png`) })

  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await info.getAttribute('aria-expanded'), 'false')
  record.escapeCloses = true

  const log = page.locator('.node-log > button')
  await log.scrollIntoViewIfNeeded()
  record.logButton = await size(log)
  assert(record.logButton.width >= 44 && record.logButton.height >= 44, '研究日志按钮应至少 44×44')
  assert.equal(await log.getAttribute('aria-expanded'), 'false')
  await log.click()
  assert.equal(await log.getAttribute('aria-expanded'), 'true')
  assert.equal(await page.locator('.node-log .body').isVisible(), true)
  await log.click()
  assert.equal(await log.getAttribute('aria-expanded'), 'false')
  assert.equal(await page.locator('.node-log .body').isVisible(), false)
  record.logToggle = true

  assert.deepEqual(record.consoleErrors, [])
  assert.deepEqual(record.pageErrors, [])
  assert.deepEqual(record.localRequestFailures, [])
  assert.deepEqual(record.localResponseErrors, [])
  return record
}

async function verifyEssays(page, viewportName) {
  const record = { consoleErrors: [], pageErrors: [], localRequestFailures: [], localResponseErrors: [] }
  watch(page, record)
  await openRoute(page, '/essays')

  const stream = page.getByRole('button', { name: '阅读流', exact: true })
  const archive = page.getByRole('button', { name: '文库', exact: true })
  await stream.waitFor({ state: 'visible' })
  record.streamButton = await size(stream)
  record.archiveButton = await size(archive)
  assert(record.streamButton.height >= 44 && record.archiveButton.height >= 44, '呈现方式按钮应至少 44px 高')
  assert.equal(await stream.getAttribute('aria-pressed'), 'true')
  assert.equal(await archive.getAttribute('aria-pressed'), 'false')

  await archive.click()
  assert.equal(await archive.getAttribute('aria-pressed'), 'true')
  assert.equal(await stream.getAttribute('aria-pressed'), 'false')
  const archiveSection = page.getByRole('region', { name: '文集文库' })
  await archiveSection.waitFor({ state: 'visible' })
  const categories = archiveSection.locator('aside button')
  record.categoryButtons = await categories.evaluateAll((elements) => elements.map((element) => {
    const rect = element.getBoundingClientRect()
    return { label: element.textContent?.trim(), width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100 }
  }))
  assert(record.categoryButtons.length > 1, '文库应显示主题按钮')
  assert(record.categoryButtons.every((button) => button.height >= 44), '所有文库主题按钮应至少 44px 高')

  const selected = categories.nth(1)
  record.selectedCategory = (await selected.textContent())?.trim()
  await selected.click()
  assert.equal(await selected.getAttribute('aria-pressed'), 'true')
  record.categorySelects = true
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: path.join(outDir, `essays-archive-${viewportName}-fold.png`) })
  await page.screenshot({ path: path.join(outDir, `essays-archive-${viewportName}.png`), fullPage: true })

  await stream.click()
  assert.equal(await stream.getAttribute('aria-pressed'), 'true')
  assert.equal(await archive.getAttribute('aria-pressed'), 'false')
  assert.equal(await archiveSection.count(), 0)
  record.streamReturns = true

  assert.deepEqual(record.consoleErrors, [])
  assert.deepEqual(record.pageErrors, [])
  assert.deepEqual(record.localRequestFailures, [])
  assert.deepEqual(record.localResponseErrors, [])
  return record
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  results.browser = await browser.version()
  try {
    for (const [viewportName, viewport] of viewports) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce', deviceScaleFactor: 1 })
      const page = await context.newPage()
      results.viewports[viewportName] = {
        viewport,
        map: await verifyMap(page, viewportName),
        essays: await verifyEssays(page, viewportName),
      }
      await context.close()
      console.log(`${viewportName}: 地图与文集交互全部通过`)
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(outDir, 'interactions.json'), JSON.stringify(results, null, 2) + '\n')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
