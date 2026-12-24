const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'visual-accents')
fs.mkdirSync(output, { recursive: true })
const routes = [
  ['home', '/'], ['world', '/map'], ['research', '/research/report-8'],
  ['thesis', '/thesis/compute'], ['system', '/system'], ['journal', '/journal'], ['wuwei', '/wuwei'],
]
const widths = [320, 375, 390, 768, 1024, 1440]
const targets = new Set(['system', 'research', 'thesis'])
const props = [
  'position', 'top', 'alignSelf', 'textAlign', 'flexGrow', 'flexShrink', 'flexBasis',
  'fontVariantNumeric', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing',
  'color', 'backgroundColor', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
  'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'borderTopWidth', 'borderBottomWidth',
  'maxWidth', 'gridColumnStart', 'gridColumnEnd', 'textWrap',
]
const round = (n) => Math.round(n * 10) / 10

async function snapshot(page) {
  return page.evaluate((props) => {
    const round = (n) => Math.round(n * 10) / 10
    const elements = [...document.body.querySelectorAll('*')]
    return {
      text: document.body.innerText.replace(/\r/g, ''),
      links: [...document.querySelectorAll('a')].map((a) => [a.getAttribute('href'), (a.textContent || '').trim()]),
      counts: [elements.length, document.querySelectorAll('section').length, document.querySelectorAll('a').length, document.querySelectorAll('svg').length],
      width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
      viewport: innerWidth,
      height: document.documentElement.scrollHeight,
      styles: elements.map((el) => {
        const style = getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        return {
          tag: el.tagName,
          className: el.getAttribute('class') || '',
          values: Object.fromEntries(props.map((prop) => [prop, style[prop]])),
          x: round(rect.x + scrollX),
          width: round(rect.width),
          systemClimaxAll: !!el.closest('section.py-20.md\\:py-32'),
          systemClimaxContainer: el.matches('section.py-20.md\\:py-32 > div.max-w-4xl'),
          systemClimaxQuote: el.matches('section.py-20.md\\:py-32 > div.max-w-4xl > p.font-serif-sc.font-black'),
          researchCoreAll: !!el.closest('.report-page > section#five-min'),
          researchCore: el.matches('.report-page > section#five-min'),
          researchCoreLeft: el.matches('.report-page > section#five-min > div:first-child'),
          researchCoreRight: el.matches('.report-page > section#five-min > div:last-child'),
          researchCoreQuote: el.matches('.report-page > section#five-min > div:last-child > blockquote:first-child'),
          thesisClaim: el.matches('article > section > p.font-serif-sc.font-bold.text-lg.md\\:text-xl'),
          thesisClaimAll: !!el.closest('article > section > p.font-serif-sc.font-bold.text-lg.md\\:text-xl'),
        }
      }),
    }
  }, props)
}

function allowed(name, width, el, prop, before, after) {
  if (width < 768) return false
  if (el.systemClimaxContainer && prop === 'maxWidth') {
    return after.maxWidth === '1152px'
  }
  if (el.systemClimaxQuote && ['fontSize', 'lineHeight', 'letterSpacing', 'textWrap'].includes(prop)) {
    const size = parseFloat(after.fontSize)
    const expectedSize = Math.min(60, Math.max(48, width * 0.0415))
    return Math.abs(size - expectedSize) < 0.02
      && Math.abs(parseFloat(after.lineHeight) - size * 1.3) < 0.02
      && Math.abs(parseFloat(after.letterSpacing) + size * 0.025) < 0.02
      && after.textWrap === 'balance'
  }
  if (el.researchCore && ['paddingTop', 'paddingBottom'].includes(prop)) {
    return after.paddingTop === '96px' && after.paddingBottom === '96px'
  }
  if (el.researchCoreQuote && ['fontSize', 'lineHeight'].includes(prop)) {
    return after.fontSize === '22px' && after.lineHeight === '37.4px'
  }
  if (el.thesisClaimAll && ['fontSize', 'lineHeight'].includes(prop)) {
    return after.fontSize === '28px' && after.lineHeight === '49px'
  }
  if (el.thesisClaimAll && prop === 'top') {
    return before.top === '28px' && after.top === '49px'
  }
  if (width >= 1024 && (el.researchCoreLeft || el.researchCoreRight) && ['gridColumnStart', 'gridColumnEnd'].includes(prop)) {
    return el.researchCoreLeft
      ? after.gridColumnStart === '1' && after.gridColumnEnd === 'span 5'
      : after.gridColumnStart === '6' && after.gridColumnEnd === 'span 7'
  }
  return false
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })
  const report = { checks: [], failures: [] }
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
          await page.evaluate(() => Promise.race([
            document.fonts.ready,
            new Promise((resolve) => setTimeout(resolve, 8000)),
          ]))
          const hasLayer = await page.locator('link[href*="visual-accents.css"]').count()
          if (hasLayer !== 1) throw new Error(`visual-accents.css missing on ${name}`)
          await page.evaluate(() => { document.querySelector('link[href*="visual-accents.css"]').disabled = true })
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const before = await snapshot(page)
          await page.evaluate(() => { document.querySelector('link[href*="visual-accents.css"]').disabled = false })
          if (width >= 768 && targets.has(name)) {
            const target = {
              system: ['section.py-20.md\\:py-32 > div.max-w-4xl > p.font-serif-sc.font-black', Math.min(60, Math.max(48, width * 0.0415))],
              research: ['.report-page > section#five-min > div:last-child > blockquote:first-child', 22],
              thesis: ['article > section > p.font-serif-sc.font-bold.text-lg.md\\:text-xl', 28],
            }[name]
            await page.waitForFunction(({ selector, size }) => {
              const el = document.querySelector(selector)
              return el && Math.abs(parseFloat(getComputedStyle(el).fontSize) - size) < 0.02
            }, { selector: target[0], size: target[1] }, { timeout: 5000 }).catch(() => {})
          }
          await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const after = await snapshot(page)
          const check = { name, width, intended: 0, unexpected: [], horizontal: [], errors, beforeHeight: before.height, afterHeight: after.height }
          if (before.text !== after.text) report.failures.push({ name, width, type: 'text-changed' })
          if (JSON.stringify(before.links) !== JSON.stringify(after.links)) report.failures.push({ name, width, type: 'links-changed' })
          if (JSON.stringify(before.counts) !== JSON.stringify(after.counts)) report.failures.push({ name, width, type: 'dom-changed' })
          if (after.width > after.viewport + 1) report.failures.push({ name, width, type: 'overflow', width: after.width, viewport: after.viewport })
          if (errors.length) report.failures.push({ name, width, type: 'browser-errors', errors })

          for (let i = 0; i < before.styles.length; i++) {
            const a = before.styles[i]
            const b = after.styles[i]
            for (const prop of props) {
              if (a.values[prop] === b.values[prop]) continue
              if (allowed(name, width, b, prop, a.values, b.values)) check.intended++
              else check.unexpected.push({ index: i, tag: b.tag, className: b.className, prop, before: a.values[prop], after: b.values[prop] })
            }
            const horizontal = Math.abs(a.x - b.x) > 0.11 || Math.abs(a.width - b.width) > 0.11
            if (horizontal && !b.systemClimaxAll && !b.researchCoreAll && !b.thesisClaimAll) {
              check.horizontal.push({ index: i, tag: b.tag, className: b.className, before: [a.x, a.width], after: [b.x, b.width] })
            }
          }
          if (check.unexpected.length || check.horizontal.length) report.failures.push({ name, width, type: 'unexpected-change', styles: check.unexpected.slice(0, 20), horizontal: check.horizontal.slice(0, 20) })
          if (width < 768 && check.intended) report.failures.push({ name, width, type: 'mobile-changed', intended: check.intended })
          if (width >= 768 && targets.has(name) && !check.intended) report.failures.push({ name, width, type: 'missing-visual-rule' })
          if (!targets.has(name) && check.intended) report.failures.push({ name, width, type: 'other-page-changed', intended: check.intended })
          report.checks.push(check)
          console.log(JSON.stringify({ name, width, intended: check.intended, unexpected: check.unexpected.length, horizontal: check.horizontal.length, overflow: after.width - after.viewport, errors: errors.length, height: `${before.height}→${after.height}` }))

          if (targets.has(name) && (width === 390 || width === 1440)) {
            await page.evaluate(() => scrollTo(0, 0))
            await page.screenshot({ path: path.join(output, `${name}-${width}.jpg`), type: 'jpeg', quality: 84, fullPage: true })
          }
          if (name === 'research' && width === 1440) {
            const sticky = await page.evaluate(() => {
              const section = document.querySelector('#effective-data')
              const title = section?.querySelector(':scope > div:first-child')
              if (!section || !title) return null
              scrollTo(0, section.getBoundingClientRect().top + scrollY + 180)
              const sectionRect = section.getBoundingClientRect()
              const titleRect = title.getBoundingClientRect()
              return { position: getComputedStyle(title).position, titleTop: titleRect.top, titleBottom: titleRect.bottom, sectionBottom: sectionRect.bottom }
            })
            await page.waitForTimeout(100)
            const settled = await page.evaluate(() => {
              const title = document.querySelector('#effective-data > div:first-child')
              const section = document.querySelector('#effective-data')
              if (!title || !section) return null
              return { position: getComputedStyle(title).position, titleTop: title.getBoundingClientRect().top, titleBottom: title.getBoundingClientRect().bottom, sectionBottom: section.getBoundingClientRect().bottom }
            })
            const stickyOkay = settled && settled.position === 'sticky' && Math.abs(settled.titleTop - 96) < 1 && settled.titleBottom <= settled.sectionBottom
            report.sticky = { initial: sticky, settled, passed: !!stickyOkay }
            if (!stickyOkay) report.failures.push({ name, width, type: 'sticky-failed', settled })
            await page.screenshot({ path: path.join(output, 'research-sticky-1440.jpg'), type: 'jpeg', quality: 88 })
          }
        } finally {
          await page.close()
        }
      }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'visual-accents-report.json'), JSON.stringify(report, null, 2))
    await browser.close()
  }
  console.log(`SUMMARY ${JSON.stringify({ checks: report.checks.length, failures: report.failures.length, sticky: report.sticky?.passed })}`)
  if (report.failures.length) process.exitCode = 1
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})
