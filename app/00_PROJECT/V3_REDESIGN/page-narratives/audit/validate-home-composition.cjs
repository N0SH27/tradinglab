const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'home-composition')
fs.mkdirSync(output, { recursive: true })
const baseline = JSON.parse(fs.readFileSync(path.join(output, 'baseline.json'), 'utf8'))
const widths = [390, 768, 1024, 1440]
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

async function settle(page, home = true) {
  await page.locator('#page-root h1').first().waitFor()
  if (home) await page.locator('.home-hero').waitFor()
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  await page.waitForTimeout(180)
}

async function snapshot(page) {
  return page.evaluate(() => {
    const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
    const root = document.querySelector('#page-root')
    const hero = root.querySelector('.home-hero')
    const summary = root.querySelector('.home-hero-summary')
    const manifesto = root.querySelector('.home-hero-manifesto')
    const grid = root.querySelector('.home-research-grid')
    const cards = [...root.querySelectorAll('.home-research-card')]
    const rect = (node) => {
      const r = node.getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height, right: r.right, bottom: r.bottom }
    }
    return {
      text: normalize(root.textContent),
      links: [...root.querySelectorAll('a')].map((a) => [a.getAttribute('href'), normalize(a.textContent)]),
      images: [...root.querySelectorAll('img')].map((img) => [img.getAttribute('src'), img.getAttribute('alt') || '']),
      headings: [...root.querySelectorAll('h1,h2,h3,h4')].map((h) => [h.tagName, normalize(h.textContent)]),
      elements: root.querySelectorAll('*').length,
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
      pageRoute: document.documentElement.dataset.pageRoute,
      readingRoute: document.documentElement.dataset.readingRoute,
      titleBreaks: hero.querySelectorAll('h1 br').length,
      hero: rect(hero),
      heroMinHeight: getComputedStyle(hero).minHeight,
      copyDisplay: getComputedStyle(hero.querySelector('.home-hero-copy')).display,
      summary: rect(summary),
      manifesto: rect(manifesto),
      summaryAlign: getComputedStyle(summary).textAlign,
      reducedTitle: {
        animation: getComputedStyle(hero.querySelector('h1')).animationName,
        clip: getComputedStyle(hero.querySelector('h1')).clipPath,
      },
      plumTransform: getComputedStyle(root.querySelector('.home-plum')).transform,
      plumHeight: Number.parseFloat(getComputedStyle(root.querySelector('.home-plum img')).height),
      plumRight: getComputedStyle(root.querySelector('.home-plum')).right,
      plumBottom: getComputedStyle(root.querySelector('.home-plum')).bottom,
      gridColumns: getComputedStyle(grid).gridTemplateColumns.split(' ').length,
      cards: cards.map((card) => {
        const front = card.querySelector(':scope > button')
        const back = card.querySelector(':scope > div > div.relative.h-full')
        return {
          ...rect(card),
          frontOverflow: front.scrollHeight - front.clientHeight,
          backOverflow: back.scrollHeight - back.clientHeight,
        }
      }),
    }
  })
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const report = { checks: [], failures: [], interactions: [] }
  const check = (condition, name, width = null, details = {}) => {
    report.checks.push({ name, width, passed: Boolean(condition) })
    if (!condition) report.failures.push({ name, width, ...details })
  }
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
      reducedMotion: 'reduce',
      colorScheme: 'light',
    })
    for (const width of widths) {
      const page = await context.newPage()
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
      page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })
      try {
        await page.setViewportSize({ width, height: 1000 })
        await page.goto('http://localhost:7100/#/', { waitUntil: 'domcontentloaded', timeout: 45000 })
        await settle(page)
        const current = await snapshot(page)
        check(current.overflow <= 1, 'no-horizontal-overflow', width, { overflow: current.overflow })
        check(current.pageRoute === 'home' && current.readingRoute === 'original', 'home-route-is-isolated', width, { pageRoute: current.pageRoute, readingRoute: current.readingRoute })
        check(current.titleBreaks === 1, 'title-line-break-preserved', width)
        check(current.cards.length === 6, 'six-research-cards-preserved', width, { count: current.cards.length })
        check(current.reducedTitle.animation === 'none' && current.reducedTitle.clip === 'none', 'original-title-has-no-experimental-mask', width, current.reducedTitle)
        check(current.plumTransform === 'none', 'reduced-motion-plum-is-static', width, { transform: current.plumTransform })
        check(current.copyDisplay === 'block' && current.summaryAlign === 'center' && current.heroMinHeight === '800px', 'original-hero-layout-restored', width, { display: current.copyDisplay, align: current.summaryAlign, minHeight: current.heroMinHeight })
        const originalPlumHeight = width >= 768 ? 150 : 104
        check(current.plumHeight > originalPlumHeight && current.plumHeight <= originalPlumHeight * 1.13, 'plum-only-slightly-enlarged', width, { before: originalPlumHeight, after: current.plumHeight })
        check(current.plumRight === (width >= 768 ? '32px' : '16px') && current.plumBottom === (width >= 768 ? '40px' : '32px'), 'original-plum-position-restored', width, { right: current.plumRight, bottom: current.plumBottom })
        check(current.cards.every((card) => card.frontOverflow <= 1 && card.backOverflow <= 1), 'card-faces-do-not-overflow', width, { cards: current.cards.map((card, index) => ({ index: index + 1, frontOverflow: card.frontOverflow, backOverflow: card.backOverflow })) })
        check(errors.length === 0, 'no-browser-errors', width, { errors })

        if (baseline.pages[width]) {
          const before = baseline.pages[width]
          check(clean(before.text) === current.text, 'original-text-preserved', width)
          check(JSON.stringify(before.links) === JSON.stringify(current.links), 'original-links-preserved', width)
          check(JSON.stringify(before.images) === JSON.stringify(current.images), 'original-images-and-plum-src-preserved', width)
          check(JSON.stringify(before.headings) === JSON.stringify(current.headings), 'original-headings-preserved', width)
          check(before.elements === current.elements, 'no-extra-dom-added', width, { before: before.elements, after: current.elements })
        }

        if (width >= 1200) {
          const [one, two, three, four, five, six] = current.cards
          check(Math.abs(one.width - (two.width * 2 + 24)) <= 2 && Math.abs(two.width - three.width) <= 1, 'wide-narrow-narrow-first-row', width, { widths: current.cards.map((card) => card.width) })
          check(Math.abs(six.width - (five.width * 2 + 24)) <= 2 && Math.abs(four.width - five.width) <= 1, 'narrow-narrow-wide-second-row', width, { widths: current.cards.map((card) => card.width) })
        } else if (width >= 768) {
          check(current.gridColumns === 2 && Math.abs(current.cards[0].width - current.cards[1].width) <= 1, 'tablet-two-column-grid', width, { columns: current.gridColumns })
        } else {
          check(current.gridColumns === 1 && current.cards.every((card) => Math.abs(card.x - current.cards[0].x) <= 1 && Math.abs(card.width - current.cards[0].width) <= 1), 'mobile-single-column-grid', width, { columns: current.gridColumns })
        }

        if (width === 390 || width === 1440) {
          await page.evaluate(() => window.scrollTo(0, 0))
          await page.waitForTimeout(80)
          await page.screenshot({ path: path.join(output, `home-${width}-top.jpg`), type: 'jpeg', quality: 90 })
          const research = page.locator('.home-research')
          await research.scrollIntoViewIfNeeded()
          await page.waitForTimeout(100)
          await research.screenshot({ path: path.join(output, `home-${width}-research.jpg`), type: 'jpeg', quality: 90 })
        }
      } catch (error) {
        check(false, 'page-exception', width, { message: error.message })
      } finally {
        await page.close()
      }
    }
    await context.close()

    const interactionContext = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' })
    const page = await interactionContext.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    try {
      await page.goto('http://localhost:7100/#/', { waitUntil: 'domcontentloaded' })
      await settle(page)
      await page.waitForTimeout(1400)
      const front = page.getByRole('button', { name: '存储：翻面，查看隐藏变量' })
      await front.scrollIntoViewIfNeeded()
      await front.click()
      const back = page.getByRole('button', { name: '存储：翻回表面' })
      const explore = page.getByRole('link', { name: 'EXPLORE →' }).first()
      check(await back.isVisible() && await explore.isVisible(), 'first-card-flips-to-back', null, {})
      report.interactions.push('flip-open')
      check(await explore.getAttribute('href') === '#/research/report-2', 'explore-target-preserved')
      await back.click({ position: { x: 12, y: 12 } })
      check(await front.isVisible() && !(await back.isVisible()), 'first-card-flips-back')
      report.interactions.push('flip-close')
      await front.click()
      await explore.click()
      await page.waitForURL(/#\/research\/report-2$/)
      await settle(page, false)
      check((await page.locator('#page-root h1').first().textContent()).includes('存储周期'), 'explore-link-navigates')
      report.interactions.push('explore-navigation')

      await page.goto('http://localhost:7100/#/', { waitUntil: 'domcontentloaded' })
      await settle(page)
      await page.waitForTimeout(400)
      const plum = page.locator('.home-plum')
      await plum.waitFor()
      await page.evaluate(() => { window.__homePlumAuditNode = document.querySelector('.home-plum') })
      const firstBreath = await plum.evaluate((node) => getComputedStyle(node).transform)
      await page.waitForTimeout(300)
      const secondBreath = await plum.evaluate((node) => getComputedStyle(node).transform)
      check(firstBreath !== 'none' && secondBreath !== 'none' && firstBreath !== secondBreath, 'plum-breathes-without-pointer', null, { firstBreath, secondBreath })
      report.interactions.push('plum-breath')
      const scene = await page.locator('.home-hero').boundingBox()
      await page.mouse.move(scene.x + scene.width * 0.1, scene.y + scene.height * 0.2)
      await page.waitForTimeout(100)
      await page.mouse.move(scene.x + scene.width * 0.9, scene.y + scene.height * 0.8)
      await page.waitForTimeout(150)
      const horizontal = await plum.evaluate((node) => new DOMMatrix(getComputedStyle(node).transform).m41)
      check(Math.abs(horizontal) < 0.01, 'plum-does-not-follow-pointer', null, { horizontal })
      report.interactions.push('plum-no-pointer')
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.waitForTimeout(150)
      const stopped = await plum.evaluate((node) => getComputedStyle(node).transform)
      check(stopped === 'none', 'live-reduced-motion-change-stops-plum', null, { transform: stopped })
      report.interactions.push('reduced-motion-live')
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.waitForTimeout(150)
      await page.evaluate(() => { window.location.hash = '#/system' })
      await settle(page, false)
      await page.waitForTimeout(150)
      const cleanup = await page.evaluate(() => ({
        pageRoute: document.documentElement.dataset.pageRoute,
        readingRoute: document.documentElement.dataset.readingRoute,
        homeClasses: document.querySelectorAll('.home-hero, .home-research-grid, .home-plum').length,
        oldTransform: window.__homePlumAuditNode.style.transform,
        oldWillChange: window.__homePlumAuditNode.style.willChange,
        oldConnected: window.__homePlumAuditNode.isConnected,
      }))
      check(cleanup.pageRoute === 'other' && cleanup.readingRoute === 'system' && cleanup.homeClasses === 0, 'leaving-home-removes-all-home-markers', null, cleanup)
      check(!cleanup.oldConnected && cleanup.oldTransform === '' && cleanup.oldWillChange === '', 'leaving-home-resets-and-detaches-plum', null, cleanup)
      report.interactions.push('route-cleanup')
      check(errors.length === 0, 'interaction-browser-errors', null, { errors })
      await page.evaluate(() => { delete window.__homePlumAuditNode })
    } catch (error) {
      check(false, 'interaction-exception', null, { message: error.message })
    } finally {
      await interactionContext.close()
    }
  } finally {
    await browser.close()
  }

  fs.writeFileSync(path.join(__dirname, 'home-composition-report.json'), JSON.stringify(report, null, 2))
  console.log('SUMMARY', JSON.stringify({ checks: report.checks.length, interactions: report.interactions.length, failures: report.failures.length }))
  if (report.failures.length) {
    console.log(JSON.stringify(report.failures, null, 2))
    process.exitCode = 1
  }
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
