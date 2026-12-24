const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'reading-rhythm')
fs.mkdirSync(output, { recursive: true })

const routes = [
  ['home', '/'],
  ['world', '/map'],
  ['research', '/research/report-8'],
  ['thesis', '/thesis/compute'],
  ['system', '/system'],
  ['journal', '/journal'],
  ['wuwei', '/wuwei'],
]
const widths = [320, 375, 390, 768, 1024, 1440]
const targets = new Set(['system', 'research', 'thesis'])
const styleProps = [
  'color', 'backgroundColor', 'fontFamily', 'fontSize', 'fontWeight', 'lineHeight',
  'letterSpacing', 'textAlign', 'display', 'position', 'gridTemplateColumns',
  'flexDirection', 'rowGap', 'columnGap', 'paddingTop', 'paddingRight',
  'paddingBottom', 'paddingLeft', 'marginTop', 'marginRight', 'marginBottom',
  'marginLeft', 'borderTopWidth', 'borderRightWidth', 'borderBottomWidth',
  'borderLeftWidth', 'borderTopColor', 'borderBottomColor', 'borderRadius',
  'opacity', 'visibility', 'transform',
]

function round(value) {
  return Math.round(value * 10) / 10
}

async function snapshot(page, name) {
  return page.evaluate(({ styleProps, name }) => {
    const elements = [...document.body.querySelectorAll('*')]
    const round = (value) => Math.round(value * 10) / 10
    return {
      route: document.documentElement.dataset.readingRoute || '',
      title: document.title,
      heading: document.querySelector('h1')?.textContent?.trim() || '',
      text: document.body.innerText.replace(/\r/g, ''),
      links: [...document.querySelectorAll('a')].map((a) => [
        a.getAttribute('href'), (a.textContent || '').trim(),
      ]),
      counts: {
        elements: elements.length,
        sections: document.querySelectorAll('section').length,
        articles: document.querySelectorAll('article').length,
        lists: document.querySelectorAll('ul, ol').length,
        links: document.querySelectorAll('a').length,
        buttons: document.querySelectorAll('button').length,
        images: document.querySelectorAll('img').length,
        svg: document.querySelectorAll('svg').length,
        canvas: document.querySelectorAll('canvas').length,
      },
      documentWidth: document.documentElement.scrollWidth,
      bodyWidth: document.body.scrollWidth,
      viewport: window.innerWidth,
      height: document.documentElement.scrollHeight,
      brokenImages: [...document.images]
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.currentSrc || img.src),
      styles: elements.map((el) => {
        const computed = getComputedStyle(el)
        const rect = el.getBoundingClientRect()
        return {
          tag: el.tagName,
          id: el.id,
          className: el.getAttribute('class') || '',
          values: Object.fromEntries(styleProps.map((prop) => [prop, computed[prop]])),
          x: round(rect.x + window.scrollX),
          width: round(rect.width),
          systemSection: el.matches('section.md\\:pb-28'),
          systemHead: el.matches('section > .hairline-t.pt-5.mb-12.md\\:mb-16'),
          researchSection: el.matches('.report-page > section.md\\:py-20'),
          thesisEvidenceItem: el.matches('article > section > ul.space-y-4.mb-12 > li + li'),
        }
      }),
      pageName: name,
    }
  }, { styleProps, name })
}

function allowedStyleChange(name, width, el, prop, before, after) {
  if (width < 768) return false
  if (name === 'system' && el.systemSection && prop === 'paddingBottom') {
    return before === '112px' && after === '96px'
  }
  if (name === 'system' && el.systemHead && prop === 'marginBottom') {
    return before === '64px' && after === '56px'
  }
  if (name === 'research' && el.researchSection && ['paddingTop', 'paddingBottom'].includes(prop)) {
    return before === '80px' && after === '72px'
  }
  if (name === 'thesis' && el.thesisEvidenceItem && prop === 'marginTop') {
    return before === '16px' && after === '12px'
  }
  return false
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const contexts = {
    original: await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' }),
    tuned: await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' }),
  }
  const report = { checks: [], failures: [], intendedChanges: {} }

  async function open(kind, route, width) {
    const page = await contexts[kind].newPage()
    await page.setViewportSize({ width, height: 1000 })
    const errors = { console: [], page: [], notFound: [] }
    page.on('console', (message) => {
      if (message.type() === 'error') errors.console.push(message.text())
    })
    page.on('pageerror', (error) => errors.page.push(error.message))
    page.on('response', (response) => {
      if (response.status() === 404) errors.notFound.push(response.url())
    })
    const base = kind === 'original' ? '7101' : '7100'
    await page.goto(`http://127.0.0.1:${base}/#${route}`, { waitUntil: 'networkidle', timeout: 45000 })
    await page.locator('#page-root').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(100)
    return { page, errors }
  }

  try {
    for (const [name, route] of routes) {
      for (const width of widths) {
        const original = await open('original', route, width)
        const tuned = await open('tuned', route, width)
        try {
          const before = await snapshot(original.page, name)
          const after = await snapshot(tuned.page, name)
          const check = {
            name, width,
            textEqual: before.text === after.text,
            linksEqual: JSON.stringify(before.links) === JSON.stringify(after.links),
            countsEqual: JSON.stringify(before.counts) === JSON.stringify(after.counts),
            titleEqual: before.title === after.title && before.heading === after.heading,
            beforeHeight: before.height,
            afterHeight: after.height,
            originalErrors: original.errors,
            tunedErrors: tuned.errors,
            overflowOriginal: Math.max(before.documentWidth, before.bodyWidth) - before.viewport,
            overflowTuned: Math.max(after.documentWidth, after.bodyWidth) - after.viewport,
            brokenImages: [...before.brokenImages, ...after.brokenImages],
            unexpectedStyleChanges: [],
            horizontalChanges: [],
            intendedChanges: 0,
          }

          for (const key of ['textEqual', 'linksEqual', 'countsEqual', 'titleEqual']) {
            if (!check[key]) report.failures.push({ name, width, type: key })
          }
          if (check.overflowOriginal > 1 || check.overflowTuned > 1) {
            report.failures.push({ name, width, type: 'horizontal-overflow', original: check.overflowOriginal, tuned: check.overflowTuned })
          }
          if (check.brokenImages.length) report.failures.push({ name, width, type: 'broken-images', urls: check.brokenImages })
          for (const [kind, errors] of [['original', original.errors], ['tuned', tuned.errors]]) {
            for (const [channel, messages] of Object.entries(errors)) {
              if (messages.length) report.failures.push({ name, width, kind, type: channel, messages })
            }
          }

          const length = Math.min(before.styles.length, after.styles.length)
          for (let i = 0; i < length; i++) {
            const a = before.styles[i]
            const b = after.styles[i]
            if (a.tag !== b.tag || a.id !== b.id || a.className !== b.className) {
              check.unexpectedStyleChanges.push({ index: i, type: 'dom-identity', before: [a.tag, a.id, a.className], after: [b.tag, b.id, b.className] })
              continue
            }
            for (const prop of styleProps) {
              if (a.values[prop] === b.values[prop]) continue
              if (allowedStyleChange(name, width, b, prop, a.values[prop], b.values[prop])) {
                check.intendedChanges++
              } else {
                check.unexpectedStyleChanges.push({ index: i, tag: b.tag, className: b.className, prop, before: a.values[prop], after: b.values[prop] })
              }
            }
            if (Math.abs(a.x - b.x) > 0.11 || Math.abs(a.width - b.width) > 0.11) {
              check.horizontalChanges.push({ index: i, tag: b.tag, className: b.className, before: [a.x, a.width], after: [b.x, b.width] })
            }
          }

          if (check.unexpectedStyleChanges.length || check.horizontalChanges.length) {
            report.failures.push({
              name, width, type: 'unexpected-layout-change',
              styles: check.unexpectedStyleChanges.slice(0, 20),
              horizontal: check.horizontalChanges.slice(0, 20),
            })
          }

          if (width < 768 && check.intendedChanges !== 0) {
            report.failures.push({ name, width, type: 'mobile-should-be-original', intendedChanges: check.intendedChanges })
          }
          if (width >= 768 && targets.has(name) && check.intendedChanges === 0) {
            report.failures.push({ name, width, type: 'missing-intended-change' })
          }
          if (!targets.has(name) && check.intendedChanges !== 0) {
            report.failures.push({ name, width, type: 'unexpected-target', intendedChanges: check.intendedChanges })
          }

          const key = `${name}-${width}`
          report.intendedChanges[key] = check.intendedChanges
          report.checks.push(check)
          console.log(JSON.stringify({
            name, width,
            text: check.textEqual,
            links: check.linksEqual,
            dom: check.countsEqual,
            intended: check.intendedChanges,
            unexpected: check.unexpectedStyleChanges.length,
            horizontal: check.horizontalChanges.length,
            overflow: check.overflowTuned,
            errors: Object.values(tuned.errors).reduce((sum, items) => sum + items.length, 0),
            height: `${before.height}→${after.height}`,
          }))

          if (kindScreenshotNeeded(name, width)) {
            await tuned.page.screenshot({
              path: path.join(output, `${name}-${width}.jpg`),
              type: 'jpeg', quality: 84, fullPage: true,
            })
          }
        } finally {
          await original.page.close()
          await tuned.page.close()
        }
      }
    }
  } finally {
    fs.writeFileSync(path.join(__dirname, 'reading-rhythm-report.json'), JSON.stringify(report, null, 2))
    await browser.close()
  }

  console.log(`SUMMARY ${JSON.stringify({ checks: report.checks.length, failures: report.failures.length })}`)
  if (report.failures.length) process.exitCode = 1
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})

function kindScreenshotNeeded(name, width) {
  return targets.has(name) && (width === 390 || width === 1440)
}
