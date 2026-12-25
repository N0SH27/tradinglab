const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const BASE = process.env.PROTO_BASE || 'http://127.0.0.1:7100'
const OUT = path.resolve(__dirname, '..', 'validation', 'industry-map')
fs.mkdirSync(OUT, { recursive: true })

const report = { startedAt: new Date().toISOString(), base: BASE, checks: [], consoleErrors: [], pageErrors: [], httpErrors: [], requestFailures: [], collisions: [] }
function check(name, ok, details) {
  report.checks.push({ name, ok: Boolean(ok), ...(details === undefined ? {} : { details }) })
  console.log(`${ok ? '✓' : '✗'} ${name}${details === undefined ? '' : ` · ${typeof details === 'string' ? details : JSON.stringify(details)}`}`)
}
async function noOverflow(page, name) {
  const size = await page.evaluate(() => ({ viewport: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }))
  check(`${name} · 无页面横向溢出`, size.document <= size.viewport + 1 && size.body <= size.viewport + 1, size)
}
async function labels(page, mapName) {
  const items = await page.locator('.proto-part-two .proto-map-canvas svg text:visible').evaluateAll((nodes) => nodes.map((node, index) => {
    const r = node.getBoundingClientRect()
    return { index, text: node.textContent || '', className: node.getAttribute('class') || '', left: r.left, right: r.right, top: r.top, bottom: r.bottom }
  }))
  const pairs = []
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i]
      const b = items[j]
      const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const overlapY = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      if (overlapX > 1 && overlapY > 1) pairs.push({ a: a.text, b: b.text, classes: [a.className, b.className], overlapX: Math.round(overlapX * 10) / 10, overlapY: Math.round(overlapY * 10) / 10 })
    }
  }
  report.collisions.push({ map: mapName, viewport: await page.evaluate(() => innerWidth), pairs })
  check(`${mapName} · 可见文字无相互覆盖`, pairs.length === 0, pairs)
}
async function goto(page, hash) {
  await page.goto(`${BASE}/${hash}`, { waitUntil: 'domcontentloaded' })
  await page.locator('.proto-shell h1').first().waitFor({ state: 'visible' })
}
async function shot(page, name, fullPage = false) {
  await page.evaluate((full) => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (full) window.scrollTo({ top: 0, behavior: 'instant' })
    else document.querySelector('.proto-part-two')?.scrollIntoView({ block: 'start', behavior: 'instant' })
  }, fullPage)
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  if (fullPage) await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: true, animations: 'disabled' })
  else await page.locator('.proto-perspective').screenshot({ path: path.join(OUT, `${name}.png`), animations: 'disabled' })
}
async function selectNode(page, name, key) {
  const node = page.getByRole('button', { name, exact: true })
  await node.focus()
  if (key) await page.keyboard.press(key)
  else await node.click()
}
async function openArchiveDetails(page, summary) {
  const details = page.locator('.proto-part-two details').filter({ has: page.locator('summary', { hasText: summary }) }).first()
  if (!await details.evaluate((node) => node.open)) await details.locator('summary').first().click()
  check(`${summary} · 可按需展开`, await details.evaluate((node) => node.open))
}
async function selectedTab(page, pattern) {
  const selected = page.getByRole('tab', { name: pattern }).and(page.locator('[aria-selected="true"]'))
  await selected.waitFor({ state: 'visible' })
  return true
}
async function readingChrome(page, mapId, title) {
  const root = page.locator('.proto-part-two')
  const legend = mapId === 'map-01' ? await root.locator('.proto-legacy-map').innerText() : await root.locator('.proto-map-legend').innerText()
  check(`${mapId} · 阴阳、转换中与选中图例完整`, ['阳', '阴', '转换中', '当前选中'].every((label) => legend.includes(label)))
  const trigger = root.getByRole('button', { name: '使用说明', exact: true })
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: '地图使用说明' })
  check(`${mapId} · 圆圈 i 打开对应说明`, await dialog.isVisible() && (await dialog.innerText()).includes(title))
  if (mapId === 'map-04') await page.screenshot({ path: path.join(OUT, 'site-map-desktop-info-dialog.png'), animations: 'disabled' })
  await page.keyboard.press('Escape')
  check(`${mapId} · Esc 关闭对应说明`, await page.getByRole('dialog', { name: '地图使用说明' }).count() === 0)
}
async function enterMap(page, pattern, mapId) {
  await page.getByRole('tab', { name: pattern }).click()
  await page.waitForURL(new RegExp(`#\\/map\\?map=${mapId}$`))
  check(`${mapId} · 同页切换且保持选中`, await selectedTab(page, pattern) && new URL(page.url()).hash === `#/map?map=${mapId}`)
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('console', (message) => { if (message.type() === 'error') report.consoleErrors.push(message.text()) })
  page.on('pageerror', (error) => report.pageErrors.push(error.message))
  page.on('response', (response) => { if (response.url().startsWith(BASE) && response.status() >= 400) report.httpErrors.push(`${response.status()} ${response.url()}`) })
  page.on('requestfailed', (request) => { if (request.url().startsWith(BASE)) report.requestFailures.push(`${request.url()} · ${request.failure()?.errorText || 'failed'}`) })

  try {
    await goto(page, '#/map')
    check('PART 01 · 原标题保留', await page.getByRole('heading', { name: '产业地图', exact: true }).isVisible())
    check('PART 01 · 时代坐标保留', await page.getByText('时代坐标 · 佩雷斯标尺', { exact: true }).isVisible())
    check('PART 01 · 原地图主体不在首段重复', await page.locator('.proto-shell > div > .grid').count() === 0)
    check('页面 · 十九链独立目录已移除', await page.locator('.proto-overview, .proto-classification-wrap').count() === 0)
    check('PART 02 · 七个文字视角', await page.getByRole('tab').count() === 7)
    check('PART 02 · 已删除原介绍句', await page.getByText(/选择观察位置，在原画布中切换关系网络/).count() === 0)
    const frameColors = await page.evaluate(() => {
      const background = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor
      return {
        frame: background('.proto-part-two__frame'),
        shell: background('.proto-shell'),
        tabs: background('.proto-part-two > .proto-tabs-wrap'),
        canvas: background('.proto-part-two .proto-map-canvas'),
        archive: background('.proto-part-two .proto-archive'),
      }
    })
    check('PART 02 · 黑底仅用于标题句', frameColors.frame === 'rgb(28, 28, 28)', frameColors)
    check('PART 02 · 标签、地图与研究档案恢复纸色', [frameColors.tabs, frameColors.canvas, frameColors.archive].every((color) => color === frameColors.shell && color !== 'rgb(28, 28, 28)'), frameColors)
    check('PART 02 · 默认选中全景', await selectedTab(page, /全景/))
    check('PART 02 · 只有一个可见画布与说明区', await page.locator('.proto-part-two .proto-map-stage:visible').count() === 1 && await page.locator('.proto-part-two aside:visible').count() === 1)
    check('MAP 00 · 六个领域入口', await page.getByRole('button', { name: /进入对应产业视角/ }).count() === 6)
    check('MAP 00 · 中央共享能力不是第七张地图', await page.getByRole('button', { name: /模型与智能能力/ }).count() === 0)
    const panoramaPaths = await page.locator('.proto-part-two .proto-map-canvas > svg > path').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('d') || ''))
    check('MAP 00 · 中央连线仅使用水平与垂直段', panoramaPaths.length === 6 && panoramaPaths.every((d) => /^M[\d.\sHV-]+$/.test(d)), panoramaPaths)
    check('MAP 00 · Physical AI 使用机械臂', await page.locator('[data-domain-glyph="physical"] path[d^="M-8 6"]').count() === 1)
    check('MAP 00 · 全景明确不是数据库', (await page.locator('.proto-sketch-archive').innerText()).includes('全景负责建立空间位置'))
    await noOverflow(page, '桌面全景')
    await labels(page, '桌面全景')
    await shot(page, 'site-map-desktop-full-page', true)
    await shot(page, 'site-map-desktop-00-panorama')

    await page.getByRole('button', { name: '科学发现，进入对应产业视角', exact: true }).click()
    await page.waitForURL(/#\/map\?map=map-02$/)
    check('全景入口 · 科学发现进入 AI4S', await selectedTab(page, /AI4S/) && await page.locator('.proto-part-two .proto-node').count() === 11)

    await enterMap(page, /算力/, 'map-01')
    check('正式导航 · 查询参数下地图保持高亮', await page.locator('header a[href="#/map"]').first().evaluate((node) => node.classList.contains('font-medium')))
    check('MAP 01 · 原十五节点完整保留', await page.locator('.proto-legacy-map .proto-node').count() === 15)
    check('MAP 01 · 原二十边数据仍由单图持有', await page.locator('.proto-legacy-map .proto-map-canvas--map-01 > svg > line').count() === 20)
    const enterLegacyNode = page.locator('.proto-legacy-map .proto-node').nth(1)
    const enterLegacyName = (await enterLegacyNode.getAttribute('aria-label') || '').split('，')[0]
    await enterLegacyNode.focus()
    await page.keyboard.press('Enter')
    check('MAP 01 · Enter 选择原始节点', await page.locator('.proto-legacy-archive h2').textContent() === enterLegacyName)
    const spaceLegacyNode = page.locator('.proto-legacy-map .proto-node').nth(2)
    const spaceLegacyName = (await spaceLegacyNode.getAttribute('aria-label') || '').split('，')[0]
    await spaceLegacyNode.focus()
    await page.keyboard.press('Space')
    check('MAP 01 · Space 选择原始节点', await page.locator('.proto-legacy-archive h2').textContent() === spaceLegacyName)
    check('MAP 01 · 原始档案保留阴阳状态', await page.locator('.proto-legacy-archive .proto-archive__state').count() === 1)
    await page.locator('.proto-legacy-map .proto-node').first().click()
    await page.getByRole('button', { name: '使用说明', exact: true }).click()
    check('MAP 01 · 使用说明可打开', await page.getByRole('dialog', { name: '地图使用说明' }).isVisible())
    await page.keyboard.press('Escape')
    check('MAP 01 · Esc 关闭说明', await page.getByRole('dialog', { name: '地图使用说明' }).count() === 0)
    const log = page.getByRole('button', { name: /完整研究日志/ })
    await log.click()
    check('MAP 01 · 原研究日志可展开', await log.getAttribute('aria-expanded') === 'true')
    await log.click()
    check('MAP 01 · 延伸阅读仍有效', (await page.getByRole('link', { name: /延伸阅读 · 文集/ }).getAttribute('href') || '').startsWith('#/essays'))
    await shot(page, 'site-map-desktop-01-compute')

    await enterMap(page, /AI4S/, 'map-02')
    check('MAP 02 · 十一候选投影', await page.locator('.proto-part-two .proto-node').count() === 11)
    await selectNode(page, '临床验证，候选研究节点')
    check('MAP 02 · 默认展示核心说明', await page.locator('.proto-archive h2').textContent() === '临床验证')
    check('MAP 02 · 普通候选不伪造阴阳状态', await page.locator('.proto-archive .proto-archive__state').count() === 0 && (await page.locator('.proto-archive .proto-research-axes').innerText()).includes('产业阶段'))
    const deep = page.locator('.proto-archive__more').filter({ hasText: '深入档案' })
    check('MAP 02 · 深入指标默认收起', !await deep.evaluate((node) => node.open))
    await openArchiveDetails(page, '深入档案')
    const clinical = await page.locator('.proto-archive').innerText()
    check('MAP 02 · 指标与临床边界仍在', clinical.includes('71 人') && clinical.includes('98.4 mL') && clinical.includes('每个资产独立记录'))
    check('MAP 02 · 关联研究仍可到达', await page.locator('.proto-theses a[href="#/thesis/innovative-drug"]').count() === 1)
    const c15 = page.locator('.proto-chain-lens button').filter({ hasText: 'C15' })
    await c15.click()
    check('MAP 02 · C15 聚焦改变地图', await c15.getAttribute('aria-pressed') === 'true' && await page.locator('.proto-node.is-dimmed').count() > 0)
    check('MAP 02 · 链逻辑进入地图内部', (await page.locator('.proto-map-reading').innerText()).includes('不硬造统一产业规模'))
    await page.locator('.proto-chain-lens button').filter({ hasText: '全图' }).click()
    await noOverflow(page, '桌面 AI4S')
    await labels(page, '桌面 AI4S')
    await shot(page, 'site-map-desktop-02-ai4s')

    await enterMap(page, /Physical AI/, 'map-03')
    check('MAP 03 · 十候选投影', await page.locator('.proto-part-two .proto-node').count() === 10)
    check('MAP 03 · 四个场景本体使用小齿轮', await page.locator('[data-physical-scene="true"]').count() === 4)
    const sharedDashes = await page.locator('[data-shared-resource="true"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('stroke-dasharray')))
    check('MAP 03 · 三个共享资源保留虚线圆', sharedDashes.length === 3 && sharedDashes.every((dash) => dash === '0.65 0.85'), sharedDashes)
    await selectNode(page, '通用人形，候选研究节点')
    await openArchiveDetails(page, '深入档案')
    const humanoid = await page.locator('.proto-archive').innerText()
    check('MAP 03 · UNKNOWN 与研究链接保留', humanoid.includes('UNKNOWN') && await page.locator('.proto-archive a[href="#/research/report-8"]').count() > 0)
    check('MAP 03 · Ledger 当前信念仍一致', (await page.locator('.proto-theses').innerText()).includes('54%'))
    const c05 = page.locator('.proto-chain-lens button').filter({ hasText: 'C05' })
    await c05.click()
    check('MAP 03 · C05 聚焦改变地图', await c05.getAttribute('aria-pressed') === 'true' && await page.locator('.proto-node.is-dimmed').count() > 0)
    await page.locator('.proto-chain-lens button').filter({ hasText: '全图' }).click()
    await selectNode(page, 'VLA / 感知规划，候选研究节点', 'Enter')
    check('MAP 03 · Enter 选择节点', await page.locator('.proto-archive h2').textContent() === 'VLA / 感知规划')
    await selectNode(page, '执行器与灵巧手，候选研究节点', 'Space')
    check('MAP 03 · Space 选择节点', await page.locator('.proto-archive h2').textContent() === '执行器与灵巧手')
    await selectNode(page, '算力芯片，MAP 01 共享身份')
    await openArchiveDetails(page, '深入档案')
    await page.locator('.proto-crosslinks a[href="#/map?map=map-02&node=gpu"]').click()
    await page.waitForURL(/#\/map\?map=map-02&node=gpu$/)
    check('跨地图 · gpu 稳定身份复用', await page.locator('.proto-archive h2').textContent() === '算力芯片')
    check('跨地图 · 共享节点只沿用 MAP 01 阴阳与生命周期', (await page.locator('.proto-archive .proto-archive__state').innerText()).includes('MAP 01 同源') && (await page.locator('.proto-archive .proto-research-axes').innerText()).includes('生命周期'))
    check('跨地图 · 共享节点保留原始档案入口', await page.locator('.proto-archive a[href="#/map?map=map-01"]').count() === 1)
    await shot(page, 'site-map-desktop-shared-gpu')
    await enterMap(page, /Physical AI/, 'map-03')
    await noOverflow(page, '桌面 Physical AI')
    await labels(page, '桌面 Physical AI')
    await shot(page, 'site-map-desktop-03-physical-ai')

    await enterMap(page, /企业应用/, 'map-04')
    check('MAP 04 · 工作流结构而非行业目录', await page.locator('.proto-archive h2').textContent() === '行业工作流')
    await selectNode(page, '金融 / 法律，结构示意节点', 'Enter')
    check('MAP 04 · 节点说明就地更新', await page.locator('.proto-archive h2').textContent() === '金融 / 法律')
    check('MAP 04 · 明确非正式节点', (await page.locator('.proto-sketch-archive').innerText()).includes('不是新增产业档案'))
    await openArchiveDetails(page, '研究链与验证口径')
    const enterprise = await page.locator('.proto-sketch-archive').innerText()
    check('MAP 04 · C04 与 C16 由说明承载', enterprise.includes('C04') && enterprise.includes('C16') && enterprise.includes('POC 到生产转化率'))
    await noOverflow(page, '桌面企业应用')
    await labels(page, '桌面企业应用')
    await shot(page, 'site-map-desktop-04-enterprise')

    await enterMap(page, /消费生态/, 'map-05')
    const consumerPaths = await page.locator('.proto-part-two .proto-map-canvas > svg > path').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('d') || ''))
    check('MAP 05 · 六段连接均为直角直线', consumerPaths.length === 6 && consumerPaths.every((d) => /^M[\d.\sHV-]+$/.test(d)), consumerPaths)
    check('MAP 05 · 已移除中央曲线反馈环', await page.locator('.proto-part-two .proto-map-canvas > svg > ellipse').count() === 0)
    await selectNode(page, 'AI 手机 / AIPC，结构示意节点')
    check('MAP 05 · 终端说明就地更新', await page.locator('.proto-archive h2').textContent() === 'AI 手机 / AIPC')
    await openArchiveDetails(page, '研究链与验证口径')
    const consumer = await page.locator('.proto-sketch-archive').innerText()
    check('MAP 05 · C09–C13 由说明承载', ['C09', 'C10', 'C11', 'C12', 'C13'].every((id) => consumer.includes(id)))
    await noOverflow(page, '桌面消费生态')
    await labels(page, '桌面消费生态')
    await shot(page, 'site-map-desktop-05-consumer')

    await enterMap(page, /前沿计算/, 'map-06')
    await selectNode(page, 'PQC 迁移，结构示意节点', 'Space')
    check('MAP 06 · 技术路线说明就地更新', await page.locator('.proto-archive h2').textContent() === 'PQC 迁移')
    await openArchiveDetails(page, '研究链与验证口径')
    const frontier = await page.locator('.proto-sketch-archive').innerText()
    check('MAP 06 · C17–C19 与 PQC 边界保留', frontier.includes('C17') && frontier.includes('C18') && frontier.includes('C19') && frontier.includes('无独立概念指数'))
    await noOverflow(page, '桌面前沿计算')
    await labels(page, '桌面前沿计算')
    await shot(page, 'site-map-desktop-06-frontier')

    await page.getByRole('link', { name: '← 在全景中查看位置' }).click()
    await page.waitForURL(/#\/map\?map=map-00&domain=map-06$/)
    await page.locator('.proto-sketch-archive h2').filter({ hasText: '前沿计算与安全' }).waitFor({ state: 'visible' })
    check('返回全景 · 保留来源领域位置', (await page.locator('.proto-sketch-archive h2').textContent()) === '前沿计算与安全')
    await page.getByRole('button', { name: /重新进入 前沿计算与安全/ }).click()
    await page.waitForURL(/#\/map\?map=map-06$/)
    check('返回全景 · 可重新进入专业视角', await selectedTab(page, /前沿计算/))

    const frontierTab = page.getByRole('tab', { name: /前沿计算/ })
    await frontierTab.focus()
    await page.keyboard.press('Home')
    await page.waitForURL(/#\/map\?map=map-00$/)
    check('视角键盘 · Home 到全景', await selectedTab(page, /全景/))
    await page.keyboard.press('End')
    await page.waitForURL(/#\/map\?map=map-06$/)
    check('视角键盘 · End 到前沿', await selectedTab(page, /前沿计算/))
    await page.keyboard.press('ArrowLeft')
    await page.waitForURL(/#\/map\?map=map-05$/)
    check('视角键盘 · ArrowLeft 切换', await selectedTab(page, /消费生态/))

    await goto(page, '#/map?map=map-01')
    check('正式地址 · map-01 直达', await selectedTab(page, /算力/))
    await goto(page, '#/map?map=map-02&node=clinical-validation')
    check('正式地址 · map-02 与节点直达', await selectedTab(page, /AI4S/) && await page.locator('.proto-archive h2').textContent() === '临床验证')
    await goto(page, '#/map?map=map-03&node=humanoid-robot')
    check('正式地址 · map-03 与节点直达', await selectedTab(page, /Physical AI/) && await page.locator('.proto-archive h2').textContent() === '通用人形')

    const chromeViews = [
      ['map-00', '先建立位置，再进入专业地图'],
      ['map-01', '位置先于名单，状态跟随证据'],
      ['map-02', '两条路径，共用同一计算底座'],
      ['map-03', '按层阅读物理世界，不合并成熟度'],
      ['map-04', '沿工作流，而不是沿行业名单阅读'],
      ['map-05', '沿反馈环阅读持续价值'],
      ['map-06', '每条技术路线独立定标'],
    ]
    const desktopCanvases = []
    for (const [mapId, title] of chromeViews) {
      await goto(page, `#/map?map=${mapId}`)
      await readingChrome(page, mapId, title)
      const canvas = await page.locator('.proto-part-two .proto-map-canvas').evaluate((node) => {
        const rect = node.getBoundingClientRect()
        return { width: rect.width, height: rect.height, viewBox: node.querySelector(':scope > svg')?.getAttribute('viewBox') || '' }
      })
      desktopCanvases.push({ mapId, ...canvas })
      check(`${mapId} · 统一 100 × 120 地图坐标系`, canvas.viewBox === '0 0 100 120', canvas)
      if (mapId !== 'map-00') {
        const judgment = await page.locator('.proto-part-two .proto-archive__judgment').evaluate((node) => {
          const style = getComputedStyle(node)
          return { width: style.borderLeftWidth, style: style.borderLeftStyle, color: style.borderLeftColor }
        })
        check(`${mapId} · 核心判断使用同一 1px 深水蓝左边线`, judgment.width === '1px' && judgment.style === 'solid' && judgment.color === 'rgb(61, 90, 108)', judgment)
      }
    }
    check('七图 · 桌面画布实际尺寸完全一致', desktopCanvases.every((item) => Math.abs(item.width - desktopCanvases[0].width) < 1 && Math.abs(item.height - desktopCanvases[0].height) < 1), desktopCanvases)

    const views = [
      ['map-00', '全景'], ['map-01', '算力'], ['map-02', 'AI4S'], ['map-03', 'Physical AI'],
      ['map-04', '企业应用'], ['map-05', '消费生态'], ['map-06', '前沿计算'],
    ]
    await page.setViewportSize({ width: 375, height: 812 })
    const mobileCanvases = []
    for (const [mapId, name] of views) {
      await goto(page, `#/map?map=${mapId}`)
      await noOverflow(page, `移动${name}`)
      await labels(page, `移动${name}`)
      mobileCanvases.push(await page.locator('.proto-part-two .proto-map-canvas').evaluate((node) => {
        const rect = node.getBoundingClientRect()
        return { width: rect.width, height: rect.height }
      }))
      const navHeights = await page.locator('.proto-map-tabs a').evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().height))
      check(`移动${name} · 导航触控高度`, navHeights.every((height) => height >= 44), navHeights)
      if (mapId === 'map-00') await shot(page, 'site-map-mobile-full-page', true)
      await shot(page, `site-map-mobile-${mapId}`)
    }
    check('七图 · 375px 画布实际尺寸完全一致', mobileCanvases.every((item) => Math.abs(item.width - mobileCanvases[0].width) < 1 && Math.abs(item.height - mobileCanvases[0].height) < 1), mobileCanvases)
    await goto(page, '#/map?map=map-02&node=gpu')
    await shot(page, 'site-map-mobile-shared-gpu')

    for (const width of [768, 1024]) {
      await page.setViewportSize({ width, height: 900 })
      const responsiveCanvases = []
      for (const [mapId, name] of views) {
        await goto(page, `#/map?map=${mapId}`)
        await noOverflow(page, `${width}px ${name}`)
        await labels(page, `${width}px ${name}`)
        responsiveCanvases.push(await page.locator('.proto-part-two .proto-map-canvas').evaluate((node) => {
          const rect = node.getBoundingClientRect()
          return { width: rect.width, height: rect.height }
        }))
      }
      check(`七图 · ${width}px 画布实际尺寸完全一致`, responsiveCanvases.every((item) => Math.abs(item.width - responsiveCanvases[0].width) < 1 && Math.abs(item.height - responsiveCanvases[0].height) < 1), responsiveCanvases)
    }

    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`${BASE}/#/`, { waitUntil: 'domcontentloaded' })
    await page.locator('#page-root main h1').first().waitFor({ state: 'visible' })
    check('整站 · 首页仍正常渲染', await page.locator('#page-root main h1').first().isVisible())
    await page.goto(`${BASE}/#/journal`, { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: '日志', exact: true }).waitFor({ state: 'visible' })
    check('整站 · 日志页仍正常渲染', await page.getByRole('heading', { name: '日志', exact: true }).isVisible())
    await page.goto(`${BASE}/#/research/report-8`, { waitUntil: 'domcontentloaded' })
    await page.locator('#page-root main h1').first().waitFor({ state: 'visible' })
    check('整站 · Physical AI 研究报告仍正常渲染', await page.locator('#page-root main h1').first().isVisible())
    await goto(page, '#/map?map=map-06')
    check('整站 · 可从研究报告返回地图', await selectedTab(page, /前沿计算/))

    const transition = await page.locator('.proto-map-tabs a').first().evaluate((node) => getComputedStyle(node).transitionDuration)
    check('reduced-motion · 标签过渡停用', transition.split(',').every((value) => value.trim() === '0s' || value.trim() === '0ms'), transition)
    report.performance = await page.evaluate(() => {
      const resources = performance.getEntriesByType('resource')
      return { resourceCount: resources.length, encodedBodyBytes: resources.reduce((total, item) => total + (item.encodedBodySize || 0), 0), domNodes: document.querySelectorAll('*').length }
    })
    console.log(`性能计数 · ${JSON.stringify(report.performance)}`)

    check('浏览器 Console 无错误', report.consoleErrors.length === 0, report.consoleErrors)
    check('浏览器运行时无错误', report.pageErrors.length === 0, report.pageErrors)
    check('本地请求无 HTTP 4xx / 5xx', report.httpErrors.length === 0, report.httpErrors)
    check('本地请求无失败', report.requestFailures.length === 0, report.requestFailures)
  } catch (error) {
    check('验收脚本执行完成', false, error.stack || error.message)
  } finally {
    report.finishedAt = new Date().toISOString()
    report.failed = report.checks.filter((item) => !item.ok).length
    fs.writeFileSync(path.join(OUT, 'browser-report.json'), JSON.stringify(report, null, 2))
    await browser.close()
    console.log(`\n${report.checks.length - report.failed}/${report.checks.length} 项浏览器检查通过；报告：${path.join(OUT, 'browser-report.json')}`)
    process.exitCode = report.failed ? 1 : 0
  }
})()
