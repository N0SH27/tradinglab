import { renderPage } from './content-pages.js'

const root = document.documentElement
root.dataset.contentReady = 'loading'

try {
  const response = await fetch('assets/content-snapshot.json', { cache: 'no-store' })
  if (!response.ok) throw new Error(`内容快照读取失败：HTTP ${response.status}`)
  const data = await response.json()
  renderPage(document.body.dataset.page, data)
  root.dataset.contentReady = 'true'
  document.dispatchEvent(new CustomEvent('content:ready'))
} catch (error) {
  root.dataset.contentReady = 'error'
  const main = document.querySelector('main')
  const message = document.createElement('p')
  message.className = 'shell prototype-note content-error'
  message.setAttribute('role', 'alert')
  message.textContent = `内容未能载入：${error.message}`
  main?.prepend(message)
  console.error(error)
}
