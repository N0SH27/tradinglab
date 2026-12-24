const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'visual-depth')
fs.mkdirSync(output, { recursive: true })

const routes = [
  { name: 'home', route: '/', protected: true },
  { name: 'map', route: '/map', protected: true },
  { name: 'research-1', route: '/research/report-1', kind: 'research' },
  { name: 'research-8', route: '/research/report-8', kind: 'research' },
  { name: 'thesis', route: '/thesis/compute', kind: 'thesis' },
  { name: 'system', route: '/system', kind: 'system' },
  { name: 'journal', route: '/journal', kind: 'journal' },
  { name: 'wuwei', route: '/wuwei', kind: 'wuwei' },
]
const widths = [390, 768, 1024, 1440]
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

async function settle(page) {
  await page.locator('#page-root').waitFor()
  await page.locator('h1').first().waitFor()
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {})
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function snapshot(page) {
  return page.evaluate(() => {
    const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
    const root = document.querySelector('#page-root')
    const round = (n) => Math.round(n * 10) / 10
    return {
      text: clean(root?.textContent),
      links: [...root.querySelectorAll('a')].map((a) => [a.getAttribute('href'), clean(a.textContent)]),
      headings: [...root.querySelectorAll('h1,h2,h3,h4')].map((h) => [h.tagName, clean(h.textContent)]),
      images: [...root.querySelectorAll('img')].map((img) => [img.getAttribute('src'), img.getAttribute('alt') || '']),
      geometry: [...root.querySelectorAll('*')].map((el) => {
        const r = el.getBoundingClientRect()
        return [el.tagName, round(r.x + scrollX), round(r.y + scrollY), round(r.width), round(r.height)]
      }),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    }
  })
}

async function setDepth(page, enabled) {
  await page.evaluate((value) => {
    const link = document.querySelector('link[href*="visual-depth.css"]')
    if (!link) throw new Error('visual-depth.css missing')
    link.disabled = !value
  }, enabled)
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function probe(page, kind) {
  return page.evaluate((name) => {
    const selectors = {
      research: '.report-page > section > div:last-child > div.grid.gap-px',
      thesis: 'article > header > div.grid.gap-px',
      system: '#page-root > main section > div.grid.gap-px.border',
      wuwei: '#page-root > main section > div.grid.gap-px.border',
    }
    const blackSelectors = {
      system: '#page-root > main section.hairline-t.py-20',
      wuwei: '#page-root > main section.hairline-t.pt-14 .max-w-4xl.space-y-0',
    }
    const variableColor = (variable) => {
      const el = document.createElement('span')
      el.style.color = `rgb(var(${variable}))`
      document.body.appendChild(el)
      const color = getComputedStyle(el).color
      el.remove()
      return color
    }
    const selector = selectors[name]
    if (!selector) return { applicable: false }
    const el = document.querySelector(selector)
    if (!el) return { applicable: true, found: false }
    const style = getComputedStyle(el)
    const result = {
      applicable: true,
      found: true,
      border: style.borderLeftWidth,
      background: style.backgroundColor,
      columnGap: Number.parseFloat(style.columnGap),
      rowGap: Number.parseFloat(style.rowGap),
    }
    if (blackSelectors[name]) {
      const black = document.querySelector(blackSelectors[name])
      const text = black?.querySelector(name === 'system' ? 'p.font-serif-sc.font-black' : ':scope > div:nth-child(3) > p')
      result.black = black && text ? {
        found: true,
        background: name === 'system' ? getComputedStyle(black).backgroundColor : getComputedStyle(black.children[0]).backgroundColor,
        foreground: getComputedStyle(text).color,
        ink: variableColor('--ink'),
        paper: variableColor('--paper'),
        items: name === 'wuwei' ? [...black.children].map((row) => ({
          background: getComputedStyle(row).backgroundColor,
          hasText: Boolean(row.querySelector(':scope > p')?.textContent.trim()),
        })) : [],
        fullBleed: name === 'wuwei' ? black.getBoundingClientRect().width > black.parentElement.getBoundingClientRect().width + 20 : false,
        viewport: innerWidth,
        core: name === 'wuwei' ? [1, 2, 3].map((index) => {
          const row = black.children[index]
          const rect = row.getBoundingClientRect()
          return {
            top: rect.top,
            width: rect.width,
            fontSize: Number.parseFloat(getComputedStyle(row.querySelector(':scope > p')).fontSize),
          }
        }) : [],
      } : { found: false }
    }
    return result
  }, kind)
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    colorScheme: 'light',
  })
  const report = { checks: [], failures: [] }
  const fail = (name, width, type, details = {}) => report.failures.push({ name, width, type, ...details })

  try {
    for (const item of routes) {
      for (const width of widths) {
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', (error) => errors.push(error.message))
        page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
        page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })
        let check = { name: item.name, width, overflow: null, visual: null, errors: 0 }
        try {
          await page.setViewportSize({ width, height: 1000 })
          await page.goto(`http://localhost:7100/#${item.route}`, { waitUntil: 'domcontentloaded', timeout: 45000 })
          await settle(page)
          await setDepth(page, false)
          const before = await snapshot(page)
          await setDepth(page, true)
          const after = await snapshot(page)
          const visual = await probe(page, item.kind)
          check = { name: item.name, width, overflow: after.overflow, visual, errors: errors.length }
          report.checks.push(check)

          if (before.text !== after.text) fail(item.name, width, 'text-changed')
          if (JSON.stringify(before.links) !== JSON.stringify(after.links)) fail(item.name, width, 'links-changed')
          if (JSON.stringify(before.headings) !== JSON.stringify(after.headings)) fail(item.name, width, 'headings-changed')
          if (JSON.stringify(before.images) !== JSON.stringify(after.images)) fail(item.name, width, 'images-changed')
          if (after.overflow > 1) fail(item.name, width, 'horizontal-overflow', { overflow: after.overflow })
          if (errors.length) fail(item.name, width, 'browser-errors', { errors })
          if (item.protected && JSON.stringify(before.geometry) !== JSON.stringify(after.geometry)) {
            fail(item.name, width, 'protected-geometry-changed')
          }
          if (visual.applicable) {
            if (!visual.found) fail(item.name, width, 'target-grid-missing')
            else if (item.kind === 'thesis') {
              if (visual.border !== '0px' || visual.columnGap <= 1 || visual.rowGap <= 1) {
                fail(item.name, width, 'open-grid-not-applied', { visual })
              }
            } else if (visual.border !== '1px' || visual.columnGap !== 1 || visual.rowGap !== 1) {
              fail(item.name, width, 'original-grid-not-restored', { visual })
            }
            if (visual.black) {
              if (!visual.black.found) fail(item.name, width, 'black-rhythm-missing')
              else if (visual.black.background !== visual.black.ink || visual.black.foreground !== visual.black.paper) {
                fail(item.name, width, 'black-rhythm-not-applied', { black: visual.black })
              } else if (item.kind === 'wuwei' && (
                visual.black.items.length !== 6
                || visual.black.items.some((row) => row.background !== visual.black.ink || !row.hasText)
              )) {
                fail(item.name, width, 'six-black-truths-not-applied', { black: visual.black })
              } else if (item.kind === 'wuwei' && !visual.black.fullBleed) {
                fail(item.name, width, 'black-full-bleed-not-applied', { black: visual.black })
              } else if (item.kind === 'wuwei' && (
                visual.black.core[1].fontSize <= visual.black.core[0].fontSize
                || visual.black.core[1].fontSize <= visual.black.core[2].fontSize
                || (visual.black.viewport >= 1200 && (
                  Math.abs(visual.black.core[0].top - visual.black.core[1].top) > 1
                  || Math.abs(visual.black.core[0].top - visual.black.core[2].top) > 1
                  || visual.black.core[1].width <= visual.black.core[0].width
                  || visual.black.core[1].width <= visual.black.core[2].width
                  || visual.black.core[0].width <= 0
                  || visual.black.core[2].width <= 0
                ))
              )) {
                fail(item.name, width, 'core-three-layout-not-applied', { black: visual.black })
              }
            }
          }

          if (!item.protected && (width === 390 || width === 1440 || (item.kind === 'wuwei' && width === 1024))) {
            await page.screenshot({ path: path.join(output, `${item.name}-${width}-top.jpg`), type: 'jpeg', quality: 88 })
            if (width === 1440 && ['research', 'system', 'wuwei'].includes(item.kind)) {
              await page.evaluate(() => document.querySelector('#page-root > main section')?.scrollIntoView({ block: 'start' }))
              await page.waitForTimeout(100)
              await page.screenshot({ path: path.join(output, `${item.name}-${width}-section.jpg`), type: 'jpeg', quality: 88 })
            }
            if (['system', 'wuwei'].includes(item.kind)) {
              const selector = item.kind === 'system'
                ? '#page-root > main section.hairline-t.py-20'
                : '#page-root > main section.hairline-t.pt-14 .max-w-4xl.space-y-0'
              const target = page.locator(selector)
              await target.scrollIntoViewIfNeeded()
              await page.waitForTimeout(100)
              if (item.kind === 'wuwei' && width >= 1200) {
                await target.screenshot({ path: path.join(output, `${item.name}-${width}-ink.jpg`), type: 'jpeg', quality: 88 })
              } else {
                await page.screenshot({ path: path.join(output, `${item.name}-${width}-ink.jpg`), type: 'jpeg', quality: 88 })
              }
            }
          }
        } catch (error) {
          fail(item.name, width, 'exception', { message: error.message })
        } finally {
          await page.close()
        }
        console.log(JSON.stringify(check))
      }
    }
  } finally {
    await browser.close()
  }

  fs.writeFileSync(path.join(__dirname, 'visual-depth-report.json'), JSON.stringify(report, null, 2))
  console.log('SUMMARY', JSON.stringify({ checks: report.checks.length, failures: report.failures.length }))
  if (report.failures.length) {
    console.log(JSON.stringify(report.failures, null, 2))
    process.exitCode = 1
  }
})()
