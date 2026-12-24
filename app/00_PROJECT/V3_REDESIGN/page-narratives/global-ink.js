/* 全站淡墨轨迹 + 三态光标。首页局部润笔保留，不重复叠加。 */
(() => {
  'use strict'

  const finePointer = window.matchMedia('(pointer: fine)')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const trail = []
  let enabled = false
  let canvas = null
  let context = null
  let follower = null
  let branchLayer = null
  let bloomLayer = null
  let assetsReady = false
  let frame = 0
  let lastTrailAt = 0
  let targetX = 0
  let targetY = 0
  let currentX = 0
  let currentY = 0
  let pointerVisible = false
  let pressed = false
  let pressTimer = 0
  let busy = false
  let busyTimer = 0
  let pendingRequests = 0
  let manualBusy = false
  let documentLoading = document.readyState !== 'complete'

  function clearTrail() {
    trail.length = 0
    if (context && canvas) {
      context.setTransform(Math.min(1.5, window.devicePixelRatio || 1), 0, 0, Math.min(1.5, window.devicePixelRatio || 1), 0, 0)
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    }
  }

  function fitCanvas() {
    if (!canvas || !context) return
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    canvas.width = Math.round(window.innerWidth * dpr)
    canvas.height = Math.round(window.innerHeight * dpr)
    context.setTransform(dpr, 0, 0, dpr, 0, 0)
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    scheduleFrame()
  }

  function imageReady(image) {
    if (image.complete && image.naturalWidth > 0) return Promise.resolve()
    return new Promise((resolve, reject) => {
      image.addEventListener('load', resolve, { once: true })
      image.addEventListener('error', reject, { once: true })
    })
  }

  function ensureLayers() {
    if (canvas && follower) return
    canvas = document.createElement('canvas')
    canvas.className = 'global-ink-trail'
    canvas.dataset.globalInkTrail = 'true'
    canvas.setAttribute('aria-hidden', 'true')
    context = canvas.getContext('2d')

    follower = document.createElement('div')
    follower.className = 'global-plum-follower'
    follower.dataset.globalPlumFollower = 'true'
    follower.dataset.globalCursorState = 'branch'
    follower.dataset.assetsReady = 'false'
    follower.setAttribute('aria-hidden', 'true')
    follower.innerHTML = `
      <img class="global-cursor-layer global-cursor-branch" data-global-cursor-branch alt="" draggable="false" src="/ink/plum-sparse.png">
      <img class="global-cursor-layer global-cursor-bloom" data-global-cursor-bloom alt="" draggable="false" src="/00_PROJECT/V3_REDESIGN/page-narratives/assets/cursor-plum-bloom.png">
      <svg class="global-cursor-layer global-cursor-wait" data-global-cursor-wait viewBox="0 0 48 48" focusable="false" aria-hidden="true">
        <circle cx="24" cy="24" r="21" fill="#f7f6f1" />
        <path d="M24 3 A21 21 0 0 1 24 45 A10.5 10.5 0 0 1 24 24 A10.5 10.5 0 0 0 24 3 Z" fill="#292929" />
        <circle cx="24" cy="13.5" r="3.2" fill="#f7f6f1" />
        <circle cx="24" cy="34.5" r="3.2" fill="#292929" />
        <circle cx="24" cy="24" r="21" fill="none" stroke="#292929" stroke-width="1.2" />
      </svg>`
    branchLayer = follower.querySelector('[data-global-cursor-branch]')
    bloomLayer = follower.querySelector('[data-global-cursor-bloom]')

    document.body.append(canvas, follower)
    fitCanvas()
    Promise.all([imageReady(branchLayer), imageReady(bloomLayer)]).then(() => {
      assetsReady = true
      follower.dataset.assetsReady = 'true'
      syncFollowerVisibility()
      scheduleFrame()
    }).catch(() => {
      /* 素材失败时只保留墨迹，绝不隐藏系统光标。 */
      assetsReady = false
      follower.dataset.assetsReady = 'error'
      syncFollowerVisibility()
    })
  }

  function followerPosition() {
    const width = follower?.offsetWidth || 46
    const height = follower?.offsetHeight || 46
    return {
      x: Math.max(6, Math.min(window.innerWidth - width - 6, targetX - width / 2)),
      y: Math.max(6, Math.min(window.innerHeight - height - 6, targetY - height / 2)),
    }
  }

  function syncFollowerVisibility() {
    const customCursor = Boolean(enabled && pointerVisible && assetsReady)
    if (follower) follower.style.opacity = customCursor ? '1' : '0'
    document.documentElement.classList.toggle('global-ink-custom-cursor', customCursor)
  }

  function syncCursorState() {
    if (!follower) return
    follower.dataset.globalCursorState = busy ? 'wait' : pressed ? 'bloom' : 'branch'
  }

  function syncBusy() {
    const ariaBusy = Boolean(document.querySelector('[aria-busy="true"]'))
    const shouldWait = documentLoading || pendingRequests > 0 || manualBusy || ariaBusy
    window.clearTimeout(busyTimer)
    if (shouldWait) {
      if (busy) return
      /* 极短请求不闪烁太极；真实等待超过 120ms 才切换。 */
      busyTimer = window.setTimeout(() => {
        busy = true
        syncCursorState()
      }, 120)
    } else {
      busy = false
      syncCursorState()
    }
  }

  function beginRequest() {
    pendingRequests += 1
    let ended = false
    syncBusy()
    return () => {
      if (ended) return
      ended = true
      pendingRequests = Math.max(0, pendingRequests - 1)
      syncBusy()
    }
  }

  function installNetworkTracking() {
    const nativeFetch = window.fetch
    if (typeof nativeFetch === 'function') {
      window.fetch = function trackedFetch(...args) {
        const done = beginRequest()
        let request
        try {
          request = nativeFetch.apply(this, args)
        } catch (error) {
          done()
          throw error
        }
        return Promise.resolve(request).finally(done)
      }
    }

    const nativeSend = window.XMLHttpRequest?.prototype?.send
    if (nativeSend) {
      window.XMLHttpRequest.prototype.send = function trackedSend(...args) {
        const done = beginRequest()
        this.addEventListener('loadend', done, { once: true })
        try {
          return nativeSend.apply(this, args)
        } catch (error) {
          done()
          throw error
        }
      }
    }
  }

  function drawFrame() {
    frame = 0
    if (!enabled || !context || !follower) return
    const now = performance.now()
    context.clearRect(0, 0, window.innerWidth, window.innerHeight)
    for (let index = trail.length - 1; index >= 0; index -= 1) {
      const point = trail[index]
      const age = (now - point.time) / 2400
      if (age >= 1) {
        trail.splice(index, 1)
        continue
      }
      context.beginPath()
      context.arc(point.x, point.y, point.radius * (1 + age * 0.6), 0, Math.PI * 2)
      context.fillStyle = `rgba(64,64,64,${(1 - age) * 0.09})`
      context.fill()
    }

    const destination = followerPosition()
    const dx = destination.x - currentX
    const dy = destination.y - currentY
    currentX += dx * 0.32
    currentY += dy * 0.32
    follower.style.transform = `translate3d(${currentX.toFixed(2)}px, ${currentY.toFixed(2)}px, 0)`
    const followerMoving = pointerVisible && (Math.abs(dx) > 0.08 || Math.abs(dy) > 0.08)
    if (trail.length || followerMoving) frame = requestAnimationFrame(drawFrame)
  }

  function scheduleFrame() {
    if (enabled && !frame) frame = requestAnimationFrame(drawFrame)
  }

  function onMouseMove(event) {
    if (!enabled || !follower) return
    targetX = event.clientX
    targetY = event.clientY
    if (!pointerVisible) {
      pointerVisible = true
      const destination = followerPosition()
      currentX = destination.x
      currentY = destination.y
    }
    syncFollowerVisibility()

    /* 首屏已有 HeroInk 润笔层；全局层只接管其余页面与区域。 */
    const insideOriginalHero = event.target instanceof Element && Boolean(event.target.closest('.home-hero'))
    const now = performance.now()
    if (!insideOriginalHero && now - lastTrailAt >= 30) {
      lastTrailAt = now
      trail.push({
        x: event.clientX,
        y: event.clientY,
        radius: 2.4 + Math.random() * 2.4,
        time: now,
      })
      if (trail.length > 56) trail.shift()
    }
    scheduleFrame()
  }

  function onPointerDown(event) {
    if (!enabled || event.button !== 0 || (event.pointerType && event.pointerType !== 'mouse')) return
    window.clearTimeout(pressTimer)
    pressed = true
    syncCursorState()
  }

  function releasePress() {
    if (!pressed) return
    window.clearTimeout(pressTimer)
    /* 快速点击也能看清盛放，但不形成拖长的装饰动画。 */
    pressTimer = window.setTimeout(() => {
      pressed = false
      syncCursorState()
    }, 240)
  }

  function cancelPress() {
    window.clearTimeout(pressTimer)
    pressed = false
    syncCursorState()
  }

  function hidePointer() {
    pointerVisible = false
    cancelPress()
    syncFollowerVisibility()
    clearTrail()
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  function syncMode() {
    enabled = finePointer.matches && !reducedMotion.matches
    if (!enabled && !canvas) return
    ensureLayers()
    canvas.hidden = !enabled
    follower.hidden = !enabled
    if (!enabled) hidePointer()
    else fitCanvas()
  }

  installNetworkTracking()
  document.addEventListener('mousemove', onMouseMove, { passive: true })
  document.addEventListener('pointerdown', onPointerDown, { passive: true })
  document.addEventListener('pointerup', releasePress, { passive: true })
  document.addEventListener('pointercancel', cancelPress, { passive: true })
  document.documentElement.addEventListener('mouseleave', hidePointer)
  window.addEventListener('blur', hidePointer)
  window.addEventListener('resize', fitCanvas)
  window.addEventListener('hashchange', () => {
    clearTrail()
    cancelPress()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hidePointer()
  })
  document.addEventListener('readystatechange', () => {
    documentLoading = document.readyState !== 'complete'
    syncBusy()
  })
  window.addEventListener('load', () => {
    documentLoading = false
    syncBusy()
  })
  window.addEventListener('tradinglab:busy', (event) => {
    manualBusy = typeof event.detail === 'object' ? Boolean(event.detail?.busy) : Boolean(event.detail)
    syncBusy()
  })

  new MutationObserver(syncBusy).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['aria-busy'],
    subtree: true,
  })
  finePointer.addEventListener('change', syncMode)
  reducedMotion.addEventListener('change', syncMode)
  syncMode()
  syncBusy()
})()
