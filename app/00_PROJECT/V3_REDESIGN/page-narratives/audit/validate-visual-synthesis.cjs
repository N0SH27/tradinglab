const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'visual-synthesis')
const baseline = path.join(__dirname, 'synthesis-baseline')
fs.mkdirSync(output, { recursive: true })
fs.mkdirSync(baseline, { recursive: true })

const routes = [
  ['home', '/'], ['world', '/map'], ['research', '/research/report-8'],
  ['thesis', '/thesis/compute'], ['system', '/system'], ['journal', '/journal'], ['wuwei', '/wuwei'],
]
const targets = new Set(['research', 'thesis', 'system', 'journal', 'wuwei'])
const widths = [320, 375, 390, 768, 1024, 1440]
const props = [
  'display', 'marginLeft', 'marginBottom', 'letterSpacing',
  'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'columnGap', 'rowGap', 'lineHeight', 'color', 'backgroundColor', 'opacity',
  'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth',
  'borderTopStyle', 'borderRightStyle', 'borderBottomStyle', 'borderLeftStyle',
  'textDecorationLine', 'textDecorationColor', 'textDecorationThickness', 'textUnderlineOffset',
  'transitionProperty', 'transitionDuration', 'transitionTimingFunction', 'transform',
]
const round = (n) => Math.round(n * 10) / 10

async function snapshot(page) {
  return page.evaluate((props) => {
    const round = (n) => Math.round(n * 10) / 10
    const selectors = {
      author: '#page-root > header.fixed a[href="#/"] > span.label-sm',
      signature: '#page-root > footer > div.hairline-t .flex.items-center.gap-3.mb-4 > span.font-mono-num',
      footerTop: '#page-root > footer > div:first-child',
      footerGrid: '#page-root > footer > div:first-child > div.grid.grid-cols-2',
      footerHeading: '#page-root > footer > div:first-child > div.grid.grid-cols-2 > div > div.font-serif-sc:first-child',
      footerItem: '#page-root > footer > div:first-child ul.space-y-2 > li',
      journalDate: 'section.border-t.py-12.md\\:py-16 a.ink-row > span:first-child',
      journalTitle: 'section.border-t.py-12.md\\:py-16 a.ink-row > span:nth-child(2)',
      systemLink: 'section.hairline-t.py-16.md\\:py-24 > div.mt-12.text-center a',
      thesisMapBox: 'article > section.hairline-t.pt-12.md\\:pt-16.pb-20.max-w-3xl > div.border',
      thesisMapLink: 'article > section.hairline-t.pt-12.md\\:pt-16.pb-20.max-w-3xl > div.border > a.ink-hv',
      thesisMapName: 'article > section.hairline-t.pt-12.md\\:pt-16.pb-20.max-w-3xl > div.border > a.ink-hv > span:first-child',
      thesisCta: 'article > div.hairline-t.py-14.flex.flex-wrap.gap-4 > a.btn-line',
    }
    return {
      text: document.body.textContent.replace(/\s+/g, ' ').trim(),
      links: [...document.querySelectorAll('a')].map((a) => [a.getAttribute('href'), (a.textContent || '').trim()]),
      counts: [document.body.querySelectorAll('*').length, document.querySelectorAll('section').length, document.querySelectorAll('a').length, document.querySelectorAll('svg').length],
      width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      viewport: innerWidth,
      height: document.documentElement.scrollHeight,
      styles: [...document.body.querySelectorAll('*')].map((el) => {
        const style = getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        return {
          tag: el.tagName,
          className: el.getAttribute('class') || '',
          values: Object.fromEntries(props.map((prop) => [prop, style[prop]])),
          flags: Object.fromEntries(Object.entries(selectors).map(([key, selector]) => [key, el.matches(selector)])),
          rect: [round(rect.x + scrollX), round(rect.y + scrollY), round(rect.width), round(rect.height)],
        }
      }),
    }
  }, props)
}

function allowed(name, width, el, prop) {
  if (width < 768 || !targets.has(name)) return false
  if (el.flags.author && ['display', 'marginLeft', 'letterSpacing'].includes(prop)) return true
  if (el.flags.signature && prop === 'letterSpacing') return true
  if (el.flags.footerTop && ['paddingTop', 'paddingBottom'].includes(prop)) return true
  if (el.flags.footerGrid && ['columnGap', 'rowGap'].includes(prop)) return true
  if (el.flags.footerHeading && ['marginBottom', 'paddingBottom', 'borderBottomWidth', 'borderBottomStyle'].includes(prop)) return true
  if (el.flags.footerItem && prop === 'lineHeight') return true
  if (name === 'journal' && el.flags.journalDate && prop === 'letterSpacing') return true
  if (name === 'journal' && el.flags.journalTitle && ['transitionProperty', 'transitionDuration', 'transitionTimingFunction'].includes(prop)) return true
  if (name === 'system' && el.flags.systemLink && ['textDecorationLine', 'textDecorationColor', 'textDecorationThickness', 'textUnderlineOffset', 'transitionProperty', 'transitionDuration', 'transitionTimingFunction'].includes(prop)) return true
  if (name === 'thesis' && el.flags.thesisMapBox && prop.startsWith('border')) return true
  if (name === 'thesis' && el.flags.thesisMapLink && ['paddingLeft', 'paddingRight'].includes(prop)) return true
  if (name === 'thesis' && el.flags.thesisMapName && ['transitionProperty', 'transitionDuration', 'transitionTimingFunction'].includes(prop)) return true
  if (name === 'thesis' && el.flags.thesisCta && ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'backgroundColor', 'color', 'textUnderlineOffset'].includes(prop)) return true
  if (name === 'thesis' && el.flags.thesisCta && prop.startsWith('border')) return true
  return false
}

function hasStyle(state, flag, prop, expected) {
  const el = state.styles.find((item) => item.flags[flag])
  if (!el) return false
  return expected === undefined ? true : el.values[prop] === expected
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })
  const report = { checks: [], interactions: [], failures: [] }
  const fail = (name, type, details = {}) => report.failures.push({ name, type, ...details })
  const interaction = (name, passed, details = {}) => {
    report.interactions.push({ name, passed, ...details })
    if (!passed) fail('interaction', 'failed', { name, ...details })
  }
  try {
    for (const [name, route] of routes) {
      for (const width of widths) {
        const page = await context.newPage()
        await page.setViewportSize({ width, height: 1000 })
        const errors = []
        page.on('pageerror', (error) => errors.push(error.message))
        page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
        page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })
        try {
          await page.goto(`http://localhost:7100/#${route}`, { waitUntil: 'domcontentloaded', timeout: 45000 })
          await page.locator('#page-root').waitFor()
          await page.locator('h1').first().waitFor()
          await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {})
          await page.evaluate(() => Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 8000))]))
          if (await page.locator('link[href*="visual-synthesis.css"]').count() !== 1) throw new Error(`visual-synthesis.css missing on ${name}`)
          await page.evaluate(() => { document.querySelector('link[href*="visual-synthesis.css"]').disabled = true })
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const before = await snapshot(page)
          if (width === 1440 && targets.has(name)) {
            await page.screenshot({ path: path.join(baseline, `${name}-1440.jpg`), type: 'jpeg', quality: 86, fullPage: true })
          }
          await page.evaluate(() => { document.querySelector('link[href*="visual-synthesis.css"]').disabled = false })
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const after = await snapshot(page)
          const check = { name, width, intended: 0, unexpected: [], geometry: [], errors, beforeHeight: before.height, afterHeight: after.height }
          if (before.text !== after.text) fail(name, 'text-changed', { width })
          if (JSON.stringify(before.links) !== JSON.stringify(after.links)) fail(name, 'links-changed', { width })
          if (JSON.stringify(before.counts) !== JSON.stringify(after.counts)) fail(name, 'dom-changed', { width, before: before.counts, after: after.counts })
          if (after.width > after.viewport + 1) fail(name, 'overflow', { width: after.width, viewport: after.viewport })
          if (errors.length) fail(name, 'browser-errors', { width, errors })

          for (let i = 0; i < before.styles.length; i++) {
            const a = before.styles[i]
            const b = after.styles[i]
            for (const prop of props) {
              if (a.values[prop] === b.values[prop]) continue
              if (allowed(name, width, b, prop)) check.intended++
              else check.unexpected.push({ index: i, tag: b.tag, className: b.className, prop, before: a.values[prop], after: b.values[prop] })
            }
            if ((width < 768 || !targets.has(name)) && JSON.stringify(a.rect) !== JSON.stringify(b.rect)) {
              check.geometry.push({ index: i, tag: b.tag, before: a.rect, after: b.rect })
            }
          }
          if (check.unexpected.length) fail(name, 'unexpected-style', { width, styles: check.unexpected.slice(0, 20) })
          if (check.geometry.length) fail(name, 'unexpected-geometry', { width, geometry: check.geometry.slice(0, 20) })
          if (width < 768 && check.intended) fail(name, 'mobile-changed', { width, intended: check.intended })
          if (width >= 768 && targets.has(name) && !check.intended) fail(name, 'missing-visual-rule', { width })
          if (!targets.has(name) && check.intended) fail(name, 'protected-page-changed', { width, intended: check.intended })

          if (width >= 768 && targets.has(name)) {
            if (!hasStyle(after, 'author', 'display', 'block')) fail(name, 'author-signature-not-visible', { width })
            if (!hasStyle(after, 'footerGrid', 'rowGap', '48px')) fail(name, 'archive-rhythm-missing', { width })
            if (!hasStyle(after, 'footerHeading', 'borderBottomWidth', '0px')) fail(name, 'archive-line-not-removed', { width })
          }
          if (name === 'journal' && width >= 768 && !hasStyle(after, 'journalDate', 'letterSpacing', '0.6px')) fail(name, 'journal-date-style-missing', { width })
          if (name === 'system' && width >= 768 && !hasStyle(after, 'systemLink', 'textDecorationLine', 'underline')) fail(name, 'reading-link-style-missing', { width })
          if (name === 'thesis' && width >= 768) {
            if (!hasStyle(after, 'thesisMapBox', 'borderTopWidth', '0px')) fail(name, 'map-box-not-cleared', { width })
            if (!hasStyle(after, 'thesisCta', 'paddingLeft', '0px')) fail(name, 'text-path-not-cleared', { width })
          }

          report.checks.push(check)
          console.log(JSON.stringify({ name, width, intended: check.intended, unexpected: check.unexpected.length, geometry: check.geometry.length, overflow: after.width - after.viewport, errors: errors.length, height: `${before.height}→${after.height}` }))
          if (width === 390 || width === 1440) {
            await page.evaluate(() => scrollTo(0, 0))
            await page.screenshot({ path: path.join(output, `${name}-${width}.jpg`), type: 'jpeg', quality: 86, fullPage: true })
          }
          if (name === 'research' && width === 1440) {
            const sticky = await page.evaluate(() => {
              const section = document.querySelector('#effective-data')
              const title = section?.querySelector(':scope > div:first-child')
              if (!section || !title) return null
              scrollTo({ top: section.getBoundingClientRect().top + scrollY + 180, behavior: 'instant' })
              return new Promise((resolve) => setTimeout(() => resolve({
                position: getComputedStyle(title).position,
                titleTop: title.getBoundingClientRect().top,
                titleBottom: title.getBoundingClientRect().bottom,
                sectionBottom: section.getBoundingClientRect().bottom,
              }), 120))
            })
            const passed = sticky && sticky.position === 'sticky' && Math.abs(sticky.titleTop - 96) < 1 && sticky.titleBottom <= sticky.sectionBottom
            report.sticky = { passed, ...sticky }
            if (!passed) fail(name, 'sticky-failed', { sticky })
          }
        } finally {
          await page.close()
        }
      }
    }

    const motionContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference', colorScheme: 'light' })
    const system = await motionContext.newPage()
    await system.setViewportSize({ width: 1440, height: 1000 })
    await system.goto('http://localhost:7100/#/system', { waitUntil: 'domcontentloaded' })
    const systemLink = system.locator('section.hairline-t.py-16.md\\:py-24 > div.mt-12.text-center a').first()
    await systemLink.scrollIntoViewIfNeeded()
    await systemLink.hover()
    await system.waitForTimeout(300)
    const systemHover = await systemLink.evaluate((el) => ({ opacity: getComputedStyle(el).opacity, color: getComputedStyle(el).textDecorationColor, href: el.getAttribute('href') }))
    interaction('system-related-link', systemHover.opacity === '1' && systemHover.color !== 'rgba(0, 0, 0, 0)' && systemHover.color !== 'transparent' && systemHover.href === '#/essays/casino-boss', systemHover)
    await system.close()

    const journal = await motionContext.newPage()
    await journal.setViewportSize({ width: 1440, height: 1000 })
    await journal.goto('http://localhost:7100/#/journal', { waitUntil: 'domcontentloaded' })
    const journalRow = journal.locator('section.border-t.py-12.md\\:py-16 a.ink-row').first()
    await journalRow.hover()
    await journal.waitForTimeout(300)
    const journalHover = await journalRow.evaluate((el) => ({ transform: getComputedStyle(el.querySelector(':scope > span:nth-child(2)')).transform, href: el.getAttribute('href') }))
    interaction('journal-thesis-link', journalHover.transform.startsWith('matrix') && journalHover.href?.startsWith('#/thesis/'), journalHover)
    await journal.close()

    const reduced = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })
    const reducedPage = await reduced.newPage()
    await reducedPage.goto('http://localhost:7100/#/journal', { waitUntil: 'domcontentloaded' })
    const reducedRow = reducedPage.locator('section.border-t.py-12.md\\:py-16 a.ink-row').first()
    await reducedRow.hover()
    const reducedTransform = await reducedRow.locator(':scope > span:nth-child(2)').evaluate((el) => getComputedStyle(el).transform)
    interaction('journal-reduced-motion', reducedTransform === 'none', { transform: reducedTransform })
    await reduced.close()

    const thesis = await motionContext.newPage()
    await thesis.setViewportSize({ width: 1440, height: 1000 })
    await thesis.goto('http://localhost:7100/#/thesis/compute', { waitUntil: 'domcontentloaded' })
    const mapLink = thesis.locator('article > section.hairline-t.pt-12.md\\:pt-16.pb-20.max-w-3xl > div.border > a.ink-hv').first()
    await mapLink.hover()
    await thesis.waitForTimeout(300)
    const mapHover = await mapLink.evaluate((el) => ({ transform: getComputedStyle(el.querySelector(':scope > span:first-child')).transform, href: el.getAttribute('href') }))
    interaction('thesis-map-link', mapHover.transform.startsWith('matrix') && mapHover.href === '#/map', mapHover)
    const journalCta = thesis.locator('article > div.hairline-t.py-14.flex.flex-wrap.gap-4 > a[href="#/journal"]')
    await journalCta.click()
    await thesis.waitForFunction(() => location.hash === '#/journal')
    interaction('thesis-journal-path', true, { hash: await thesis.evaluate(() => location.hash) })
    await thesis.close()
    await motionContext.close()
  } finally {
    fs.writeFileSync(path.join(__dirname, 'visual-synthesis-report.json'), JSON.stringify(report, null, 2))
    await browser.close()
  }
  console.log(`SUMMARY ${JSON.stringify({ checks: report.checks.length, failures: report.failures.length, interactions: report.interactions.length, sticky: report.sticky?.passed })}`)
  if (report.failures.length) process.exitCode = 1
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})
