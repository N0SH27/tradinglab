/* TradingLabb 阅读坐标 / 章节序。仅在预览层运行，不写回正式数据。 */
(() => {
  'use strict'

  const ROUTES = new Set(['research', 'thesis', 'system', 'journal', 'wuwei'])
  const TITLE_WORDS = ['基础设施', '产业链', '算力', '硬件', '量产', '泛化', '闭环', '研究', '物理', '中国']
  let mountedKey = ''
  let pageHeader = null
  let sections = []
  let rail = null
  let activeIndex = -1
  let frame = 0
  let retryTimer = 0

  const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
  const currentRoute = () => document.documentElement.dataset.readingRoute || 'original'
  const currentKey = () => `${currentRoute()}:${window.location.hash.split('@')[0]}`
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function element(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined) node.textContent = text
    return node
  }

  function groupTitlePhrases() {
    if (currentRoute() !== 'research') return
    document.querySelectorAll('.report-page > header > h1 .ink-title-reveal:not([data-vs-phrases])').forEach((title) => {
      const chars = [...title.children]
      const text = chars.map((node) => node.textContent || '').join('')
      if (!text || chars.some((node) => node.tagName !== 'SPAN')) return
      const segments = []
      let index = 0
      while (index < text.length) {
        const rest = text.slice(index)
        const ascii = rest.match(/^[\sA-Za-z0-9]+/)?.[0]
        const word = TITLE_WORDS.find((candidate) => rest.startsWith(candidate))
        const segment = ascii || word || text[index]
        segments.push(segment)
        index += segment.length
      }
      title.dataset.vsPhrases = 'true'
      let cursor = 0
      segments.forEach((segment) => {
        const length = [...segment].length
        const members = chars.slice(cursor, cursor + length)
        if (!members.length) return
        const phrase = element('span', 'vs-title-phrase')
        phrase.setAttribute('aria-hidden', 'true')
        title.insertBefore(phrase, members[0])
        members.forEach((node) => phrase.append(node))
        cursor += length
      })
    })
  }

  function pageRoot() {
    const main = document.querySelector('#page-root > main')
    if (!main || !main.querySelector('h1')) return null
    if (currentRoute() === 'research') {
      const root = main.querySelector('.report-page')
      return root ? { main, root, header: root.querySelector(':scope > header'), sections: [...root.querySelectorAll(':scope > section[id]')] } : null
    }
    if (currentRoute() === 'thesis') {
      const root = main.querySelector(':scope > article')
      return root ? { main, root, header: root.querySelector(':scope > header'), sections: [...root.querySelectorAll(':scope > section')] } : null
    }
    const root = main.querySelector(':scope > div')
    if (!root) return null
    const header = root.querySelector(':scope > header')
    const pageSections = [...root.querySelectorAll(':scope > section')]
    if (currentRoute() === 'journal') {
      const ending = [...root.querySelectorAll(':scope > div')].find((node) => node.textContent?.includes('错误的修正记录'))
      if (ending) pageSections.push(ending)
    }
    return { main, root, header, sections: pageSections }
  }

  function sectionTitle(section, index) {
    const heading = section.querySelector('h2')
    if (heading) return clean(heading.textContent)
    const label = section.querySelector(':scope > .label-sm, :scope > div > .label-sm')
    if (label) {
      const parts = clean(label.textContent).split('·').map((part) => part.trim()).filter(Boolean)
      return parts.find((part) => /[\u4e00-\u9fff]/.test(part)) ?? parts.at(-1) ?? `第 ${index + 1} 节`
    }
    if (section.textContent?.includes('错误的修正记录')) return '作者落款'
    if (/等[\s\S]*忍[\s\S]*断[\s\S]*持/.test(section.textContent || '')) return '四字心法'
    return `第 ${index + 1} 节`
  }

  function sectionCode(section, title, index) {
    const explicit = clean(section.querySelector(':scope > .hairline-t span.font-mono-num')?.textContent)
    const roman = explicit.match(/^(Ⅰ|Ⅱ|Ⅲ|Ⅳ|Ⅴ|Ⅵ|Ⅶ|Ⅷ|Ⅸ|Ⅹ)/)?.[1]
    if (roman) return roman
    if (/核心心法|CORE METAPHOR/i.test(title)) return '心'
    if (title === '四字心法') return '守'
    const numeric = title.match(/^(\d+)/)?.[1]
    if (numeric) return numeric.padStart(2, '0')
    if (/^5\s*MIN/i.test(title)) return '5M'
    return String(index + 1).padStart(2, '0')
  }

  function findSection(list, expression, fallback = 0) {
    return list.find((section) => expression.test(section.textContent || '')) ?? list[fallback] ?? null
  }

  function readingSteps(route, list, header) {
    if (route === 'research') return [
      ['导读', list[0]],
      ['核心论证', findSection(list, /5\s*MIN|核心论证/, Math.min(1, list.length - 1))],
      ['证伪边界', findSection(list, /什么会让我改变|阅读边界|WHAT WOULD CHANGE MY MIND/i, list.length - 1)],
    ]
    if (route === 'thesis') return [
      ['当前判断', header],
      ['改变判断', findSection(list, /WHAT WOULD CHANGE MY MIND/)],
      ['修正留痕', findSection(list, /REVISION HISTORY/)],
    ]
    if (route === 'system') return [
      ['识别状态', findSection(list, /市场状态机/)],
      ['决定行动', findSection(list, /触发器规格|IF.?THEN/i)],
      ['执行复盘', findSection(list, /执行复盘|TRADING REVIEW/)],
    ]
    if (route === 'journal') return [
      ['最新修正', list[0]],
      ['季度卷宗', list[1]],
      ['作者落款', list[2]],
    ]
    return [
      ['止损', list[0]],
      ['情绪', list[1]],
      ['生活', list[2]],
    ]
  }

  function scrollToTarget(target) {
    if (!target) return
    target.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  function makeScrollButton(className, label, target) {
    const button = element('button', className)
    button.type = 'button'
    button.setAttribute('aria-label', `前往${label}`)
    button.addEventListener('click', () => scrollToTarget(target))
    return button
  }

  function mountCoordinates(route, header, list) {
    if (!header) return
    const steps = readingSteps(route, list, header).filter(([, target]) => target)
    if (!steps.length) return
    const nav = element('nav', 'vs-coordinate')
    nav.dataset.visualAddition = 'coordinate'
    nav.setAttribute('aria-label', '本页阅读坐标')
    nav.append(element('span', 'vs-coordinate__label', '阅读坐标 · READING MAP'))
    const group = element('div', 'vs-coordinate__steps')
    steps.forEach(([label, target], index) => {
      const button = makeScrollButton('vs-coordinate__step', label, target)
      button.dataset.coordinateTarget = target.id
      button.append(
        element('span', 'vs-coordinate__code', String(index + 1).padStart(2, '0')),
        element('span', '', label),
      )
      group.append(button)
    })
    nav.append(group)
    header.append(nav)
  }

  function mountRail(route, list) {
    const nav = element('nav', 'vs-chapters')
    nav.dataset.visualAddition = 'chapters'
    nav.setAttribute('aria-label', '本页章节序')
    const progress = element('div', 'vs-chapters__progress', `01 / ${String(list.length).padStart(2, '0')}`)
    progress.setAttribute('aria-hidden', 'true')
    const listNode = element('ol', 'vs-chapters__list')
    list.forEach((section, index) => {
      const title = sectionTitle(section, index)
      const item = element('li', 'vs-chapters__item')
      const button = makeScrollButton('vs-chapters__button', title, section)
      button.dataset.chapterIndex = String(index)
      button.append(
        element('span', 'vs-chapters__dot'),
        element('span', 'vs-chapters__code', sectionCode(section, title, index)),
        element('span', 'vs-chapters__name', title),
      )
      item.append(button)
      listNode.append(item)
    })
    nav.append(progress, listNode)
    document.body.append(nav)
    return nav
  }

  function updateReadingState() {
    frame = 0
    if (!rail || !sections.length) return
    const pastHeader = pageHeader ? pageHeader.getBoundingClientRect().bottom < 96 : window.scrollY > 240
    rail.classList.toggle('is-visible', pastHeader)
    let next = 0
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= 180) next = index
    })
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) next = sections.length - 1
    if (next === activeIndex) return
    activeIndex = next
    const progress = rail.querySelector('.vs-chapters__progress')
    if (progress) progress.textContent = `${String(activeIndex + 1).padStart(2, '0')} / ${String(sections.length).padStart(2, '0')}`
    rail.querySelectorAll('.vs-chapters__item').forEach((item, index) => {
      item.classList.toggle('is-read', index < activeIndex)
      item.classList.toggle('is-current', index === activeIndex)
      const button = item.querySelector('button')
      if (index === activeIndex) button.setAttribute('aria-current', 'location')
      else button.removeAttribute('aria-current')
    })
    const coordinates = [...document.querySelectorAll('.vs-coordinate__step')]
    let currentCoordinate = 0
    coordinates.forEach((button, index) => {
      const target = document.getElementById(button.dataset.coordinateTarget)
      if (target && target.getBoundingClientRect().top <= 180) currentCoordinate = index
    })
    coordinates.forEach((button, index) => {
      button.classList.toggle('is-current', index === currentCoordinate)
      if (index === currentCoordinate) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
  }

  function scheduleReadingState() {
    if (!frame) frame = requestAnimationFrame(updateReadingState)
  }

  function assignAnchors(route, list, header) {
    const all = header ? [header, ...list] : [...list]
    all.forEach((node, index) => {
      if (!node.id) node.id = `reading-${route}-${String(index + 1).padStart(2, '0')}`
      node.classList.add('vs-anchor')
    })
  }

  function unmount() {
    window.clearTimeout(retryTimer)
    rail?.remove()
    rail = null
    sections = []
    pageHeader = null
    activeIndex = -1
    mountedKey = ''
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  function mount() {
    const route = currentRoute()
    if (!ROUTES.has(route)) {
      if (mountedKey || rail) unmount()
      return
    }
    const key = currentKey()
    if (mountedKey === key && rail?.isConnected && document.querySelector('[data-visual-addition="coordinate"]')) return
    if (mountedKey && mountedKey !== key) unmount()
    const page = pageRoot()
    if (!page || !page.header || !page.sections.length) {
      retryTimer = window.setTimeout(mount, 100)
      return
    }
    mountedKey = key
    pageHeader = page.header
    sections = page.sections
    assignAnchors(route, sections, pageHeader)
    mountCoordinates(route, pageHeader, sections)
    rail = mountRail(route, sections)
    groupTitlePhrases()
    activeIndex = -1
    updateReadingState()
  }

  function scheduleMount() {
    window.clearTimeout(retryTimer)
    retryTimer = window.setTimeout(mount, 60)
  }

  const observer = new MutationObserver(() => {
    const coordinate = document.querySelector('[data-visual-addition="coordinate"]')
    if (mountedKey !== currentKey() || (ROUTES.has(currentRoute()) && !coordinate)) scheduleMount()
  })

  function start() {
    const main = document.querySelector('#page-root > main')
    if (!main) {
      retryTimer = window.setTimeout(start, 60)
      return
    }
    observer.observe(main, { childList: true, subtree: true })
    window.addEventListener('hashchange', scheduleMount)
    window.addEventListener('scroll', scheduleReadingState, { passive: true })
    window.addEventListener('resize', scheduleReadingState)
    window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', scheduleReadingState)
    mount()
  }

  start()
})()
