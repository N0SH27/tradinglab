const byId = (id) => document.getElementById(id)
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

function el(tag, className, text) {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text !== undefined && text !== null) node.textContent = String(text)
  return node
}

function add(parent, ...children) {
  children.flat().filter(Boolean).forEach((child) => parent.append(child))
  return parent
}

function fill(id, value) {
  const node = byId(id)
  if (node) node.textContent = String(value ?? '')
  return node
}

function inline(target, text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
  parts.forEach((part) => {
    if (part.startsWith('**') && part.endsWith('**')) target.append(el('strong', '', part.slice(2, -2)))
    else if (part.startsWith('`') && part.endsWith('`')) target.append(el('code', '', part.slice(1, -1)))
    else target.append(document.createTextNode(part))
  })
  return target
}

function routeLink(label, route, prototypeHref, className = 'text-link small') {
  const link = el('a', className, label)
  link.href = prototypeHref || route
  if (route) link.dataset.originalRoute = route
  return link
}

function externalLink(label, href, className = 'text-link small', download = false) {
  const link = el('a', className, label)
  link.href = href
  link.target = '_blank'
  link.rel = 'noreferrer'
  if (download) link.setAttribute('download', href.split('/').pop())
  return link
}

function deltaOf(revision) { return revision.current - revision.previous }
function directionOf(revision) {
  const delta = deltaOf(revision)
  return delta > 0 ? 'up' : delta < 0 ? 'down' : 'confirm'
}
function thesisRoute(id) { return `#/thesis/${id}` }
function thesisById(data, id) { return data.theses.find((thesis) => thesis.id === id) }
function thesisHref(data, id) {
  return id === 'compute' ? 'thesis.html' : id === 'memory-cycle' ? 'ledger.html#latest' : thesisRoute(id)
}

function renderHome(data) {
  const description = byId('home-description')
  description.replaceChildren()
  data.site.description.slice(0, -1).forEach((line) => description.append(el('p', '', line)))
  fill('home-dao', data.site.description.at(-1))
  const plum = byId('home-plum')
  plum.src = `assets/plum-${data.plumState}.png`
  plum.dataset.plumState = data.plumState
  plum.alt = `${{ bud: '含苞', sparse: '疏放', bloom: '盛放' }[data.plumState]}梅花：由真实账本的全量非零修正派生`

  const cards = byId('home-research-grid')
  cards.replaceChildren()
  data.homeCards.forEach((card) => {
    const link = el('a', 'home-research-card')
    link.href = card.href
    link.dataset.originalRoute = card.href
    link.dataset.researchCard = card.name
    const front = el('span', 'home-research-card__front')
    add(front, el('span', 'micro muted', card.type), el('h3', '', card.frontTitle), el('p', 'muted', card.frontBody), el('span', 'arrow', 'EXPLORE →'))
    const back = el('span', 'home-research-card__back')
    add(back, el('span', 'micro', card.name), el('p', '', card.backText), el('span', 'arrow', 'EXPLORE →'))
    add(link, front, back)
    cards.append(link)
  })

  renderHomeCalendar(data)
  const changes = byId('home-changes-list')
  changes.replaceChildren()
  data.homeChanges.forEach((revision) => {
    const thesis = thesisById(data, revision.thesisId)
    const delta = deltaOf(revision)
    const link = routeLink('', thesisRoute(revision.thesisId), thesisHref(data, revision.thesisId), 'change-row')
    link.dataset.revisionId = revision.id
    const name = el('span', 'change-row__name', thesis?.industry.split(' / ')[0] ?? revision.thesisId)
    name.append(el('span', 'micro muted', revision.date))
    const value = el('span', 'change-row__value')
    value.append(document.createTextNode(`${revision.previous} → ${thesis?.currentBelief ?? revision.current} `))
    value.append(el('span', `small ${delta > 0 ? 'cinnabar' : 'water'}`, `${delta > 0 ? '+' : ''}${delta}`))
    add(link, name, value, el('span', 'change-row__reason muted small', revision.reason))
    changes.append(link)
  })
  fill('home-counts', `${data.theses.length} 个命题 · ${data.observations.length} 条观察`)
  fill('home-wuwei-line', data.pageCopy.home.wuwei)
}

function renderHomeCalendar(data) {
  const grid = byId('home-now-grid')
  const months = byId('home-now-months')
  const dialog = byId('day-dialog')
  if (!grid || !months || !dialog) return
  let activeDayButton = null
  const observationsByDay = new Map()
  const watchesByDay = new Map()
  const dayKey = (date) => `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
  data.observations.forEach((observation) => {
    const parts = observation.date.split('.')
    const key = `${parts[0]}.${parts[1].padStart(2, '0')}.${(parts[2] ?? '01').padStart(2, '0')}`
    observationsByDay.set(key, [...(observationsByDay.get(key) ?? []), observation])
  })
  data.watchDates.forEach((watch) => watchesByDay.set(watch.date, [...(watchesByDay.get(watch.date) ?? []), watch]))

  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
  start.setDate(start.getDate() - ((start.getDay() + 6) % 7))
  const end = new Date(now.getFullYear(), now.getMonth() + 3, 0)
  const totalDays = Math.round((end - start) / 86400000) + 1
  const columnCount = Math.ceil(totalDays / 7)
  grid.replaceChildren()
  months.replaceChildren()
  months.style.gridTemplateColumns = `repeat(${columnCount}, 1fr)`
  ;[-2, -1, 0, 1, 2].forEach((offset) => {
    const date = new Date(now.getFullYear(), now.getMonth() + offset, 1)
    const index = Math.round((date - start) / 86400000)
    const label = el('span', '', `${date.getMonth() + 1}月`)
    label.style.gridColumn = `${Math.floor(index / 7) + 1}`
    months.append(label)
  })
  for (let index = 0; index < totalDays; index += 1) {
    const date = new Date(start)
    date.setDate(date.getDate() + index)
    const key = dayKey(date)
    const observations = observationsByDay.get(key) ?? []
    const watches = watchesByDay.get(key) ?? []
    const interactive = observations.length + watches.length > 0
    const cell = el(interactive ? 'button' : 'span', 'now-cell')
    cell.dataset.day = key
    if (observations.length) cell.dataset.level = String(Math.min(3, observations.length))
    if (watches.length) cell.dataset.watch = 'true'
    if (interactive) {
      cell.type = 'button'
      cell.setAttribute('aria-label', watches.length ? `${key} · ${watches[0].label}` : `${key} · ${observations.length} 条观察`)
      cell.addEventListener('click', () => {
        activeDayButton = cell
        openDay(key)
      })
    }
    grid.append(cell)
  }
  grid.dataset.windowStart = dayKey(start)
  grid.dataset.windowEnd = dayKey(end)

  const close = () => {
    dialog.hidden = true
    document.body.style.overflow = ''
    activeDayButton?.focus()
    activeDayButton = null
  }
  dialog.querySelectorAll('[data-close-day]').forEach((button) => { button.onclick = close })
  dialog.onclick = (event) => { if (event.target === dialog) close() }
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !dialog.hidden) close() })

  function openDay(key) {
    const content = byId('day-dialog-content')
    content.replaceChildren()
    const observations = observationsByDay.get(key) ?? []
    const watches = watchesByDay.get(key) ?? []
    fill('day-dialog-date', `${key} · ${watches.length} 项待验证 · ${observations.length} 条观察`)
    watches.forEach((watch) => {
      const block = el('article', 'day-record day-record--watch')
      add(block, el('h3', 'serif', watch.label))
      if (watch.note) block.append(el('p', 'muted small', watch.note))
      const linked = data.observations.find((observation) => observation.id === watch.observationId)
      if (linked) block.append(el('p', 'micro muted', `关联观察 · ${linked.title}`))
      content.append(block)
    })
    observations.forEach((observation) => {
      const block = el('article', 'day-record')
      block.dataset.observationId = observation.id
      add(block, el('h3', 'serif', observation.title), el('p', 'muted small', observation.summary))
      content.append(block)
    })
    dialog.hidden = false
    document.body.style.overflow = 'hidden'
    dialog.querySelector('[data-close-day]')?.focus()
  }
}

function renderWorld(data) {
  fill('world-title', data.map.note)
  fill('world-caption-note', data.map.note)
  const map = byId('world-map')
  const svg = map.querySelector('.world-map__edges')
  svg.setAttribute('viewBox', '0 0 100 120')
  svg.replaceChildren()
  const nodesById = Object.fromEntries(data.map.nodes.map((node) => [node.id, node]))
  data.mapEdges.forEach(([from, to]) => {
    const a = nodesById[from]
    const b = nodesById[to]
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line')
    ;[['x1', a.x], ['y1', a.y], ['x2', b.x], ['y2', b.y]].forEach(([key, value]) => line.setAttribute(key, value))
    line.dataset.edge = `${from}-${to}`
    svg.append(line)
  })
  map.querySelectorAll('.map-node').forEach((node) => node.remove())
  data.map.nodes.forEach((node) => {
    const button = el('button', 'map-node')
    button.type = 'button'
    button.style.setProperty('--x', `${node.x}%`)
    button.style.setProperty('--y', `${(node.y / 120) * 100}%`)
    button.dataset.node = node.id
    button.dataset.label = node.name
    button.dataset.state = node.state
    button.dataset.valuation = node.valuation
    button.dataset.size = String(node.size)
    button.setAttribute('aria-pressed', String(node.id === data.map.nodes[0].id))
    button.setAttribute('aria-label', `${node.name}，${node.state}，${node.valuation}`)
    add(button, el('span', 'map-node__label', node.name), el('span', 'map-node__en', node.en.toUpperCase()))
    map.append(button)
  })

  const panels = byId('world-panels')
  panels.replaceChildren()
  data.map.nodes.forEach((node, index) => {
    const panel = el('article', 'world-detail__panel')
    panel.dataset.nodePanel = node.id
    panel.hidden = index !== 0
    add(panel,
      el('p', 'micro muted', `${node.stage} · ${node.en}`),
      el('h2', '', node.name),
      el('p', 'world-detail__state', node.stateNote),
      el('p', 'world-detail__observation', lead(node.observation)),
    )
    const list = el('dl', 'world-detail__dl')
    const fields = [
      ['生命周期', node.penetration], ['当前分析重点', node.stageFocus],
      ['产业景气', node.state], ['估值位置', node.valuation], ['关联环节', node.links.join(' / ')],
    ]
    fields.forEach(([term, value]) => add(list, el('dt', '', term), el('dd', '', value)))
    panel.append(list)
    if (node.theses?.length) {
      const related = el('div', 'world-related')
      related.append(el('p', 'micro water', '关联命题'))
      node.theses.forEach((id) => {
        const thesis = thesisById(data, id)
        if (thesis) related.append(routeLink(`${thesis.no} · ${thesis.title} · ${thesis.currentBelief}%`, thesisRoute(id), thesisHref(data, id)))
      })
      panel.append(related)
    }
    if (node.essays?.length) {
      const essays = el('div', 'world-related')
      essays.append(el('p', 'micro muted', '关联文集'))
      node.essays.forEach((id) => essays.append(routeLink(id, `#/essays/${id}`)))
      panel.append(essays)
    }
    const log = el('details', 'world-log')
    add(log, el('summary', '', '完整研究日志 · 原文与追加记录'), el('p', '', node.observation))
    panel.append(log)
    panels.append(panel)
  })

  const archive = byId('world-node-archive')
  archive.replaceChildren()
  data.map.nodes.forEach((node) => {
    const row = el('article', 'world-archive__row')
    row.dataset.archiveNode = node.id
    const select = el('button', 'world-archive__select serif', node.name)
    select.type = 'button'
    select.dataset.selectNode = node.id
    add(row, select, el('p', 'water small', node.stateNote), el('p', 'muted small', node.stageFocus))
    archive.append(row)
  })
  fill('world-era-title', data.mapEra.title)
  const era = byId('world-era-track')
  era.replaceChildren()
  data.mapEra.stages.forEach((stage, index) => {
    const item = el('div', `era-stage ${index === Math.floor(data.mapEra.current) ? 'is-current' : ''}`)
    add(item, el('span', 'num', String(index + 1).padStart(2, '0')), el('p', '', index === Math.floor(data.mapEra.current) ? `${stage} · 当前` : stage))
    era.append(item)
  })
  era.setAttribute('aria-label', `${data.mapEra.title}，当前位置 ${data.mapEra.current}`)
  fill('world-era-note', data.mapEra.note)
  const howto = byId('world-howto')
  data.pageCopy.world.howToRead.forEach((paragraph) => howto.append(el('p', '', paragraph)))
  const essay = byId('world-essay-link')
  essay.replaceChildren(routeLink(`延伸阅读 · ${data.pageCopy.world.essay} →`, `#/essays/${data.mapEssay}`))
  setupWorldInteractions(data)
}

function lead(text, count = 2) {
  const segments = String(text).split('。')
  const total = segments.length - (String(text).endsWith('。') ? 1 : 0)
  return total <= count ? text : `${segments.slice(0, count).join('。')}。`
}

function setupWorldInteractions(data) {
  let visited = []
  const trail = byId('world-trail')
  const status = byId('world-status')
  const renderTrail = () => {
    trail.replaceChildren()
    const labels = visited.length ? visited : [data.map.root]
    labels.forEach((label) => trail.append(el('li', '', label)))
  }
  const select = (id, record = true) => {
    document.querySelectorAll('.map-node[data-node]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.node === id)))
    document.querySelectorAll('[data-node-panel]').forEach((panel) => { panel.hidden = panel.dataset.nodePanel !== id })
    const node = nodesById(data, id)
    if (!node) return
    if (record) visited = [...visited.filter((label) => label !== node.name), node.name].slice(-4)
    renderTrail()
    status.textContent = `已打开${node.name}观察档案`
  }
  document.querySelectorAll('.map-node[data-node]').forEach((button) => button.addEventListener('click', () => select(button.dataset.node)))
  document.querySelectorAll('[data-select-node]').forEach((button) => button.addEventListener('click', () => {
    select(button.dataset.selectNode)
    byId('world-map').scrollIntoView({ block: 'center' })
    document.querySelector(`.map-node[data-node="${button.dataset.selectNode}"]`)?.focus()
  }))
  byId('world-reset').addEventListener('click', () => {
    visited = []
    select(data.map.nodes[0].id, false)
    status.textContent = '已回到全景起点'
    document.querySelector('.map-node[data-node]')?.focus()
  })
  renderTrail()
}
function nodesById(data, id) { return data.map.nodes.find((node) => node.id === id) }

function renderResearch(data) {
  const { meta, sections } = data.research
  fill('research-mast-left', `TRADINGLABB RESEARCH · ${meta.no}`)
  fill('research-mast-right', `${meta.review} · ${meta.date}`)
  fill('research-title', meta.title)
  fill('research-question', sections[0].blocks[1].text)
  const metaGrid = byId('research-meta')
  metaGrid.replaceChildren()
  const values = [
    ['ORIGINAL', meta.source.originalTitle], ['PUBLICATION', meta.source.publication],
    ['AUTHORS', meta.source.authors], ['READING', meta.kind],
  ]
  values.forEach(([term, value]) => {
    const block = el('div')
    add(block, el('dt', '', term), el('dd', '', value))
    metaGrid.append(block)
  })
  const source = byId('research-source')
  source.replaceChildren()
  const sourceTitle = el('div')
  add(sourceTitle, el('span', 'micro muted', `${meta.no} / SOURCE DOCUMENT`), el('p', 'serif research-source__publication', meta.source.publication))
  const sourceBody = el('div')
  add(sourceBody,
    el('p', 'serif body-large', meta.source.originalTitle),
    el('p', 'muted small', `作者：${meta.source.authors}`),
    el('p', 'muted small', data.pageCopy.research.sourceNote),
    el('p', 'micro muted', `HSN · TRADINGLABB · 最近修订 ${meta.date} · ${meta.review}`),
  )
  const sourceLinks = el('div', 'research-source__links')
  if (meta.source.originalUrl) sourceLinks.append(externalLink('访问原始发布页 ↗', meta.source.originalUrl))
  if (meta.source.pdfUrl) sourceLinks.append(externalLink('下载原文 PDF ↗', meta.source.pdfUrl, 'text-link small', true))
  sourceBody.append(sourceLinks)
  add(source, sourceTitle, sourceBody)

  const target = byId('research-sections')
  target.replaceChildren()
  sections.forEach((section) => {
    const inverse = section.id === 'limitations'
    const node = el('section', inverse ? 'research-counter report-section report-section--inverse' : 'research-argument shell report-section')
    node.id = section.id
    node.dataset.reportSection = section.id
    const layout = el('div', inverse ? 'shell research-argument__grid' : 'research-argument__grid')
    const aside = el('aside')
    add(aside, el('p', `micro ${inverse ? '' : 'muted'}`, section.summary ? 'EDITORIAL ABSTRACT' : meta.no), el('h2', '', section.title))
    const copy = el('div', 'research-argument__copy body-large')
    if (section.summary) renderFourGrid(copy, section.blocks)
    else section.blocks.forEach((block) => renderReportBlock(copy, block))
    add(layout, aside, copy)
    node.append(layout)
    target.append(node)
  })
  const back = byId('research-back')
  back.replaceChildren(routeLink(`← ${meta.backLabel}`, meta.backHref))
}

function renderFourGrid(parent, blocks) {
  const grid = el('div', 'research-four-grid')
  for (let index = 0; index < blocks.length; index += 1) {
    const block = blocks[index]
    if (block.type === 'p' && block.text.startsWith('**') && blocks[index + 1]?.type === 'quote') {
      const cell = el('article')
      add(cell, el('p', 'micro cinnabar', block.text.replace(/\*\*/g, '')), inline(el('p', 'muted', ''), blocks[index + 1].text))
      grid.append(cell)
      index += 1
    } else renderReportBlock(grid, block)
  }
  parent.append(grid)
}

function renderReportBlock(parent, block) {
  if (block.type === 'p') parent.append(inline(el('p', 'report-block', ''), block.text))
  if (block.type === 'quote') parent.append(inline(el('blockquote', 'report-blockquote', ''), block.text))
  if (block.type === 'h') parent.append(inline(el('h3', '', block.text)))
  if (block.type === 'pre') parent.append(el('pre', 'report-pre', block.text))
  if (block.type === 'list') {
    const list = el('ul', 'report-list')
    block.items.forEach((item) => list.append(inline(el('li', '', ''), item)))
    parent.append(list)
  }
  if (block.type === 'table') {
    const wrap = el('div', 'report-table-wrap')
    const table = el('table', 'report-table')
    const head = el('thead')
    const headRow = el('tr')
    block.head.forEach((text) => headRow.append(inline(el('th', '', ''), text)))
    head.append(headRow)
    const body = el('tbody')
    block.rows.forEach((row) => {
      const tr = el('tr')
      row.forEach((text) => tr.append(inline(el('td', '', ''), text)))
      body.append(tr)
    })
    add(table, head, body)
    wrap.append(table)
    parent.append(wrap)
  }
  if (block.type === 'watch') {
    const list = el('ol', 'report-watch')
    block.items.forEach((item, index) => {
      const li = el('li')
      add(li, el('span', 'micro muted', String(index + 1).padStart(2, '0')), el('h3', '', item.name), el('p', '', item.role))
      if (item.note) li.append(el('p', 'muted small', item.note))
      list.append(li)
    })
    parent.append(list)
  }
  if (block.type === 'mind') {
    const list = el('ol', 'report-mind')
    const label = el('p', 'micro', 'WHAT WOULD CHANGE MY MIND')
    parent.append(label)
    block.items.forEach((item, index) => {
      const li = el('li')
      add(li, el('span', 'micro', String(index + 1).padStart(2, '0')), el('h3', '', item.title), inline(el('p', '', ''), item.body))
      list.append(li)
    })
    parent.append(list)
  }
}

function renderThesis(data) {
  const thesis = thesisById(data, 'compute')
  fill('thesis-top', `${thesis.no} · ${(thesis.status ?? 'active').toUpperCase()} · 更新 ${thesis.updated} / 窗口 ${thesis.window}`)
  fill('thesis-title', thesis.title)
  fill('thesis-industry', thesis.industry)
  const belief = byId('thesis-belief-value')
  belief.replaceChildren(document.createTextNode(String(thesis.currentBelief)), el('span', '', '%'))
  fill('thesis-belief-note', `CURRENT BELIEF · ${thesis.probabilityNote} · ${thesis.polarity ?? '—'} · LAST REVISED ${thesis.lastRevised}`)
  fill('thesis-although', `虽然${thesis.conflict.although}，`)
  fill('thesis-but', `但是${thesis.conflict.but}。`)
  renderTextList(byId('thesis-yang'), thesis.yang)
  renderTextList(byId('thesis-yin'), thesis.yin)
  renderTextList(byId('thesis-assumptions'), thesis.assumptions ?? [], true)
  renderTextList(byId('thesis-invalidation'), thesis.invalidation ?? [], true)

  const reviews = byId('thesis-next-review')
  reviews.replaceChildren()
  ;(data.nextReview.compute ?? []).forEach((review) => {
    const item = el('article', 'review-task')
    add(item, el('h3', '', review.metric), el('p', '', `确认：${review.confirm}`), el('p', 'muted', `证伪：${review.disconfirm}`))
    reviews.append(item)
  })

  const timeline = byId('thesis-history-list')
  timeline.replaceChildren()
  thesis.timeline.forEach((row) => {
    const item = el('li', 'belief-point')
    item.dataset.timelineDate = row.date
    if (row.kind === 'narrative') {
      add(item, el('p', 'belief-point__date num', row.date), el('p', 'micro muted', 'NARRATIVE · 叙事存档'), el('p', 'belief-point__reason', row.note))
    } else {
      const delta = deltaOf(row)
      add(item,
        el('p', 'belief-point__value', `${row.previous} → ${row.current}`),
        el('p', 'belief-point__date num', `${row.date} · ${directionOf(row).toUpperCase()} · ${delta > 0 ? '+' : ''}${delta}`),
        el('p', 'belief-point__reason', row.reason),
      )
      if (row.note) item.append(el('p', 'belief-point__note muted small', row.note))
      if (row.evidence?.length) item.append(textList(row.evidence, 'belief-point__evidence'))
    }
    timeline.append(item)
  })
  renderTextList(byId('thesis-evidence-list'), thesis.evidence, true)
  fill('thesis-counter', thesis.counter)
  fill('thesis-probability-note', thesis.probabilityNote)
  const map = byId('thesis-map-list')
  map.replaceChildren()
  ;(thesis.nodes ?? []).forEach((id) => {
    const node = nodesById(data, id)
    if (!node) return
    const link = routeLink(`${node.name} · ${node.en} · ${node.state.toUpperCase()}`, '#/map', 'world.html', 'thesis-map-link')
    link.dataset.mapNode = id
    map.append(link)
  })
  renderThesisRegistry(data)
  const latest = thesis.timeline.find((row) => row.kind === 'revision')
  if (latest) {
    fill('thesis-ending-value', `${latest.previous} → ${latest.current}`)
    fill('thesis-ending-meta', `${latest.date} · ${latest.id}`)
    const link = byId('thesis-ledger-link')
    link.href = `ledger.html#revision-${latest.id}`
    link.dataset.originalRoute = thesisRoute('compute')
  }
}

function renderTextList(target, items, ordered = false) {
  target.replaceChildren()
  items.forEach((item, index) => {
    const li = el('li')
    if (ordered) li.append(el('span', 'num muted', String(index + 1).padStart(2, '0')))
    li.append(el('span', '', item))
    target.append(li)
  })
}
function textList(items, className) {
  const list = el('ul', className)
  items.forEach((item) => list.append(el('li', '', `· ${item}`)))
  return list
}

function renderThesisRegistry(data) {
  fill('thesis-registry-intro', data.pageCopy.thesis.registryIntro)
  const list = byId('thesis-index-list')
  list.replaceChildren()
  data.theses.forEach((thesis) => {
    const item = el('li', `thesis-index__item ${thesis.status === 'closed' ? 'is-archived' : ''}`)
    item.dataset.thesisId = thesis.id
    const link = routeLink('', thesisRoute(thesis.id), thesisHref(data, thesis.id), 'thesis-registry-link')
    add(link,
      el('span', 'micro muted', thesis.no),
      el('h3', '', thesis.title),
      el('span', 'num', `${thesis.currentBelief}%`),
      el('p', 'micro muted', `${thesis.polarity ?? '—'} · HORIZON ${thesis.window} · LAST REVISED ${thesis.lastRevised}`),
      el('p', 'small muted', `虽然${thesis.conflict.although}——但是${thesis.conflict.but}`),
    )
    item.append(link)
    list.append(item)
  })
  const archived = data.theses.filter((thesis) => thesis.status === 'closed' || thesis.status === 'invalidated')
  fill('thesis-archive-note', archived.length ? `${data.pageCopy.thesis.archiveNote} 当前存档：${archived.map((thesis) => `${thesis.title}（${thesis.status === 'closed' ? '已归档' : '已失效'}，${thesis.updated}）`).join('；')}` : '')
}

function sectionHeading(kicker, title) {
  return [el('p', 'micro muted', kicker), el('h2', 'section-title', title)]
}
function rows(target, items, fields) {
  items.forEach((item, index) => {
    const row = el('li', 'system-data-row')
    row.append(el('span', 'num muted', String(index + 1).padStart(2, '0')))
    const body = el('div')
    fields.forEach(([key, className = '']) => {
      if (item[key] !== undefined) body.append(el(key === 'name' || key === 'title' || key === 'layer' || key === 'level' ? 'h3' : 'p', className, item[key]))
    })
    row.append(body)
    target.append(row)
  })
}

function renderSystem(data) {
  const system = data.system
  fill('system-intro', data.pageCopy.system.intro)
  const selector = byId('system-state-selector')
  const panels = byId('system-state-panels')
  selector.replaceChildren()
  panels.replaceChildren()
  const stateIds = ['trend-long', 'range', 'trend-short', 'ice']
  system.marketStates.forEach((state, index) => {
    const id = stateIds[index]
    const button = el('button', 'state-button')
    button.type = 'button'
    button.dataset.state = id
    button.dataset.label = state.state
    button.setAttribute('aria-pressed', String(index === 0))
    add(button, el('span', 'num', state.position), el('strong', '', state.state))
    selector.append(button)
    const panel = el('article', 'state-display')
    panel.dataset.statePanel = id
    panel.hidden = index !== 0
    add(panel, el('p', 'state-display__position', state.position), el('h3', '', state.state))
    const dl = el('dl', 'state-display__grid')
    ;[['判定条件', state.condition], ['允许的交易', state.allowed]].forEach(([term, value]) => {
      const block = el('div')
      add(block, el('dt', '', term), el('dd', '', value))
      dl.append(block)
    })
    panel.append(dl)
    panels.append(panel)
  })
  fill('state-status', `当前状态：${system.marketStates[0].state}`)
  fill('system-state-note', data.pageCopy.system.stateNote)
  selector.querySelectorAll('button').forEach((button) => button.addEventListener('click', () => {
    selector.querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)))
    panels.querySelectorAll('[data-state-panel]').forEach((panel) => { panel.hidden = panel.dataset.statePanel !== button.dataset.state })
    fill('state-status', `当前状态：${button.dataset.label}`)
  }))

  rows(byId('system-layer-list'), system.pyramid, [['layer'], ['role', 'water small'], ['desc', 'muted']])
  fill('system-closure', data.pageCopy.system.closure)
  renderSystemEssentials(byId('system-essentials'), system)
  renderSystemAdaptation(byId('system-adaptation'), system.adaptation)
  renderSystemLifecycle(byId('system-lifecycle'), system.lifecycle)
  renderSystemTape(byId('system-tape'), system.tapeSignals)
  renderSystemTrigger(byId('system-trigger'), system, data.pageCopy.system.triggerNote)
  renderSystemExecution(byId('system-execution'), system)
  renderSystemReview(byId('system-review-content'), system, data.pageCopy.system.reviewNote)
  const evolution = byId('system-evolution-list')
  system.evolution.forEach((entry) => {
    const article = el('article', 'system-evolution-item')
    article.append(el('h3', '', entry.theme))
    article.append(textList(entry.points, 'system-point-list'))
    evolution.append(article)
  })
  const principles = byId('system-principles')
  system.principles.forEach((principle) => {
    const item = el('div', 'system-principle')
    add(item, el('span', '', principle.k), el('p', '', principle.v))
    principles.append(item)
  })
  fill('system-motto', data.site.motto)
  const links = byId('system-ending-links')
  add(links,
    routeLink('延伸阅读《做赌场，不做赌徒》 →', '#/essays/casino-boss'),
    routeLink('规则之外，约束层接管：无为 →', '#/wuwei', 'wuwei.html'),
  )
}

function systemSection(target, kicker, title, note) {
  target.replaceChildren()
  add(target, ...sectionHeading(kicker, title))
  if (note) target.append(el('p', 'system-section-note muted', note))
}
function renderSystemEssentials(target, system) {
  systemSection(target, `02 · ${system.essentials.en}`, system.essentials.title, system.essentials.core)
  target.append(textList(system.essentials.steps, 'system-point-list'))
  const three = el('div', 'system-three')
  system.three.forEach((item) => {
    const article = el('article')
    add(article, el('h3', '', item.title), el('p', 'muted', item.desc))
    three.append(article)
  })
  target.append(three)
  const casino = el('blockquote', 'system-casino')
  add(casino, el('p', '', system.casino.quote), el('p', 'muted', system.casino.body))
  target.append(casino)
}
function renderSystemAdaptation(target, item) {
  systemSection(target, `SYSTEM ADAPTATION · ${item.en}`, item.title, item.note)
  const chain = el('ol', 'system-chain')
  item.chain.forEach((step, index) => add(chain, el('li', '', `${String(index + 1).padStart(2, '0')} · ${step}`)))
  target.append(chain, el('p', 'muted', item.chainNote))
  const list = el('div', 'system-two-columns')
  item.items.forEach((entry) => {
    const article = el('article')
    add(article, el('h3', '', entry.name), el('p', 'water small', entry.question), el('p', 'muted', entry.reading))
    list.append(article)
  })
  target.append(list)
}
function renderSystemLifecycle(target, lifecycle) {
  systemSection(target, `03 · ${lifecycle.en}`, lifecycle.title, lifecycle.rule)
  const stages = el('ol', 'lifecycle-track')
  lifecycle.stages.forEach((stage) => {
    const item = el('li', 'lifecycle-stage')
    add(item, el('h3', '', stage.name), el('p', '', stage.feature), el('p', 'lifecycle-stage__tactic', stage.tactic))
    stages.append(item)
  })
  target.append(stages, textList(lifecycle.decay, 'system-point-list system-decay'))
}
function renderSystemTape(target, tape) {
  systemSection(target, `04 · ${tape.en}`, tape.title, tape.note)
  const list = el('ol', 'system-data-list')
  rows(list, tape.layers, [['name'], ['when', 'water small'], ['examples'], ['usage', 'muted']])
  target.append(list)
  const capital = el('div', 'system-subsection')
  add(capital, el('p', 'micro muted', tape.capitalStructure.en), el('h3', 'serif', tape.capitalStructure.title), el('p', 'muted', tape.capitalStructure.note))
  const items = el('div', 'system-two-columns')
  tape.capitalStructure.items.forEach((entry) => {
    const article = el('article')
    add(article, el('p', 'micro muted', entry.question), el('h3', '', entry.name), el('p', 'muted', entry.reading))
    items.append(article)
  })
  capital.append(items)
  target.append(capital)
}
function renderSystemTrigger(target, system, note) {
  systemSection(target, `05 · ${system.triggerSpecs.en}`, system.triggerSpecs.title, `${system.triggerSpecs.rule} ${dataSafe(system.triggerSpecs.note)} ${dataSafe(system.ifThen.core)}`)
  const types = el('div', 'system-two-columns')
  system.triggerSpecs.types.forEach((type) => {
    const article = el('article')
    add(article, el('h3', '', type.name), el('p', 'muted', type.examples))
    types.append(article)
  })
  target.append(types)
  const list = el('div', 'protocol-list')
  system.ifThen.items.forEach((text, index) => {
    const detail = el('details')
    add(detail, el('summary', '', `${String(index + 1).padStart(2, '0')} · IF–THEN`), el('p', '', text))
    list.append(detail)
  })
  target.append(el('p', 'micro muted', `${system.ifThen.en} · ${system.ifThen.title} · ${system.ifThen.core}`), list)
  target.append(el('p', 'system-section-note muted', note))
}
function dataSafe(value) { return value ? String(value) : '' }
function renderSystemExecution(target, system) {
  const execution = system.execution
  systemSection(target, `06 · ${execution.en}`, execution.title, execution.rule)
  const layers = el('div', 'system-three')
  execution.layers.forEach((layer) => {
    const article = el('article')
    add(article, el('p', 'micro muted', layer.role), el('h3', '', layer.level), el('p', 'muted', layer.desc))
    layers.append(article)
  })
  target.append(layers, el('p', 'system-section-note muted', execution.note))
  const time = el('div', 'system-subsection')
  add(time, el('p', 'micro muted', system.timeResonance.en), el('h3', 'serif', system.timeResonance.title), el('p', 'body-large', system.timeResonance.rule), el('p', 'muted', system.timeResonance.note))
  const scales = el('div', 'system-three')
  system.timeResonance.scales.forEach((scale) => {
    const article = el('article')
    add(article, el('p', 'micro muted', scale.role), el('h3', '', scale.name), el('p', 'muted', scale.desc))
    scales.append(article)
  })
  const states = el('ol', 'system-data-list')
  rows(states, system.timeResonance.states, [['name'], ['condition'], ['action', 'muted']])
  add(time, scales, states)
  target.append(time)
  const position = el('div', 'system-subsection')
  add(position, el('p', 'micro muted', system.positionDiscipline.en), el('h3', 'serif', system.positionDiscipline.title), textList(system.positionDiscipline.points, 'system-point-list'))
  target.append(position)
}
function renderSystemReview(target, system, note) {
  systemSection(target, `07 · ${system.tradingReview.en}`, system.tradingReview.title, system.tradingReview.core)
  target.append(textList(system.tradingReview.points, 'system-point-list'))
  target.append(el('p', 'system-section-note muted', note))
}

function renderJournal(data) {
  fill('journal-title-note', data.pageCopy.journal.intro)
  fill('journal-year', data.journal[0].date.split('.')[0])
  const revisions = byId('journal-revisions')
  data.journalChanges.forEach((revision) => {
    const thesis = thesisById(data, revision.thesisId)
    const delta = deltaOf(revision)
    const link = routeLink('', thesisRoute(revision.thesisId), thesisHref(data, revision.thesisId), 'journal-revision-row')
    link.dataset.revisionId = revision.id
    add(link,
      el('time', 'num muted', revision.date),
      el('h3', '', thesis?.title ?? revision.thesisId),
      el('p', 'num', `${revision.previous} → ${revision.current} ${delta > 0 ? '+' : ''}${delta}`),
      el('p', 'muted small', revision.reason),
    )
    revisions.append(link)
  })
  const shelf = byId('journal-shelf')
  data.journal.forEach((entry) => {
    const link = el('a', '', entry.date)
    link.href = `#entry-${entry.date.replaceAll('.', '')}`
    shelf.append(link)
  })
  const entries = byId('journal-entries')
  const typeMeta = { up: ['↑', '上调概率'], down: ['↓', '下调概率'], risk: ['△', '新增风险'], new: ['＋', '新增记录'] }
  data.journal.forEach((entry, entryIndex) => {
    const zero = entry.date === '2026.12.13'
    const section = el('section', `journal-entry shell ${zero ? 'journal-entry--zero' : ''}`)
    section.id = `entry-${entry.date.replaceAll('.', '')}`
    section.dataset.journalDate = entry.date
    const grid = el('div', 'journal-entry__grid')
    const date = el('time', 'journal-date', entry.date)
    date.dateTime = entry.date.replaceAll('.', '-')
    date.append(el('small', '', `${entry.items.length} 条叙事${zero ? ' · 零变化' : ''}`))
    const dossiers = el('div', 'journal-dossiers')
    if (zero) dossiers.append(el('p', 'journal-silence__zero', '0'))
    entry.items.forEach((item, itemIndex) => {
      const detail = el('details', 'journal-dossier')
      detail.open = entryIndex === 0 && itemIndex === 0
      detail.dataset.journalItem = `${entry.date}-${itemIndex + 1}`
      const [mark, label] = typeMeta[item.type] ?? ['·', item.type]
      const summary = el('summary')
      add(summary, el('span', 'journal-dossier__type', `${mark} ${label}`), el('strong', '', item.target))
      const body = el('div', 'journal-dossier__body')
      body.append(el('p', '', item.note))
      if (item.thesisId) body.append(routeLink('查看关联命题 →', thesisRoute(item.thesisId), thesisHref(data, item.thesisId)))
      add(detail, summary, body)
      dossiers.append(detail)
    })
    add(grid, date, dossiers)
    section.append(grid)
    entries.append(section)
  })
  fill('journal-quote', data.pageCopy.journal.quote)
  fill('journal-signature', `${ganzhiToday(new Date())} · 观复自题`)
}
function ganzhiToday(date) {
  const stems = '甲乙丙丁戊己庚辛壬癸'
  const branches = '子丑寅卯辰巳午未申酉戌亥'
  const year = date.getFullYear()
  const yearName = `${stems[(year - 4) % 10]}${branches[(year - 4) % 12]}`
  const jdn = Math.floor(date.getTime() / 86400000 + 2440588)
  const day = (jdn + 49) % 60
  return `${yearName}年 ${stems[day % 10]}${branches[day % 12]}日`
}

function renderLedger(data) {
  const ledger = [...data.ledger].sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.id.localeCompare(b.id))
  const latest = ledger[0]
  const thesis = thesisById(data, latest.thesisId)
  fill('ledger-latest-meta', `LATEST REVISION · ${latest.id} · ${latest.date} · APPEND ONLY`)
  fill('ledger-title', thesis?.title ?? latest.thesisId)
  fill('ledger-previous', latest.previous)
  fill('ledger-current', latest.current)
  fill('ledger-reason', latest.reason)
  fill('ledger-delta-label', `${deltaOf(latest) > 0 ? '+' : ''}${deltaOf(latest)}pp · ${directionOf(latest).toUpperCase()}`)
  const evidence = byId('ledger-latest-evidence')
  ;(latest.evidence ?? []).forEach((item, index) => add(evidence, el('li', '', `${String(index + 1).padStart(2, '0')} · ${item}`)))
  fill('ledger-latest-note', latest.note ?? '')
  const history = byId('ledger-events')
  ledger.forEach((revision) => {
    const related = thesisById(data, revision.thesisId)
    const delta = deltaOf(revision)
    const item = el('li', `ledger-event ${delta === 0 ? 'ledger-event--confirm' : ''}`)
    item.id = `revision-${revision.id}`
    item.dataset.ledgerId = revision.id
    const main = el('div', 'ledger-event__main')
    add(main,
      el('p', 'micro muted', `${revision.id} · ${related?.title ?? revision.thesisId}`),
      el('p', 'ledger-event__change', `${revision.previous} → ${revision.current} ${delta > 0 ? '+' : ''}${delta}`),
      el('p', 'micro muted', directionOf(revision).toUpperCase()),
      el('p', 'ledger-event__reason', revision.reason),
    )
    if (revision.note) main.append(el('p', 'ledger-event__note muted small', revision.note))
    if (revision.evidence?.length) main.append(textList(revision.evidence, 'ledger-event__evidence'))
    main.append(routeLink('查看原命题 →', thesisRoute(revision.thesisId), thesisHref(data, revision.thesisId)))
    add(item, el('time', 'micro muted', revision.date), main)
    history.append(item)
  })
  fill('ledger-count', `${data.ledger.length} 条事实记录 · 改变与确认均保留`)
}

function renderWuwei(data) {
  const { stopLoss, emotion, lifeOs } = data.wuwei
  fill('wuwei-intro', '最不像交易板块的交易板块——没有指标，没有形态，只有止损、情绪与生活。操作是阳，不操作是阴。多数人只看到阳，看不到阴的力量。')
  fill('wuwei-opening-quote', stopLoss.truths[2])
  fill('stop-title', `01 · ${stopLoss.en} · ${stopLoss.title}`)
  fill('stop-intro', stopLoss.intro)
  const three = byId('wuwei-three')
  stopLoss.three.forEach((item, index) => {
    const article = el('article')
    add(article, el('span', 'micro muted', String(index + 1).padStart(2, '0')), el('h3', '', item.title), el('p', 'muted', item.desc))
    three.append(article)
  })
  const truths = byId('wuwei-truths')
  stopLoss.truths.forEach((truth, index) => {
    const row = el('div', `wuwei-truth-row ${index === 0 ? 'wuwei-truth-row--lead' : ''}`)
    add(row, el('span', 'micro muted', String(index + 1).padStart(2, '0')), el('p', '', truth))
    truths.append(row)
  })
  fill('emotion-title', emotion.title)
  fill('emotion-en', `02 · ${emotion.en}`)
  const emotions = byId('wuwei-emotion-list')
  emotion.points.forEach((point) => {
    const row = el('div', 'wuwei-emotion__line')
    add(row, el('h3', '', point.k), el('p', '', point.v))
    emotions.append(row)
  })
  fill('life-title', lifeOs.title)
  fill('life-en', `03 · ${lifeOs.en}`)
  const life = byId('wuwei-life-copy')
  lifeOs.body.forEach((paragraph) => life.append(el('p', '', paragraph)))
}

export function renderPage(page, data) {
  const renderers = { home: renderHome, world: renderWorld, research: renderResearch, thesis: renderThesis, system: renderSystem, journal: renderJournal, ledger: renderLedger, wuwei: renderWuwei }
  const renderer = renderers[page]
  if (!renderer) throw new Error(`Unknown prototype page: ${page}`)
  renderer(data)
  const footer = document.querySelector('.page-footer')
  if (footer && !footer.querySelector('[data-site-disclaimer]')) {
    const note = el('p', 'page-footer__disclaimer small', data.site.disclaimer)
    note.dataset.siteDisclaimer = 'true'
    footer.append(note)
  }
}
