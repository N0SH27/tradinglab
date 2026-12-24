/* 首页构图与梅花微动。仅标记既有 DOM；不写回正式源码，不增加页面内容。 */
(() => {
  'use strict'

  let hero = null
  let stopMotion = null
  let retryTimer = 0

  function plumMotion(node, scene) {
    if (!node || !scene) return () => {}
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let visible = true
    let startedAt = 0

    const reset = () => {
      startedAt = 0
      node.style.transform = ''
      node.style.willChange = ''
    }

    const tick = (time) => {
      if (!startedAt) startedAt = time
      const elapsed = time - startedAt
      const breath = Math.sin(elapsed / 1900) * 1.2
      const scale = 1 + Math.sin(elapsed / 2400) * 0.003
      node.style.transform = `translate3d(0, ${breath.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      frame = requestAnimationFrame(tick)
    }

    const sync = () => {
      const shouldBreathe = !reducedMotion.matches && visible && !document.hidden
      if (shouldBreathe) {
        node.style.willChange = 'transform'
        if (!frame) frame = requestAnimationFrame(tick)
      } else {
        if (frame) cancelAnimationFrame(frame)
        frame = 0
        reset()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    }, { threshold: 0.02 })

    reducedMotion.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    observer.observe(scene)
    sync()

    return () => {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      observer.disconnect()
      reducedMotion.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      reset()
    }
  }

  function unmount() {
    if (stopMotion) stopMotion()
    stopMotion = null
    hero = null
  }

  function mount() {
    const isHome = document.documentElement.dataset.pageRoute === 'home'
    const title = [...document.querySelectorAll('#page-root h1')]
      .find((node) => node.textContent?.includes('观察变化'))
    const nextHero = isHome && title ? title.closest('section') : null
    if (!nextHero) {
      unmount()
      return
    }
    if (hero === nextHero && nextHero.parentElement?.querySelector('.home-research-grid')) return
    unmount()
    hero = nextHero

    const copy = hero.querySelector(':scope > div[data-reveal]')
    const manifesto = copy?.querySelector(':scope > div.mt-14')
    const summary = copy?.querySelector(':scope > p')
    const entry = copy?.querySelector(':scope > div:last-child')
    const plum = [...hero.querySelectorAll(':scope > div[aria-hidden="true"]')]
      .find((node) => node.querySelector('img[src^="ink/plum-"]'))
    hero.classList.add('home-hero')
    copy?.classList.add('home-hero-copy')
    title.classList.add('home-hero-title')
    manifesto?.classList.add('home-hero-manifesto')
    summary?.classList.add('home-hero-summary')
    entry?.classList.add('home-hero-entry')
    plum?.classList.add('home-plum')

    const firstCard = hero.parentElement?.querySelector('.paper-card')
    const grid = firstCard?.parentElement
    if (grid) {
      grid.classList.add('home-research-grid')
      grid.closest('section')?.classList.add('home-research')
      ;[...grid.children].forEach((card) => card.classList.add('home-research-card'))
    }
    stopMotion = plumMotion(plum, hero)
  }

  function scheduleMount() {
    window.clearTimeout(retryTimer)
    retryTimer = window.setTimeout(mount, 60)
  }

  const observer = new MutationObserver(scheduleMount)

  function start() {
    const root = document.querySelector('#page-root')
    if (!root) {
      retryTimer = window.setTimeout(start, 60)
      return
    }
    observer.observe(root, { childList: true, subtree: true })
    window.addEventListener('hashchange', scheduleMount)
    mount()
  }

  start()
})()
