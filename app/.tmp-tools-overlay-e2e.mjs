import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const BASE = 'http://127.0.0.1:7101'
const DEBUG = 'http://127.0.0.1:9339'
const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const OUT = path.join(ROOT, '.tmp-tools-overlay-audit')
const PROFILE = path.join(ROOT, '.tmp-tools-overlay-chrome')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
fs.rmSync(PROFILE, { recursive: true, force: true })
fs.rmSync(OUT, { recursive: true, force: true })
fs.mkdirSync(OUT, { recursive: true })

let vite
let chrome
let ws
let sequence = 0
const pending = new Map()
const exceptions = []

async function waitHttp(url, timeout = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    try {
      const response = await fetch(url)
      if (response.ok) return response
    } catch { /* 服务尚未启动 */ }
    await sleep(150)
  }
  throw new Error(`Timed out: ${url}`)
}

function send(method, params = {}) {
  const id = ++sequence
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id)
      reject(new Error(`Browser command timed out: ${method}`))
    }, 30000)
    pending.set(id, { resolve, reject, timer })
    ws.send(JSON.stringify({ id, method, params }))
  })
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails))
  return result.result?.value
}

async function waitFor(expression, timeout = 30000) {
  const start = Date.now()
  while (Date.now() - start < timeout) {
    if (await evaluate(expression)) return
    await sleep(120)
  }
  const state = await evaluate(`({ hash: location.hash, text: document.body.innerText.slice(0, 800) })`)
  throw new Error(`Browser assertion timed out: ${expression}\n${JSON.stringify(state)}`)
}

async function realClick(expression) {
  const found = await evaluate(`(() => {
    const element = ${expression};
    if (!element) return false;
    element.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    return true;
  })()`)
  assert.equal(found, true, `找不到点击目标：${expression}`)
  await sleep(300)
  const point = await evaluate(`(() => {
    const rect = ${expression}.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width: rect.width, height: rect.height };
  })()`)
  assert.ok(point.width > 0 && point.height > 0, `目标不可见：${expression}`)
  assert.ok(point.x >= 0 && point.x <= 1440 && point.y >= 0, `目标坐标异常：${JSON.stringify(point)}`)
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 })
}

async function setSearch(value) {
  await evaluate(`(() => {
    const input = document.querySelector('#ah-tool-search-input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new Event('input', { bubbles: true }));
  })()`)
}

async function screenshot(name) {
  await sleep(350)
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false })
  fs.writeFileSync(path.join(OUT, name), Buffer.from(result.data, 'base64'))
}

async function openFolder(index, title, count) {
  const scrollBefore = await evaluate(`(() => {
    document.querySelectorAll('.folder-stage')[${index}].scrollIntoView({ block: 'center', behavior: 'instant' });
    return window.scrollY;
  })()`)
  await sleep(300)
  await realClick(`document.querySelectorAll('.folder-stage')[${index}]`)
  await waitFor(`document.querySelector('.ah-tool-overlay [role="dialog"][aria-modal="true"]') && document.querySelector('#ah-tool-active-title')?.textContent === ${JSON.stringify(title)}`)
  await waitFor(`document.activeElement === document.querySelector('.ah-tool-directory')`)
  assert.equal(await evaluate(`!!document.querySelector('.ah-tool-tabs, .ah-tool-sidebar')`), false)
  assert.equal(await evaluate(`document.querySelectorAll('.ah-tool-links > a').length`), count)
  assert.equal(await evaluate(`document.body.style.overflow`), 'hidden')
  assert.equal(await evaluate(`window.scrollY`), scrollBefore, '打开浮层不应改变原页面滚动位置')
}

async function openFourthFolder() {
  await openFolder(3, '投行与机构研究', 16)
}

async function assertClosedAndFocused(index = 3) {
  await waitFor(`!document.querySelector('.ah-tool-overlay') && document.body.style.overflow !== 'hidden' && document.activeElement === document.querySelectorAll('.folder-stage')[${index}]`)
}

try {
  vite = spawn('npm', ['run', 'dev', '--', '--host', '127.0.0.1', '--port', '7101', '--strictPort'], {
    cwd: ROOT,
    detached: true,
    stdio: 'ignore',
    env: {
      ...process.env,
      HIDDEN_PAGE_PASSWORD: 'correct-horse',
      HIDDEN_PAGE_SECRET: 'tools-overlay-e2e-signing-secret-that-is-long-and-random',
    },
  })
  await waitHttp(BASE)
  chrome = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=9339',
    `--user-data-dir=${PROFILE}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    '--use-angle=swiftshader',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',
    'about:blank',
  ], { detached: true, stdio: 'ignore' })
  await waitHttp(`${DEBUG}/json/version`)
  const targets = await (await fetch(`${DEBUG}/json/list`)).json()
  ws = new WebSocket(targets.find(target => target.type === 'page').webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true })
    ws.addEventListener('error', reject, { once: true })
  })
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data)
    if (message.id) {
      const handler = pending.get(message.id)
      if (!handler) return
      pending.delete(message.id)
      clearTimeout(handler.timer)
      if (message.error) handler.reject(new Error(JSON.stringify(message.error)))
      else handler.resolve(message.result)
    }
    if (message.method === 'Runtime.exceptionThrown') exceptions.push(message.params)
  })

  await send('Runtime.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await send('Page.navigate', { url: BASE })
  await waitFor(`!!document.querySelector('button[aria-label="HSN 符号"]')`)
  const loginStatus = await evaluate(`fetch('/api/hidden-access', {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: 'correct-horse' }),
  }).then(response => response.status)`)
  assert.equal(loginStatus, 200)
  await evaluate(`sessionStorage.setItem('tradinglab:after-hours-entry', 'granted'); true`)
  await send('Page.navigate', { url: `${BASE}/#/after-hours/collection/tools` })
  await waitFor(`document.querySelectorAll('.folder-stage').length === 4`)

  console.log('CHECK desktop real folder click and single-category content')
  const groupCounts = [7, 7, 7, 16]
  const groupTitles = ['宏观与流动性', '房地产与利率', '能源与商品', '投行与机构研究']
  for (let group = 0; group < groupCounts.length; group += 1) {
    await openFolder(group, groupTitles[group], groupCounts[group])
    if (group < groupCounts.length - 1) {
      await realClick(`document.querySelector('.ah-tool-close')`)
      await assertClosedAndFocused(group)
    }
  }
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('.ah-tool-overlay')).backdropFilter.includes('blur')`), true)
  assert.equal(await evaluate(`document.querySelector('.ah-tool-dialog-header').textContent.includes('16 个真实网站入口')`), true)
  await screenshot('desktop.png')

  console.log('CHECK search and empty state')
  await setSearch('富国')
  await waitFor(`document.querySelectorAll('.ah-tool-links > a').length === 1 && document.querySelector('.ah-tool-links').textContent.includes('富国银行投资研究')`)
  await setSearch('绝不存在的工具')
  await waitFor(`document.querySelectorAll('.ah-tool-links > a').length === 0 && !!document.querySelector('.ah-tool-search-empty')`)
  await realClick(`document.querySelector('.ah-tool-search-empty button')`)
  await waitFor(`document.querySelectorAll('.ah-tool-links > a').length === 16 && document.querySelector('#ah-tool-search-input').value === ''`)

  console.log('CHECK external link in a new tab')
  const existingTargetIds = new Set((await (await fetch(`${DEBUG}/json/list`)).json()).map(target => target.id))
  await realClick(`document.querySelector('.ah-tool-links > a')`)
  let externalTarget
  const externalDeadline = Date.now() + 20000
  while (Date.now() < externalDeadline && !externalTarget) {
    const currentTargets = await (await fetch(`${DEBUG}/json/list`)).json()
    externalTarget = currentTargets.find(target => target.type === 'page' && !existingTargetIds.has(target.id) && target.url.startsWith('https://www.goldmansachs.com/insights/reports'))
    if (!externalTarget) await sleep(200)
  }
  assert.ok(externalTarget, '高盛入口未在新标签页打开')
  await fetch(`${DEBUG}/json/close/${externalTarget.id}`)

  console.log('CHECK Escape, backdrop, close button and focus return')
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`)
  await assertClosedAndFocused()
  await openFourthFolder()
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 5, y: 5, button: 'left', clickCount: 1 })
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 5, y: 5, button: 'left', clickCount: 1 })
  await assertClosedAndFocused()
  await openFourthFolder()
  await realClick(`document.querySelector('.ah-tool-close')`)
  await assertClosedAndFocused()

  console.log('CHECK mobile fullscreen and real folder click')
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await send('Page.navigate', { url: `${BASE}/#/after-hours/collection/tools` })
  await waitFor(`document.querySelectorAll('.folder-stage').length === 4`)
  await openFourthFolder()
  assert.equal(await evaluate(`getComputedStyle(document.querySelector('#ah-tool-search-input')).fontSize`), '16px')
  await sleep(350)
  assert.equal(await evaluate(`(() => { const rect = document.querySelector('.ah-tool-directory').getBoundingClientRect(); return Math.abs(rect.width - 390) <= 1 && Math.abs(rect.height - window.innerHeight) <= 1 })()`), true)
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`), true)
  await setSearch('富国')
  await waitFor(`document.querySelectorAll('.ah-tool-links > a').length === 1`)
  await realClick(`document.querySelector('.ah-tool-search > div > button')`)
  await waitFor(`document.querySelectorAll('.ah-tool-links > a').length === 16 && document.querySelector('#ah-tool-search-input').value === ''`)
  await screenshot('mobile.png')
  await realClick(`document.querySelector('.ah-tool-close')`)
  await assertClosedAndFocused()
  assert.equal(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth`), true)
  assert.deepEqual(exceptions, [])
  console.log('PASS desktop + mobile immersive tool directory')
  console.log(`Screenshots: ${OUT}`)
} finally {
  if (ws) ws.close()
  for (const child of [chrome, vite]) {
    if (child?.pid) {
      try { process.kill(-child.pid, 'SIGTERM') } catch { /* 已退出 */ }
    }
  }
  await sleep(300)
  fs.rmSync(PROFILE, { recursive: true, force: true })
}
