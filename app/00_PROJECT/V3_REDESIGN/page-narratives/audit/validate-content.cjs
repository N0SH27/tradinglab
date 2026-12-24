const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const data = JSON.parse(fs.readFileSync(path.join(root, 'assets/content-snapshot.json'), 'utf8'))
const base = 'http://127.0.0.1:7100/'
const output = path.join(__dirname, 'content-validation')
fs.mkdirSync(output, { recursive: true })
const report = { checks: {}, missing: [], attributeErrors: [], calendar: {} }
const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
const plain = (value) => normalize(value).replace(/\*\*/g, '').replace(/`/g, '')
const observationDay = (value) => {
  const parts = value.split('.')
  return `${parts[0]}.${parts[1].padStart(2, '0')}.${(parts[2] ?? '01').padStart(2, '0')}`
}

function makeChecker(page, name) {
  let body = ''
  const counts = { fields: 0, items: 0, links: 0 }
  return {
    counts,
    async init() { body = normalize(await page.locator('body').textContent()) },
    text(value, label, markdown = false) {
      counts.fields += 1
      const expected = markdown ? plain(value) : normalize(value)
      if (expected && !body.includes(expected)) report.missing.push({ page: name, label, expected: expected.slice(0, 500) })
    },
    count(selector, expected, label) {
      counts.items += 1
      return page.locator(selector).count().then((actual) => {
        if (actual !== expected) report.missing.push({ page: name, label, expected, actual })
      })
    },
    async attribute(selector, attribute, expected, label) {
      counts.links += 1
      const actual = await page.locator(selector).first().getAttribute(attribute)
      if (actual !== expected) report.attributeErrors.push({ page: name, label, selector, attribute, expected, actual })
    },
  }
}

function allStrings(value, visit, prefix = '') {
  if (typeof value === 'string') visit(value, prefix)
  else if (Array.isArray(value)) value.forEach((item, index) => allStrings(item, visit, `${prefix}[${index}]`))
  else if (value && typeof value === 'object') Object.entries(value).forEach(([key, item]) => allStrings(item, visit, `${prefix}.${key}`))
}

async function load(browser, file, name) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto(base + file)
  await page.waitForFunction(() => document.documentElement.dataset.contentReady === 'true')
  const check = makeChecker(page, name)
  await check.init()
  check.text(data.site.disclaimer, '全站免责声明')
  if (errors.length) report.missing.push(...errors.map((expected) => ({ page: name, label: 'pageerror', expected })))
  return { page, check }
}

async function validateHome(browser) {
  const { page, check } = await load(browser, 'index.html', 'home')
  data.site.description.forEach((text, index) => check.text(text, `SITE.description[${index}]`))
  await check.count('[data-research-card]', data.homeCards.length, '研究卡数量')
  for (const card of data.homeCards) {
    const selector = `[data-research-card="${card.name}"]`
    const text = normalize(await page.locator(selector).textContent())
    for (const [key, value] of Object.entries({ name: card.name, type: card.type, frontTitle: card.frontTitle, frontBody: card.frontBody, backText: card.backText })) {
      check.counts.fields += 1
      if (!text.includes(normalize(value))) report.missing.push({ page: 'home', label: `研究卡 ${card.name}.${key}`, expected: value })
    }
    await check.attribute(selector, 'href', card.href, `研究卡 ${card.name} 原链接`)
    await check.attribute(selector, 'data-original-route', card.href, `研究卡 ${card.name} 路由登记`)
  }
  await check.count('[data-revision-id]', data.homeChanges.length, '首页最新变化数量')
  for (const revision of data.homeChanges) {
    const text = normalize(await page.locator(`[data-revision-id="${revision.id}"]`).textContent())
    for (const [label, value] of Object.entries({ date: revision.date, previous: revision.previous, current: revision.current, reason: revision.reason })) {
      check.counts.fields += 1
      if (!text.includes(normalize(value))) report.missing.push({ page: 'home', label: `首页变化 ${revision.id}.${label}`, expected: value })
    }
  }
  check.text(`${data.theses.length} 个命题 · ${data.observations.length} 条观察`, '首页真实计数')
  await check.attribute('#home-plum', 'data-plum-state', data.plumState, '梅花派生状态')

  const calendar = await page.evaluate(() => ({ cells: document.querySelectorAll('#home-now-grid [data-day]').length, start: document.querySelector('#home-now-grid').dataset.windowStart, end: document.querySelector('#home-now-grid').dataset.windowEnd }))
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  const end = new Date(now.getFullYear(), now.getMonth() + 3, 0)
  const expectedCells = Math.round((end - start) / 86400000) + 1
  if (calendar.cells !== expectedCells) report.missing.push({ page: 'home', label: '动态日历格数', expected: expectedCells, actual: calendar.cells })
  const activeDays = page.locator('#home-now-grid button[data-day]')
  const activeCount = await activeDays.count()
  let observationsChecked = 0
  let watchesChecked = 0
  for (let index = 0; index < activeCount; index += 1) {
    const button = activeDays.nth(index)
    const day = await button.getAttribute('data-day')
    await button.click()
    const dialogText = normalize(await page.locator('#day-dialog-content').textContent())
    const observations = data.observations.filter((item) => observationDay(item.date) === day)
    const watches = data.watchDates.filter((item) => item.date === day)
    for (const observation of observations) {
      observationsChecked += 1
      for (const value of [observation.title, observation.summary]) {
        check.counts.fields += 1
        if (!dialogText.includes(normalize(value))) report.missing.push({ page: 'home', label: `日历 ${day} 观察 ${observation.id}`, expected: value })
      }
    }
    for (const watch of watches) {
      watchesChecked += 1
      for (const value of [watch.label, watch.note]) {
        if (!value) continue
        check.counts.fields += 1
        if (!dialogText.includes(normalize(value))) report.missing.push({ page: 'home', label: `日历 ${day} 验证锚`, expected: value })
      }
      const linked = data.observations.find((item) => item.id === watch.observationId)
      if (linked && !dialogText.includes(normalize(linked.title))) report.missing.push({ page: 'home', label: `日历 ${day} 关联观察`, expected: linked.title })
    }
    await page.locator('#day-dialog [data-close-day]').first().click()
  }
  report.calendar = { ...calendar, expectedCells, activeDays: activeCount, observationsChecked, watchesChecked }
  report.checks.home = check.counts
  await page.close()
}

async function validateWorld(browser) {
  const { page, check } = await load(browser, 'world.html', 'world')
  await check.count('.map-node[data-node]', data.map.nodes.length, '地图节点')
  await check.count('[data-edge]', data.mapEdges.length, '地图关系')
  await check.count('[data-node-panel]', data.map.nodes.length, '节点完整档案')
  await check.count('[data-archive-node]', data.map.nodes.length, '节点索引')
  check.text(data.map.note, 'INDUSTRY_MAP.note')
  check.text(data.mapEra.title, 'MAP_ERA.title')
  check.text(data.mapEra.note, 'MAP_ERA.note')
  data.mapEra.stages.forEach((stage) => check.text(stage, `MAP_ERA.${stage}`))
  data.pageCopy.world.howToRead.forEach((text, index) => check.text(text, `地图使用说明 ${index}`))
  check.text(data.pageCopy.world.essay, '产业命题文集入口')
  await check.attribute('#world-essay-link a', 'data-original-route', `#/essays/${data.mapEssay}`, '地图文集原链接')
  for (const node of data.map.nodes) {
    const text = normalize(await page.locator(`[data-node-panel="${node.id}"]`).textContent())
    const values = [node.name, node.en, node.stage, node.state, node.valuation, node.penetration, node.stageFocus, node.stateNote, node.observation, ...node.links, ...(node.essays ?? [])]
    for (const value of values) {
      check.counts.fields += 1
      if (!text.includes(normalize(value))) report.missing.push({ page: 'world', label: `节点 ${node.id}`, expected: normalize(value).slice(0, 500) })
    }
    for (const id of node.theses ?? []) {
      const thesis = data.theses.find((item) => item.id === id)
      check.counts.fields += 1
      if (!text.includes(normalize(thesis.title))) report.missing.push({ page: 'world', label: `节点 ${node.id} 关联命题`, expected: thesis.title })
    }
  }
  report.checks.world = check.counts
  await page.close()
}

async function validateResearch(browser) {
  const { page, check } = await load(browser, 'research.html', 'research')
  const { meta, sections } = data.research
  Object.entries({ no: meta.no, title: meta.title, date: meta.date, review: meta.review, kind: meta.kind, backLabel: meta.backLabel }).forEach(([key, value]) => check.text(value, `RC-008.meta.${key}`))
  Object.entries(meta.source).forEach(([key, value]) => { if (!key.endsWith('Url')) check.text(value, `RC-008.source.${key}`) })
  check.text(data.pageCopy.research.sourceNote, 'RC-008 编辑导读声明')
  await check.count('[data-report-section]', sections.length, 'RC-008 章节')
  await check.attribute('#research-source a[href^="https://anthropic.com"]', 'href', meta.source.originalUrl, '原始发布页')
  await check.attribute('#research-source a[download]', 'href', meta.source.pdfUrl, '原文 PDF')
  await check.attribute('#research-back a', 'data-original-route', meta.backHref, '原返回入口')
  for (const section of sections) {
    check.text(section.title, `章节 ${section.id}.title`)
    for (const [index, block] of section.blocks.entries()) {
      if (['p', 'quote', 'h', 'pre'].includes(block.type)) check.text(block.text, `${section.id}.blocks[${index}]`, true)
      if (block.type === 'list') block.items.forEach((text) => check.text(text, `${section.id}.list`, true))
      if (block.type === 'table') [...block.head, ...block.rows.flat()].forEach((text) => check.text(text, `${section.id}.table`, true))
      if (block.type === 'watch') block.items.forEach((item) => Object.values(item).forEach((value) => value && check.text(value, `${section.id}.watch`, true)))
      if (block.type === 'mind') block.items.forEach((item) => Object.values(item).forEach((value) => check.text(value, `${section.id}.mind`, true)))
    }
  }
  report.checks.research = check.counts
  await page.close()
}

async function validateThesis(browser) {
  const { page, check } = await load(browser, 'thesis.html', 'thesis')
  const thesis = data.theses.find((item) => item.id === 'compute')
  ;['id', 'no', 'title', 'industry', 'updated', 'window', 'probabilityNote', 'counter'].forEach((key) => check.text(thesis[key], `compute.${key}`))
  check.text(thesis.conflict.although, 'compute.conflict.although')
  check.text(thesis.conflict.but, 'compute.conflict.but')
  ;['yang', 'yin', 'assumptions', 'invalidation', 'evidence'].forEach((key) => (thesis[key] ?? []).forEach((value, index) => check.text(value, `compute.${key}[${index}]`)))
  thesis.timeline.forEach((row, index) => {
    check.text(row.date, `timeline[${index}].date`)
    check.text(row.kind === 'narrative' ? row.note : row.reason, `timeline[${index}].内容`)
    if (row.kind === 'revision') {
      check.text(`${row.previous} → ${row.current}`, `timeline[${index}].概率`)
      if (row.note) check.text(row.note, `timeline[${index}].note`)
      ;(row.evidence ?? []).forEach((value) => check.text(value, `timeline[${index}].evidence`))
    }
  })
  ;(data.nextReview.compute ?? []).forEach((review, index) => Object.entries(review).forEach(([key, value]) => check.text(value, `NEXT_REVIEW.compute[${index}].${key}`)))
  ;(thesis.nodes ?? []).forEach((id) => {
    const node = data.map.nodes.find((item) => item.id === id)
    ;[node.name, node.en, node.state.toUpperCase()].forEach((value) => check.text(value, `compute.map.${id}`))
  })
  check.text(data.pageCopy.thesis.registryIntro, '命题注册表介绍')
  check.text(data.pageCopy.thesis.archiveNote, '命题存档说明')
  await check.count('[data-thesis-id]', data.theses.length, '完整命题注册表')
  data.theses.forEach((item) => {
    ;[item.title, item.conflict.although, item.conflict.but, item.window, item.lastRevised, item.polarity ?? '—'].forEach((value) => check.text(value, `注册表.${item.id}`))
  })
  report.checks.thesis = { ...check.counts, timeline: thesis.timeline.length, evidence: thesis.evidence.length, nextReview: data.nextReview.compute.length }
  await page.close()
}

async function validateSystem(browser) {
  const { page, check } = await load(browser, 'system.html', 'system')
  allStrings(data.system, (value, key) => check.text(value, `SYSTEM${key}`))
  Object.entries(data.pageCopy.system).forEach(([key, value]) => check.text(value, `SYSTEM.pageCopy.${key}`))
  check.text(data.site.motto, 'SITE.motto')
  await check.count('[data-state]', data.system.marketStates.length, '市场状态按钮')
  await check.count('[data-state-panel]', data.system.marketStates.length, '市场状态面板')
  report.checks.system = check.counts
  await page.close()
}

async function validateJournal(browser) {
  const { page, check } = await load(browser, 'journal.html', 'journal')
  check.text(data.pageCopy.journal.intro, 'JOURNAL intro')
  check.text(data.pageCopy.journal.quote, 'JOURNAL quote')
  await check.count('[data-journal-date]', data.journal.length, '日志日期')
  await check.count('[data-journal-item]', data.journal.reduce((sum, entry) => sum + entry.items.length, 0), '日志 items')
  for (const entry of data.journal) {
    check.text(entry.date, `日志日期 ${entry.date}`)
    entry.items.forEach((item, index) => {
      check.text(item.target, `${entry.date}[${index}].target`)
      check.text(item.note, `${entry.date}[${index}].note`)
    })
  }
  for (const revision of data.journalChanges) {
    check.text(revision.reason, `Revision 投影 ${revision.id}`)
    check.text(`${revision.previous} → ${revision.current}`, `Revision 投影 ${revision.id} 概率`)
  }
  if (!/年 .*日 · 观复自题/.test(normalize(await page.locator('#journal-signature').textContent()))) report.missing.push({ page: 'journal', label: '动态干支落款' })
  report.checks.journal = { ...check.counts, dates: data.journal.length, items: data.journal.reduce((sum, entry) => sum + entry.items.length, 0), revisions: data.journalChanges.length }
  await page.close()
}

async function validateLedger(browser) {
  const { page, check } = await load(browser, 'ledger.html', 'ledger')
  await check.count('[data-ledger-id]', data.ledger.length, '完整 Revision 数量')
  for (const revision of data.ledger) {
    const text = normalize(await page.locator(`[data-ledger-id="${revision.id}"]`).textContent())
    const values = [revision.id, revision.date, `${revision.previous} → ${revision.current}`, revision.reason, revision.note, ...(revision.evidence ?? [])].filter(Boolean)
    for (const value of values) {
      check.counts.fields += 1
      if (!text.includes(normalize(value))) report.missing.push({ page: 'ledger', label: revision.id, expected: normalize(value).slice(0, 500) })
    }
  }
  report.checks.ledger = { ...check.counts, revisions: data.ledger.length }
  await page.close()
}

async function validateWuwei(browser) {
  const { page, check } = await load(browser, 'wuwei.html', 'wuwei')
  allStrings(data.wuwei, (value, key) => check.text(value, `WUWEI${key}`))
  check.text('最不像交易板块的交易板块——没有指标，没有形态，只有止损、情绪与生活。操作是阳，不操作是阴。多数人只看到阳，看不到阴的力量。', 'WUWEI intro')
  await check.count('.wuwei-three article', data.wuwei.stopLoss.three.length, '止损三件事')
  await check.count('.wuwei-truth-row', data.wuwei.stopLoss.truths.length, '止损真相')
  await check.count('.wuwei-emotion__line', data.wuwei.emotion.points.length, '情绪管理')
  report.checks.wuwei = check.counts
  await page.close()
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    await validateHome(browser)
    await validateWorld(browser)
    await validateResearch(browser)
    await validateThesis(browser)
    await validateSystem(browser)
    await validateJournal(browser)
    await validateLedger(browser)
    await validateWuwei(browser)
    report.summary = {
      fields: Object.values(report.checks).reduce((sum, item) => sum + item.fields, 0),
      missing: report.missing.length,
      attributeErrors: report.attributeErrors.length,
    }
    fs.writeFileSync(path.join(output, 'results.json'), JSON.stringify(report, null, 2))
    console.log(JSON.stringify({ summary: report.summary, checks: report.checks, calendar: report.calendar, missing: report.missing.slice(0, 30), attributeErrors: report.attributeErrors.slice(0, 30) }, null, 2))
    if (report.missing.length || report.attributeErrors.length) process.exitCode = 1
  } finally {
    await browser.close()
  }
})().catch((error) => { console.error(error.stack || error); process.exitCode = 1 })
