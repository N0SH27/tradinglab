const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const base = 'http://127.0.0.1:7100/'
const content = JSON.parse(fs.readFileSync(path.join(__dirname, '../assets/content-snapshot.json'), 'utf8'))
const output = path.join(__dirname, 'prototype-validation')
fs.mkdirSync(output, { recursive: true })

const pages = [
  { name: 'home', file: 'index.html' },
  { name: 'world', file: 'world.html' },
  { name: 'research', file: 'research.html' },
  { name: 'thesis', file: 'thesis.html' },
  { name: 'system', file: 'system.html' },
  { name: 'journal', file: 'journal.html' },
  { name: 'ledger', file: 'ledger.html' },
  { name: 'wuwei', file: 'wuwei.html' },
]
const pageByFile = Object.fromEntries(pages.map((item) => [item.file, item.name]))
const widths = [320, 375, 390, 768, 1024, 1440]
const report = {
  metrics: {},
  links: [],
  ids: {},
  interactions: {},
  overflow: [],
  brokenImages: [],
  consoleErrors: [],
  pageErrors: [],
  badResponses: [],
  requestFailures: [],
  missingAnchors: [],
  placeholderLinks: [],
  unknownButtons: [],
}

const clean = (value) => String(value).slice(0, 500)
const assert = (condition, message) => { if (!condition) throw new Error(message) }

async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.waitForFunction(() => document.documentElement.dataset.contentReady === 'true')
  await page.evaluate(() => document.fonts.ready)
  await page.evaluate(() => window.scrollTo(0, 0))
}

async function testInteractions(browser, item) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  const checks = []
  await page.goto(base + item.file)
  await settle(page)

  const summary = page.locator('.prototype-menu > summary')
  await summary.focus()
  await page.keyboard.press('Enter')
  assert(await page.locator('.prototype-menu').evaluate((node) => node.open), '菜单未能用 Enter 展开')
  await page.keyboard.press('Escape')
  assert(!(await page.locator('.prototype-menu').evaluate((node) => node.open)), '菜单未能用 Escape 关闭')
  assert(await summary.evaluate((node) => node === document.activeElement), '菜单关闭后焦点未返回 summary')
  checks.push('共享菜单：Enter 展开、Escape 关闭、焦点返回')

  const unknown = await page.locator('button').evaluateAll((buttons) => buttons.filter((button) => {
    return !button.matches('[data-lens], [data-day], [data-node], [data-state], [data-close-day], [data-select-node], #world-reset')
  }).map((button) => button.outerHTML.slice(0, 240)))
  unknown.forEach((html) => report.unknownButtons.push({ page: item.name, html }))

  if (item.name === 'home') {
    const calendar = await page.locator('#home-now-grid').evaluate((grid) => {
      const dateValue = (key) => {
        const [year, month, day] = key.split('.').map(Number)
        return new Date(year, month - 1, day)
      }
      return {
        cells: grid.querySelectorAll('[data-day]').length,
        expected: Math.round((dateValue(grid.dataset.windowEnd) - dateValue(grid.dataset.windowStart)) / 86400000) + 1,
        active: grid.querySelectorAll('button[data-day]').length,
      }
    })
    assert(calendar.cells === calendar.expected && calendar.cells > 0, 'HOME 动态方格数量与日期窗口不一致')
    assert(calendar.active > 0, 'HOME 没有可打开的观察日期')
    checks.push(`NOW 方格：动态 ${calendar.cells} 格，${calendar.active} 个活跃日期`)

    const day = page.locator('#home-now-grid button[data-day]').first()
    await day.click()
    assert(await page.locator('#day-dialog').isVisible(), 'HOME 日期弹层未打开')
    assert(await page.locator('#day-dialog [data-close-day]').first().evaluate((node) => node === document.activeElement), 'HOME 日期弹层未接收焦点')
    await page.keyboard.press('Escape')
    assert(await page.locator('#day-dialog').isHidden(), 'HOME 日期弹层未能用 Escape 关闭')
    assert(await day.evaluate((node) => node === document.activeElement), 'HOME 日期弹层关闭后焦点未返回日期')
    await day.click()
    await page.locator('#day-dialog [data-close-day]').first().click()
    assert(await page.locator('#day-dialog').isHidden(), 'HOME 日期弹层关闭按钮无效')
    assert(await day.evaluate((node) => node === document.activeElement), 'HOME 关闭按钮未将焦点返回日期')
    checks.push('日期弹层：点击打开、关闭按钮与 Escape 关闭、焦点返回')

    for (const lens of ['yang', 'turn', 'yin']) {
      const button = page.locator(`[data-lens="${lens}"]`)
      await button.click()
      assert(await button.getAttribute('aria-pressed') === 'true', `HOME ${lens} 未选中`)
      const states = await page.locator('[data-lens-path]').evaluateAll((nodes) => nodes.map((node) => ({ key: node.dataset.lensPath, opacity: node.style.opacity })))
      states.forEach((state) => assert(state.opacity === (state.key === lens ? '1' : '0.13'), `HOME ${lens} 路径状态错误`))
    }
    checks.push('阴阳 Lens：阳、转换、阴三态均更新路径和按钮状态')
  }

  if (item.name === 'world') {
    const nodes = page.locator('.map-node[data-node]')
    const count = await nodes.count()
    assert(count === content.map.nodes.length, `WORLD 应显示 ${content.map.nodes.length} 个节点，实际 ${count}`)
    for (let index = 0; index < count; index += 1) {
      const node = nodes.nth(index)
      const id = await node.getAttribute('data-node')
      await node.click()
      assert(await node.getAttribute('aria-pressed') === 'true', `WORLD ${id} 未选中`)
      assert(await page.locator(`[data-node-panel="${id}"]`).isVisible(), `WORLD ${id} 详情未显示`)
      if (id === 'hbm' || id === 'power') {
        const currentTrail = await page.locator('#world-trail').innerText()
        const label = await node.getAttribute('data-label')
        assert(currentTrail.includes(label), `WORLD 访问路径缺少 ${label}`)
      }
    }
    await page.locator('#world-reset').click()
    assert(await page.locator('[data-node="gpu"]').getAttribute('aria-pressed') === 'true', 'WORLD 重置未回到算力芯片')
    assert((await page.locator('#world-status').innerText()).includes('全景起点'), 'WORLD 重置状态未更新')
    checks.push(`WORLD：${count} 个节点逐个打开，HBM／电力入路径，重置有效`)
  }

  if (item.name === 'system') {
    for (const state of ['trend-long', 'range', 'trend-short', 'ice']) {
      const button = page.locator(`[data-state="${state}"]`)
      await button.click()
      assert(await button.getAttribute('aria-pressed') === 'true', `SYSTEM ${state} 未选中`)
      assert(await page.locator(`[data-state-panel="${state}"]`).isVisible(), `SYSTEM ${state} 面板未显示`)
      assert((await page.locator('#state-status').innerText()).includes(await button.getAttribute('data-label')), `SYSTEM ${state} 状态文本未更新`)
    }
    checks.push('SYSTEM：趋势多、震荡、趋势空、情绪冰点四态切换有效')
  }

  if (item.name === 'journal') {
    const dossier = page.locator('.journal-dossier').nth(1)
    await dossier.locator('summary').click()
    assert(await dossier.evaluate((node) => node.open), 'JOURNAL 卷宗未展开')
    await dossier.locator('summary').focus()
    await page.keyboard.press('Enter')
    assert(!(await dossier.evaluate((node) => node.open)), 'JOURNAL 卷宗未能键盘收起')
    checks.push('JOURNAL：卷宗鼠标展开、键盘收起有效')
  }

  report.interactions[item.name] = checks
  await context.close()
}

async function captureSequence(browser, item) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  await page.goto(base + item.file)
  await settle(page)
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  let index = 0
  for (let y = 0; y < height; y += 900) {
    await page.evaluate((nextY) => window.scrollTo(0, nextY), y)
    await page.waitForTimeout(40)
    await page.screenshot({ path: path.join(output, `${item.name}-sequence-${String(index).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 80 })
    index += 1
  }
  report.metrics[item.name].sequenceFrames = index
  await context.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    for (const item of pages) {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })
      const page = await context.newPage()
      let activeWidth = 1440
      page.on('console', (message) => { if (message.type() === 'error') report.consoleErrors.push({ page: item.name, width: activeWidth, text: clean(message.text()) }) })
      page.on('pageerror', (error) => report.pageErrors.push({ page: item.name, width: activeWidth, text: clean(error.message) }))
      page.on('response', (response) => { if (response.status() >= 400) report.badResponses.push({ page: item.name, width: activeWidth, status: response.status(), url: response.url() }) })
      page.on('requestfailed', (request) => report.requestFailures.push({ page: item.name, width: activeWidth, url: request.url(), error: request.failure()?.errorText }))
      report.metrics[item.name] = { widths: {} }
      report.ids[item.file] = []

      for (const width of widths) {
        activeWidth = width
        await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 })
        await page.goto(base + item.file)
        await settle(page)
        const metric = await page.evaluate(() => ({
          innerWidth: window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          bodyScrollWidth: document.body.scrollWidth,
          height: document.documentElement.scrollHeight,
          h1: document.querySelector('h1')?.innerText || '',
          h2Count: document.querySelectorAll('h2').length,
          sectionCount: document.querySelectorAll('main section').length,
          buttons: document.querySelectorAll('button').length,
        }))
        report.metrics[item.name].widths[width] = metric
        if (metric.scrollWidth > metric.innerWidth || metric.bodyScrollWidth > metric.innerWidth) report.overflow.push({ page: item.name, width, ...metric })
        const broken = await page.locator('img').evaluateAll((images) => images.filter((image) => !image.complete || image.naturalWidth === 0).map((image) => image.getAttribute('src')))
        broken.forEach((src) => report.brokenImages.push({ page: item.name, width, src }))
        if (width === 390) await page.screenshot({ path: path.join(output, `${item.name}-mobile.jpg`), fullPage: true, type: 'jpeg', quality: 80 })
        if (width === 1440) {
          await page.screenshot({ path: path.join(output, `${item.name}-desktop.jpg`), fullPage: true, type: 'jpeg', quality: 80 })
          report.ids[item.file] = await page.locator('[id]').evaluateAll((nodes) => nodes.map((node) => node.id))
          const links = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => ({ href: anchor.getAttribute('href'), originalRoute: anchor.dataset.originalRoute || '' })))
          links.forEach((link) => report.links.push({ page: item.name, file: item.file, ...link }))
        }
      }
      await context.close()
      await testInteractions(browser, item)
      if (['research', 'thesis', 'system'].includes(item.name)) await captureSequence(browser, item)
    }

    for (const link of report.links) {
      if (!link.href || link.href.trim() === '#') {
        report.placeholderLinks.push(link)
        continue
      }
      if (link.href.startsWith('#/')) continue
      const target = new URL(link.href, base + link.file)
      if (target.origin !== new URL(base).origin) continue
      const file = target.pathname === '/' ? 'index.html' : decodeURIComponent(target.pathname.replace(/^\//, ''))
      if (!pageByFile[file]) {
        report.missingAnchors.push({ ...link, reason: '目标不在八页原型中', target: target.href })
        continue
      }
      if (target.hash && !report.ids[file].includes(decodeURIComponent(target.hash.slice(1)))) {
        report.missingAnchors.push({ ...link, reason: '目标 id 不存在', target: target.href })
      }
    }

    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(report, null, 2))
    const errorGroups = ['overflow', 'brokenImages', 'consoleErrors', 'pageErrors', 'badResponses', 'requestFailures', 'missingAnchors', 'placeholderLinks', 'unknownButtons']
    const errors = Object.fromEntries(errorGroups.map((key) => [key, report[key].length]))
    console.log(JSON.stringify({ errors, interactions: report.interactions, sequenceFrames: Object.fromEntries(Object.entries(report.metrics).map(([key, value]) => [key, value.sequenceFrames || 0])) }, null, 2))
    if (Object.values(errors).some((count) => count > 0)) process.exitCode = 1
  } finally {
    await browser.close()
  }
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})
