const { chromium } = require('playwright')
const fs = require('node:fs')
const path = require('node:path')

const output = path.join(__dirname, 'original-baseline')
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

;(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    for (const [name, route] of routes) {
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ viewport: { width, height: 1000 }, reducedMotion: 'reduce', colorScheme: 'light' })
        const errors = []
        page.on('pageerror', (error) => errors.push(error.message))
        await page.goto(`http://127.0.0.1:7101/#${route}`, { waitUntil: 'networkidle' })
        await page.locator('h1').first().waitFor()
        await page.evaluate(() => document.fonts.ready)
        await page.evaluate(() => window.scrollTo(0, 0))
        const metrics = await page.evaluate(() => ({
          height: document.documentElement.scrollHeight,
          width: document.documentElement.scrollWidth,
          viewport: window.innerWidth,
          title: document.querySelector('h1')?.textContent?.trim() || '',
        }))
        await page.screenshot({ path: path.join(output, `${name}-${width}.jpg`), type: 'jpeg', quality: 82, fullPage: true })
        console.log(JSON.stringify({ name, width, ...metrics, errors }))
        await page.close()
      }
    }
  } finally {
    await browser.close()
  }
})().catch((error) => {
  console.error(error.stack || error)
  process.exitCode = 1
})
