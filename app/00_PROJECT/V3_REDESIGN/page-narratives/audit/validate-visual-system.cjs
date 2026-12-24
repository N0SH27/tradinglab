const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'visual-system')
fs.mkdirSync(output, { recursive: true })

const routes = [
  { name: 'home', route: '/', protected: true },
  { name: 'map', route: '/map', protected: true },
  { name: 'research', route: '/research/report-8', steps: ['导读', '核心论证', '证伪边界'], chapters: 13, strokes: 0 },
  { name: 'thesis', route: '/thesis/compute', steps: ['当前判断', '改变判断', '修正留痕'], chapters: 7, strokes: 0 },
  { name: 'system', route: '/system', steps: ['识别状态', '决定行动', '执行复盘'], chapters: 11, strokes: 0 },
  { name: 'journal', route: '/journal', steps: ['最新修正', '季度卷宗', '作者落款'], chapters: 3, strokes: 0 },
  { name: 'wuwei', route: '/wuwei', steps: ['止损', '情绪', '生活'], chapters: 3, strokes: 0 },
]
const widths = [390, 768, 1024, 1440]
const baseURL = 'http://localhost:7100/'
const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

async function settle(page, enhanced) {
  await page.locator('#page-root').waitFor()
  await page.locator('h1').first().waitFor()
  await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {})
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  if (enhanced) await page.locator('[data-visual-addition="coordinate"]').waitFor({ timeout: 8000 })
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
}

async function contentSnapshot(page) {
  return page.evaluate(() => {
    const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
    const root = document.querySelector('#page-root')
    return {
      text: clean(root?.textContent),
      links: [...root.querySelectorAll('a')].map((a) => [a.getAttribute('href'), clean(a.textContent)]),
      headings: [...root.querySelectorAll('h1, h2, h3, h4, h5, h6')].map((h) => [h.tagName, clean(h.textContent)]),
      images: [...root.querySelectorAll('img')].map((img) => [img.getAttribute('src'), img.getAttribute('alt') || '']),
      journalRows: [...root.querySelectorAll('a.ink-row')].map((row) => [...row.children].map((el) => {
        const rect = el.getBoundingClientRect()
        const round = (n) => Math.round(n * 10) / 10
        return [round(rect.x + scrollX), round(rect.y + scrollY), round(rect.width), round(rect.height)]
      })),
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
      viewport: innerWidth,
      width: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
    }
  })
}

async function geometrySnapshot(page) {
  return page.evaluate(() => {
    const round = (n) => Math.round(n * 10) / 10
    return [...document.querySelectorAll('#page-root *')].map((el) => {
      const rect = el.getBoundingClientRect()
      return [el.tagName, round(rect.x + scrollX), round(rect.y + scrollY), round(rect.width), round(rect.height)]
    })
  })
}

async function visualSnapshot(page) {
  return page.evaluate(() => {
    const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
    const strokes = [...document.querySelectorAll('[data-revision-stroke]')].map((svg) => {
      const from = Number(svg.dataset.from)
      const to = Number(svg.dataset.to)
      const expected = to > from ? 'up' : to < from ? 'down' : 'confirm'
      const circles = [...svg.querySelectorAll('circle')]
      const y0 = Number(circles[0]?.getAttribute('cy'))
      const y1 = Number(circles[1]?.getAttribute('cy'))
      const source = clean(svg.closest('a, li')?.textContent)
      const pathData = svg.querySelector('path')?.getAttribute('d') || ''
      const pathMatch = pathData.match(/^M7\s+([\d.]+).*57\s+([\d.]+)$/)
      const pathY0 = Number(pathMatch?.[1])
      const pathY1 = Number(pathMatch?.[2])
      const pathDirection = pathY1 < pathY0 ? 'up' : pathY1 > pathY0 ? 'down' : 'confirm'
      return {
        from,
        to,
        direction: svg.dataset.revisionStroke,
        expected,
        source,
        valid: svg.dataset.revisionStroke === expected
          && ((expected === 'up' && y1 < y0) || (expected === 'down' && y1 > y0) || (expected === 'confirm' && y1 === y0))
          && pathDirection === expected
          && new RegExp(`${from}\\s*→\\s*${to}`).test(source),
      }
    })
    const rail = document.querySelector('[data-visual-addition="chapters"]')
    const coordinate = document.querySelector('[data-visual-addition="coordinate"]')
    return {
      additions: document.querySelectorAll('[data-visual-addition]').length,
      coordinates: [...document.querySelectorAll('.vs-coordinate__step')].map((button) => clean(button.querySelector('span:last-child')?.textContent)),
      chapters: document.querySelectorAll('.vs-chapters__item').length,
      chapterCodes: [...document.querySelectorAll('.vs-chapters__code')].map((node) => clean(node.textContent)),
      progress: clean(document.querySelector('.vs-chapters__progress')?.textContent),
      currentCoordinates: document.querySelectorAll('.vs-coordinate__step.is-current').length,
      railDisplay: rail ? getComputedStyle(rail).display : null,
      strokes,
      strokeDisplays: strokes.length ? [...document.querySelectorAll('[data-revision-stroke]')].map((svg) => getComputedStyle(svg).display) : [],
      coordinateDisplay: coordinate ? getComputedStyle(coordinate).display : null,
    }
  })
}

function watchErrors(page, errors) {
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    reducedMotion: 'reduce',
    colorScheme: 'light',
  })
  const report = { checks: [], interactions: [], failures: [] }
  const fail = (name, type, details = {}) => report.failures.push({ name, type, ...details })
  const interaction = (name, passed, details = {}) => {
    report.interactions.push({ name, passed, ...details })
    if (!passed) fail('interaction', 'failed', { name, ...details })
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

  try {
    for (const item of routes) {
      for (const width of widths) {
        let baselinePage
        let page
        const errors = []
        const check = { name: item.name, width }
        try {
          baselinePage = await context.newPage()
          await baselinePage.setViewportSize({ width, height: 1000 })
          await baselinePage.route('**/visual-system.js*', (route) => route.fulfill({
            status: 200,
            contentType: 'application/javascript',
            body: '/* 原站内容基线：仅拦截本轮增强脚本。 */',
          }))
          await baselinePage.goto(`${baseURL}#${item.route}`, { waitUntil: 'domcontentloaded', timeout: 45000 })
          await settle(baselinePage, false)
          const before = await contentSnapshot(baselinePage)
          const beforeGeometry = item.protected ? await geometrySnapshot(baselinePage) : null
          await baselinePage.close()
          baselinePage = null

          page = await context.newPage()
          await page.setViewportSize({ width, height: 1000 })
          watchErrors(page, errors)
          await page.goto(`${baseURL}#${item.route}`, { waitUntil: 'domcontentloaded', timeout: 45000 })
          await settle(page, !item.protected)
          const visual = await visualSnapshot(page)
          check.additions = visual.additions
          check.coordinates = visual.coordinates
          check.chapters = visual.chapters
          check.strokes = visual.strokes.length
          check.chapterCodes = visual.chapterCodes

          if (item.protected) {
            if (visual.additions !== 0) fail(item.name, 'protected-page-additions', { width, additions: visual.additions })
          } else {
            if (visual.additions !== 2) fail(item.name, 'unexpected-visual-additions', { width, expected: 2, actual: visual.additions })
            if (!same(visual.coordinates, item.steps)) fail(item.name, 'reading-coordinates', { width, expected: item.steps, actual: visual.coordinates })
            if (visual.chapters !== item.chapters) fail(item.name, 'chapter-count', { width, expected: item.chapters, actual: visual.chapters })
            const initialProgress = `01 / ${String(item.chapters).padStart(2, '0')}`
            if (visual.progress !== initialProgress) fail(item.name, 'initial-reading-progress', { width, expected: initialProgress, actual: visual.progress })
            if (visual.currentCoordinates !== 1) fail(item.name, 'initial-coordinate-state', { width, actual: visual.currentCoordinates })
            if (visual.strokes.length !== item.strokes) fail(item.name, 'stroke-count', { width, expected: item.strokes, actual: visual.strokes.length })
            if (visual.strokes.some((stroke) => !stroke.valid)) fail(item.name, 'stroke-data-mismatch', { width, strokes: visual.strokes.filter((stroke) => !stroke.valid) })
            if (visual.coordinateDisplay === 'none') fail(item.name, 'coordinates-hidden', { width })
            if (width < 768) {
              if (visual.railDisplay !== 'none') fail(item.name, 'mobile-rail-visible', { width, display: visual.railDisplay })
              if (visual.strokeDisplays.some((display) => display !== 'none')) fail(item.name, 'mobile-strokes-visible', { width, displays: visual.strokeDisplays })
            }
          }

          if (!item.protected && (width === 390 || width === 1440)) {
            const suffix = width === 390 ? `${item.name}-390-top.jpg` : `${item.name}-top.jpg`
            await page.screenshot({ path: path.join(output, suffix), type: 'jpeg', quality: 86 })

            const beforeScroll = await page.evaluate(() => scrollY)
            const lastCoordinate = page.locator('.vs-coordinate__step').last()
            const coordinateLabel = normalize(await lastCoordinate.textContent())
            const coordinateTarget = await lastCoordinate.getAttribute('data-coordinate-target')
            await lastCoordinate.click()
            await page.waitForTimeout(160)
            const coordinateState = await page.evaluate((targetId) => {
              const target = document.getElementById(targetId)
              const rail = document.querySelector('[data-visual-addition="chapters"]')
              const rect = target?.getBoundingClientRect()
              return {
                scrollY,
                targetTop: rect?.top,
                targetBottom: rect?.bottom,
                viewport: innerHeight,
                current: document.querySelectorAll('.vs-chapters__item.is-current').length,
                currentCoordinates: document.querySelectorAll('.vs-coordinate__step.is-current').length,
                lastCoordinateCurrent: document.querySelector('.vs-coordinate__step:last-child')?.classList.contains('is-current'),
                railVisible: rail?.classList.contains('is-visible'),
                railDisplay: rail ? getComputedStyle(rail).display : null,
              }
            }, coordinateTarget)
            const coordinatePassed = coordinateState.scrollY > beforeScroll
              && coordinateState.targetTop < coordinateState.viewport
              && coordinateState.targetBottom > 0
              && coordinateState.current === 1
              && coordinateState.currentCoordinates === 1
              && coordinateState.lastCoordinateCurrent
              && (width < 768 ? coordinateState.railDisplay === 'none' : coordinateState.railVisible)
            interaction(`${item.name}-${width}-coordinate`, coordinatePassed, { label: coordinateLabel, target: coordinateTarget, ...coordinateState })

            if (width >= 768) {
              const lastChapter = page.locator('.vs-chapters__button').last()
              await lastChapter.click()
              await page.waitForTimeout(160)
              const chapterState = await page.evaluate(() => {
                const rail = document.querySelector('[data-visual-addition="chapters"]')
                const items = [...document.querySelectorAll('.vs-chapters__item')]
                return {
                  total: items.length,
                  read: items.filter((node) => node.classList.contains('is-read')).length,
                  current: items.filter((node) => node.classList.contains('is-current')).length,
                  lastCurrent: items.at(-1)?.classList.contains('is-current'),
                  ariaCurrent: document.querySelectorAll('.vs-chapters__button[aria-current="location"]').length,
                  progress: rail?.querySelector('.vs-chapters__progress')?.textContent,
                  currentCoordinates: document.querySelectorAll('.vs-coordinate__step.is-current').length,
                  railVisible: rail?.classList.contains('is-visible'),
                }
              })
              const chapterPassed = chapterState.lastCurrent
                && chapterState.current === 1
                && chapterState.ariaCurrent === 1
                && chapterState.read === chapterState.total - 1
                && chapterState.progress === `${String(chapterState.total).padStart(2, '0')} / ${String(chapterState.total).padStart(2, '0')}`
                && chapterState.currentCoordinates === 1
                && chapterState.railVisible
              interaction(`${item.name}-${width}-chapters`, chapterPassed, chapterState)

              await page.keyboard.press('Tab')
              await lastChapter.focus()
              const focusState = await lastChapter.evaluate((button) => {
                const name = button.querySelector('.vs-chapters__name')
                const style = getComputedStyle(name)
                return { visibility: style.visibility, opacity: style.opacity, focusVisible: button.matches(':focus-visible') }
              })
              interaction(`${item.name}-${width}-keyboard-label`, focusState.focusVisible && focusState.visibility === 'visible' && focusState.opacity === '1', focusState)

              const motionState = await page.evaluate(() => {
                const rail = document.querySelector('[data-visual-addition="chapters"]')
                const currentDot = document.querySelector('.vs-chapters__item.is-current .vs-chapters__dot')
                const name = document.querySelector('.vs-chapters__item.is-current .vs-chapters__name')
                const coordinate = document.querySelector('.vs-coordinate__step')
                return {
                  railDuration: getComputedStyle(rail).transitionDuration,
                  dotDuration: getComputedStyle(currentDot).transitionDuration,
                  nameDuration: getComputedStyle(name).transitionDuration,
                  coordinateDuration: getComputedStyle(coordinate).transitionDuration,
                  dotTransform: getComputedStyle(currentDot).transform,
                }
              })
              const motionPassed = ['railDuration', 'dotDuration', 'nameDuration', 'coordinateDuration']
                .every((key) => motionState[key].split(',').every((value) => value.trim() === '0s'))
                && motionState.dotTransform === 'none'
              interaction(`${item.name}-${width}-reduced-motion`, motionPassed, motionState)
            }

            const readingSuffix = width === 390 ? `${item.name}-390-reading.jpg` : `${item.name}-reading.jpg`
            await page.screenshot({ path: path.join(output, readingSuffix), type: 'jpeg', quality: 86 })
          }

          await page.evaluate(() => {
            document.querySelectorAll('[data-visual-addition]').forEach((node) => node.remove())
          })
          const after = await contentSnapshot(page)
          check.overflow = after.overflow
          check.errors = errors
          if (before.text !== after.text) fail(item.name, 'content-text-changed', { width })
          if (!same(before.links, after.links)) fail(item.name, 'original-links-changed', { width })
          if (!same(before.headings, after.headings)) fail(item.name, 'headings-changed', { width, before: before.headings.length, after: after.headings.length })
          if (!same(before.images, after.images)) fail(item.name, 'images-changed', { width, before: before.images.length, after: after.images.length })
          if (item.name === 'journal' && !same(before.journalRows, after.journalRows)) {
            fail(item.name, 'journal-row-layout-not-restored', { width, before: before.journalRows, after: after.journalRows })
          }
          if (after.overflow > 1) fail(item.name, 'horizontal-overflow', { width, pageWidth: after.width, viewport: after.viewport })
          if (errors.length) fail(item.name, 'browser-errors', { width, errors })

          if (item.protected) {
            const afterGeometry = await geometrySnapshot(page)
            const geometryChanges = []
            const length = Math.max(beforeGeometry.length, afterGeometry.length)
            for (let index = 0; index < length; index += 1) {
              if (!same(beforeGeometry[index], afterGeometry[index])) geometryChanges.push({ index, before: beforeGeometry[index], after: afterGeometry[index] })
            }
            check.geometryChanges = geometryChanges.length
            if (geometryChanges.length) fail(item.name, 'protected-geometry-changed', { width, changes: geometryChanges.slice(0, 20) })
          }

          console.log(JSON.stringify({ name: item.name, width, additions: visual.additions, chapters: visual.chapters, strokes: visual.strokes.length, overflow: after.overflow, errors: errors.length }))
        } catch (error) {
          fail(item.name, 'validation-exception', { width, error: error.stack || String(error) })
          console.error(`${item.name}-${width}: ${error.stack || error}`)
        } finally {
          check.errors = errors
          report.checks.push(check)
          if (baselinePage) await baselinePage.close()
          if (page) await page.close()
        }
      }
    }

    const journal = await context.newPage()
    await journal.setViewportSize({ width: 1440, height: 1000 })
    const journalErrors = []
    watchErrors(journal, journalErrors)
    try {
      await journal.goto(`${baseURL}#/journal`, { waitUntil: 'domcontentloaded', timeout: 45000 })
      await settle(journal, true)
      await journal.locator('.vs-coordinate__step').nth(1).click()
      await journal.waitForTimeout(160)
      await journal.locator('.rack-slot:not([disabled])').first().click()
      await journal.locator('.dos').waitFor({ state: 'visible' })
      const openState = await journal.evaluate(() => {
        const rail = document.querySelector('[data-visual-addition="chapters"]')
        const style = getComputedStyle(rail)
        return { visibility: style.visibility, opacity: style.opacity, pointerEvents: style.pointerEvents }
      })
      interaction('journal-archive-open-hides-chapters', openState.visibility === 'hidden' && openState.opacity === '0' && openState.pointerEvents === 'none', openState)
      await journal.locator('.dos-close').click()
      await journal.locator('.dos').waitFor({ state: 'detached' })
      await journal.waitForTimeout(80)
      const closedState = await journal.evaluate(() => {
        const rail = document.querySelector('[data-visual-addition="chapters"]')
        const style = getComputedStyle(rail)
        return { visibility: style.visibility, opacity: style.opacity, pointerEvents: style.pointerEvents, visibleClass: rail.classList.contains('is-visible') }
      })
      interaction('journal-archive-close-restores-chapters', closedState.visibleClass && closedState.visibility === 'visible' && closedState.opacity === '1', closedState)
      if (journalErrors.length) fail('journal', 'archive-browser-errors', { errors: journalErrors })
    } catch (error) {
      interaction('journal-archive-overlay', false, { error: error.stack || String(error) })
    } finally {
      await journal.close()
    }
  } finally {
    report.summary = {
      checks: report.checks.length,
      interactions: report.interactions.length,
      passedInteractions: report.interactions.filter((item) => item.passed).length,
      failures: report.failures.length,
    }
    fs.writeFileSync(path.join(__dirname, 'visual-system-report.json'), JSON.stringify(report, null, 2))
    await browser.close()
  }

  console.log(`SUMMARY ${JSON.stringify(report.summary)}`)
  if (report.failures.length) process.exitCode = 1
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})
