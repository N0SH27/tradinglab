const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'home-composition')
fs.mkdirSync(output, { recursive: true })
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()

async function settle(page) {
  await page.locator('#page-root h1').first().waitFor()
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 8000)),
  ]))
  await page.waitForTimeout(250)
}

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({ reducedMotion: 'reduce', colorScheme: 'light' })
  const baseline = { pages: {} }
  try {
    for (const width of [390, 1440]) {
      const page = await context.newPage()
      await page.setViewportSize({ width, height: 1000 })
      await page.goto('http://localhost:7100/#/', { waitUntil: 'networkidle' })
      await settle(page)
      baseline.pages[width] = await page.evaluate(() => {
        const normalize = (value) => String(value ?? '').replace(/\s+/g, ' ').trim()
        const root = document.querySelector('#page-root')
        return {
          text: normalize(root.textContent),
          links: [...root.querySelectorAll('a')].map((a) => [a.getAttribute('href'), normalize(a.textContent)]),
          images: [...root.querySelectorAll('img')].map((img) => [img.getAttribute('src'), img.getAttribute('alt') || '']),
          headings: [...root.querySelectorAll('h1,h2,h3,h4')].map((h) => [h.tagName, normalize(h.textContent)]),
          elements: root.querySelectorAll('*').length,
          cards: root.querySelectorAll('.paper-card').length,
        }
      })
      await page.screenshot({ path: path.join(output, `baseline-${width}-top.jpg`), type: 'jpeg', quality: 90 })
      const research = page.locator('#page-root section.hairline-t').first()
      await research.scrollIntoViewIfNeeded()
      await page.waitForTimeout(100)
      await research.screenshot({ path: path.join(output, `baseline-${width}-research.jpg`), type: 'jpeg', quality: 90 })
      await page.close()
    }
  } finally {
    await browser.close()
  }
  fs.writeFileSync(path.join(output, 'baseline.json'), JSON.stringify(baseline, null, 2))
  console.log('Home baseline captured at 390px and 1440px.')
})().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
