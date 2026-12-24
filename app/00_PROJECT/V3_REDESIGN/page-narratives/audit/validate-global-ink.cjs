const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'global-ink')
fs.mkdirSync(output, { recursive: true })

async function settle(page, selector = '#page-root h1') {
  await page.locator(selector).first().waitFor()
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  await page.locator('[data-global-plum-follower][data-assets-ready="true"]').waitFor()
  await page.waitForTimeout(220)
}

async function canvasHasInk(page) {
  return page.locator('[data-global-ink-trail]').evaluate((canvas) => {
    const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
    for (let index = 3; index < data.length; index += 4) if (data[index] > 0) return true
    return false
  })
}

async function drawTrail(page, points) {
  for (const [x, y] of points) {
    await page.mouse.move(x, y)
    await page.waitForTimeout(55)
  }
}

async function cursorSnapshot(page) {
  return page.evaluate(() => {
    const follower = document.querySelector('[data-global-plum-follower]')
    const branch = document.querySelector('[data-global-cursor-branch]')
    const bloom = document.querySelector('[data-global-cursor-bloom]')
    const wait = document.querySelector('[data-global-cursor-wait]')
    return {
      state: follower.dataset.globalCursorState,
      assetsReady: follower.dataset.assetsReady,
      branchSource: branch.getAttribute('src'),
      branchLoaded: branch.complete && branch.naturalWidth > 0,
      bloomLoaded: bloom.complete && bloom.naturalWidth > 0,
      branchOpacity: Number.parseFloat(getComputedStyle(branch).opacity),
      bloomOpacity: Number.parseFloat(getComputedStyle(bloom).opacity),
      waitOpacity: Number.parseFloat(getComputedStyle(wait).opacity),
      waitAnimation: getComputedStyle(wait).animationName,
      bodyCursor: getComputedStyle(document.body).cursor,
      customCursor: document.documentElement.classList.contains('global-ink-custom-cursor'),
    }
  })
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const report = { checks: [], interactions: [], failures: [] }
  const check = (condition, name, details = {}) => {
    report.checks.push({ name, passed: Boolean(condition) })
    if (!condition) report.failures.push({ name, ...details })
  }
  const interact = (name) => report.interactions.push(name)
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, colorScheme: 'light' })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    page.on('response', (response) => { if (response.status() === 404) errors.push(`404 ${response.url()}`) })

    await page.goto('http://localhost:7100/#/', { waitUntil: 'domcontentloaded' })
    await settle(page, '.home-hero')
    await page.mouse.move(520, 250)
    await page.waitForTimeout(500)
    const initial = await page.evaluate(() => {
      const canvas = document.querySelector('[data-global-ink-trail]')
      const follower = document.querySelector('[data-global-plum-follower]')
      return {
        canvases: document.querySelectorAll('[data-global-ink-trail]').length,
        followers: document.querySelectorAll('[data-global-plum-follower]').length,
        branches: document.querySelectorAll('[data-global-cursor-branch]').length,
        blooms: document.querySelectorAll('[data-global-cursor-bloom]').length,
        waits: document.querySelectorAll('[data-global-cursor-wait]').length,
        canvasPointer: getComputedStyle(canvas).pointerEvents,
        followerPointer: getComputedStyle(follower).pointerEvents,
        canvasPosition: getComputedStyle(canvas).position,
        followerPosition: getComputedStyle(follower).position,
        followerHeight: follower.getBoundingClientRect().height,
        followerOpacity: Number.parseFloat(getComputedStyle(follower).opacity),
      }
    })
    check(initial.canvases === 1 && initial.followers === 1, 'single-global-layer-created', initial)
    check(initial.branches === 1 && initial.blooms === 1 && initial.waits === 1, 'three-cursor-states-created', initial)
    check(initial.canvasPointer === 'none' && initial.followerPointer === 'none', 'layers-never-intercept-pointer', initial)
    check(initial.canvasPosition === 'fixed' && initial.followerPosition === 'fixed', 'layers-are-viewport-fixed', initial)
    check(initial.followerHeight === 46 && initial.followerOpacity === 1, 'small-plum-cursor-visible', initial)
    const branchState = await cursorSnapshot(page)
    check(branchState.state === 'branch' && branchState.branchOpacity > 0.8 && branchState.bloomOpacity === 0 && branchState.waitOpacity === 0, 'branch-is-default-state', branchState)
    check(branchState.branchSource === '/ink/plum-sparse.png' && branchState.branchLoaded && branchState.bloomLoaded, 'existing-plum-assets-loaded', branchState)
    check(branchState.bodyCursor === 'none' && branchState.customCursor, 'native-cursor-replaced-only-when-ready', branchState)

    await drawTrail(page, [[520, 250], [570, 280], [620, 310], [670, 340]])
    check(!(await canvasHasInk(page)), 'home-original-hero-has-no-double-global-trail')
    await page.screenshot({ path: path.join(output, 'home-branch-cursor.jpg'), type: 'jpeg', quality: 94 })
    interact('home-branch-cursor')

    await page.mouse.down()
    await page.waitForTimeout(280)
    const bloomState = await cursorSnapshot(page)
    check(bloomState.state === 'bloom' && bloomState.bloomOpacity > 0.9 && bloomState.branchOpacity < 0.1, 'pointer-down-shows-bloom', bloomState)
    await page.screenshot({ path: path.join(output, 'home-bloom-cursor.jpg'), type: 'jpeg', quality: 94 })
    await page.mouse.up()
    await page.waitForTimeout(340)
    check((await cursorSnapshot(page)).state === 'branch', 'pointer-up-restores-branch')
    interact('press-bloom-release')

    const research = page.locator('.home-research')
    await research.scrollIntoViewIfNeeded()
    await drawTrail(page, [[420, 320], [480, 350], [540, 380], [600, 410], [660, 440]])
    check(await canvasHasInk(page), 'global-trail-draws-outside-original-hero')
    interact('global-trail-outside-hero')
    const front = page.getByRole('button', { name: '存储：翻面，查看隐藏变量' })
    await front.click()
    check(await page.getByRole('button', { name: '存储：翻回表面' }).isVisible(), 'card-click-still-works-through-global-layers')
    await page.getByRole('button', { name: '存储：翻回表面' }).click({ position: { x: 12, y: 12 } })
    check(await front.isVisible(), 'card-flip-back-still-works')
    interact('card-open-close')

    await page.evaluate(() => window.dispatchEvent(new CustomEvent('tradinglab:busy', { detail: { busy: true } })))
    await page.waitForTimeout(420)
    const waitState = await cursorSnapshot(page)
    check(waitState.state === 'wait' && waitState.waitOpacity > 0.9 && waitState.branchOpacity < 0.1, 'explicit-wait-shows-taiji', waitState)
    check(waitState.waitAnimation === 'global-taiji-turn', 'taiji-rotates-during-wait', waitState)
    check(waitState.bodyCursor === 'none', 'native-cursor-stays-replaced-during-wait', waitState)
    await page.screenshot({ path: path.join(output, 'home-wait-cursor.jpg'), type: 'jpeg', quality: 94 })
    await page.evaluate(() => window.dispatchEvent(new CustomEvent('tradinglab:busy', { detail: { busy: false } })))
    await page.waitForTimeout(360)
    check((await cursorSnapshot(page)).state === 'branch', 'wait-end-restores-branch')
    interact('explicit-wait-cycle')

    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('tradinglab:busy', { detail: { busy: true } }))
      setTimeout(() => window.dispatchEvent(new CustomEvent('tradinglab:busy', { detail: { busy: false } })), 40)
    })
    await page.waitForTimeout(180)
    check((await cursorSnapshot(page)).state === 'branch', 'instant-task-does-not-flash-taiji')

    await page.evaluate(() => document.documentElement.setAttribute('aria-busy', 'true'))
    await page.waitForTimeout(180)
    check((await cursorSnapshot(page)).state === 'wait', 'aria-busy-shows-taiji')
    await page.evaluate(() => document.documentElement.removeAttribute('aria-busy'))
    await page.waitForTimeout(180)
    check((await cursorSnapshot(page)).state === 'branch', 'aria-busy-end-restores-branch')
    interact('aria-busy-cycle')

    await page.route('**/global-ink-audit-slow', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 450))
      await route.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' })
    })
    await page.evaluate(() => {
      window.__auditSlowFetch = fetch('/global-ink-audit-slow').then((response) => response.text())
    })
    await page.waitForTimeout(210)
    check((await cursorSnapshot(page)).state === 'wait', 'real-pending-fetch-shows-taiji')
    const fetchResult = await page.evaluate(() => window.__auditSlowFetch)
    await page.waitForTimeout(220)
    check(fetchResult === 'ok' && (await cursorSnapshot(page)).state === 'branch', 'fetch-completion-restores-branch', { fetchResult })
    await page.unroute('**/global-ink-audit-slow')
    interact('real-fetch-wait-cycle')

    await page.evaluate(() => { window.location.hash = '#/journal' })
    await settle(page)
    await drawTrail(page, [[420, 260], [490, 300], [560, 340], [630, 380], [700, 420], [770, 460]])
    check(await canvasHasInk(page), 'global-trail-works-on-journal')
    await page.evaluate(() => { window.__globalInkAuditCanvas = document.querySelector('[data-global-ink-trail]') })
    await page.screenshot({ path: path.join(output, 'journal-global-ink.jpg'), type: 'jpeg', quality: 92 })
    interact('journal-trail')
    await page.waitForTimeout(2550)
    check(!(await canvasHasInk(page)), 'global-trail-fades-and-stops')

    await drawTrail(page, [[700, 300], [760, 340], [820, 380]])
    await page.evaluate(() => { window.location.hash = '#/system' })
    await settle(page)
    check(!(await canvasHasInk(page)), 'route-change-clears-old-trail')
    const singleton = await page.evaluate(() => ({
      sameCanvas: window.__globalInkAuditCanvas === document.querySelector('[data-global-ink-trail]'),
      canvases: document.querySelectorAll('[data-global-ink-trail]').length,
      followers: document.querySelectorAll('[data-global-plum-follower]').length,
      waits: document.querySelectorAll('[data-global-cursor-wait]').length,
    }))
    check(singleton.sameCanvas && singleton.canvases === 1 && singleton.followers === 1 && singleton.waits === 1, 'route-change-does-not-duplicate-layers', singleton)
    await drawTrail(page, [[500, 250], [570, 300], [640, 350], [710, 400]])
    check(await canvasHasInk(page), 'global-trail-works-on-system')
    interact('system-trail')

    await page.mouse.move(1438, 500)
    await page.waitForTimeout(650)
    const edge = await page.evaluate(() => {
      const follower = document.querySelector('[data-global-plum-follower]').getBoundingClientRect()
      return {
        left: follower.left,
        right: follower.right,
        overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
        viewport: innerWidth,
      }
    })
    check(edge.left >= 0 && edge.right <= edge.viewport + 1 && edge.overflow <= 1, 'cursor-stays-inside-viewport-at-right-edge', edge)
    interact('viewport-edge')

    await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await page.waitForTimeout(80)
    const blurred = await cursorSnapshot(page)
    check(blurred.bodyCursor !== 'none' && !blurred.customCursor, 'window-blur-restores-native-cursor', blurred)
    await page.mouse.move(800, 600)
    await page.waitForTimeout(120)
    check((await cursorSnapshot(page)).bodyCursor === 'none', 'pointer-return-restores-custom-cursor')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForTimeout(150)
    const reduced = await page.evaluate(() => ({
      canvasDisplay: getComputedStyle(document.querySelector('[data-global-ink-trail]')).display,
      followerDisplay: getComputedStyle(document.querySelector('[data-global-plum-follower]')).display,
      waitAnimation: getComputedStyle(document.querySelector('[data-global-cursor-wait]')).animationName,
      bodyCursor: getComputedStyle(document.body).cursor,
    }))
    check(reduced.canvasDisplay === 'none' && reduced.followerDisplay === 'none', 'reduced-motion-disables-global-effects', reduced)
    check(reduced.bodyCursor !== 'none', 'reduced-motion-still-keeps-native-cursor', reduced)
    check(reduced.waitAnimation === 'none', 'reduced-motion-stops-taiji-animation', reduced)
    check(!(await canvasHasInk(page)), 'reduced-motion-clears-existing-trail')
    await page.mouse.move(800, 600)
    await page.waitForTimeout(100)
    check(!(await canvasHasInk(page)), 'reduced-motion-does-not-restart-on-pointer')
    interact('reduced-motion-live')
    check(errors.length === 0, 'no-browser-or-asset-errors', { errors })
    await context.close()

    const touchContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      colorScheme: 'light',
    })
    const touchPage = await touchContext.newPage()
    await touchPage.goto('http://localhost:7100/#/journal', { waitUntil: 'domcontentloaded' })
    await touchPage.locator('#page-root h1').first().waitFor()
    await touchPage.waitForTimeout(300)
    const touch = await touchPage.evaluate(() => ({
      fine: matchMedia('(pointer: fine)').matches,
      canvases: document.querySelectorAll('[data-global-ink-trail]').length,
      followers: document.querySelectorAll('[data-global-plum-follower]').length,
      bodyCursor: getComputedStyle(document.body).cursor,
      overflow: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - innerWidth,
    }))
    check(!touch.fine && touch.canvases === 0 && touch.followers === 0, 'coarse-pointer-creates-no-global-effects', touch)
    check(touch.bodyCursor !== 'none' && touch.overflow <= 1, 'touch-keeps-native-cursor-and-no-overflow', touch)
    await touchContext.close()
  } catch (error) {
    check(false, 'exception', { message: error.message, stack: error.stack })
  } finally {
    await browser.close()
  }

  fs.writeFileSync(path.join(__dirname, 'global-ink-report.json'), JSON.stringify(report, null, 2))
  console.log('SUMMARY', JSON.stringify({ checks: report.checks.length, interactions: report.interactions.length, failures: report.failures.length }))
  if (report.failures.length) {
    console.log(JSON.stringify(report.failures, null, 2))
    process.exitCode = 1
  }
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
