import { useEffect, useRef } from 'react'

/* 全站淡墨轨迹 + 三态梅花光标。
 * 常态=梅枝，按下=盛放，等待=太极；保留首屏原有 HeroInk，不重复叠墨。
 * 仅在精细指针且未要求减少动态时启用；素材失败时保留系统光标。 */

type TrailPoint = { x: number; y: number; radius: number; time: number }
type BusyDetail = boolean | { busy?: boolean }

function imageReady(image: HTMLImageElement) {
  if (image.complete && image.naturalWidth > 0) return Promise.resolve()
  return new Promise<void>((resolve, reject) => {
    image.addEventListener('load', () => resolve(), { once: true })
    image.addEventListener('error', () => reject(new Error('cursor asset failed')), { once: true })
  })
}

export function InkCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const followerRef = useRef<HTMLDivElement>(null)
  const branchRef = useRef<HTMLImageElement>(null)
  const bloomRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const follower = followerRef.current
    const branch = branchRef.current
    const bloom = bloomRef.current
    if (!canvas || !follower || !branch || !bloom) return

    const finePointer = window.matchMedia('(pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const context = canvas.getContext('2d')
    const trail: TrailPoint[] = []
    let enabled = false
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
    let disposed = false

    const clearTrail = () => {
      trail.length = 0
      if (context) {
        const dpr = Math.min(1.5, window.devicePixelRatio || 1)
        context.setTransform(dpr, 0, 0, dpr, 0, 0)
        context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      }
    }

    const followerPosition = () => {
      const width = follower.offsetWidth || 46
      const height = follower.offsetHeight || 46
      return {
        x: Math.max(6, Math.min(window.innerWidth - width - 6, targetX - width / 2)),
        y: Math.max(6, Math.min(window.innerHeight - height - 6, targetY - height / 2)),
      }
    }

    const syncFollowerVisibility = () => {
      const customCursor = Boolean(enabled && pointerVisible && assetsReady && !disposed)
      follower.style.opacity = customCursor ? '1' : '0'
      document.documentElement.classList.toggle('global-ink-custom-cursor', customCursor)
    }

    const syncCursorState = () => {
      follower.dataset.globalCursorState = busy ? 'wait' : pressed ? 'bloom' : 'branch'
    }

    const scheduleFrame = () => {
      if (enabled && !disposed && !frame) frame = requestAnimationFrame(drawFrame)
    }

    const fitCanvas = () => {
      if (!context) return
      const dpr = Math.min(1.5, window.devicePixelRatio || 1)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, window.innerWidth, window.innerHeight)
      scheduleFrame()
    }

    const syncBusy = () => {
      if (disposed) return
      const ariaBusy = Boolean(document.querySelector('[aria-busy="true"]'))
      const shouldWait = documentLoading || pendingRequests > 0 || manualBusy || ariaBusy
      window.clearTimeout(busyTimer)
      if (shouldWait) {
        if (busy) return
        /* 极短请求不闪烁太极；真实等待超过 120ms 才切换。 */
        busyTimer = window.setTimeout(() => {
          if (disposed) return
          busy = true
          syncCursorState()
        }, 120)
      } else {
        busy = false
        syncCursorState()
      }
    }

    const beginRequest = () => {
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

    const drawFrame = () => {
      frame = 0
      if (!enabled || disposed || !context) return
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

    const onMouseMove = (event: MouseEvent) => {
      if (!enabled) return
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

    const onPointerDown = (event: PointerEvent) => {
      if (!enabled || event.button !== 0 || (event.pointerType && event.pointerType !== 'mouse')) return
      window.clearTimeout(pressTimer)
      pressed = true
      syncCursorState()
    }

    const releasePress = () => {
      if (!pressed) return
      window.clearTimeout(pressTimer)
      /* 快速点击也能看清盛放，但不拖长装饰动画。 */
      pressTimer = window.setTimeout(() => {
        pressed = false
        syncCursorState()
      }, 240)
    }

    const cancelPress = () => {
      window.clearTimeout(pressTimer)
      pressed = false
      syncCursorState()
    }

    const hidePointer = () => {
      pointerVisible = false
      cancelPress()
      syncFollowerVisibility()
      clearTrail()
      if (frame) cancelAnimationFrame(frame)
      frame = 0
    }

    const onResize = () => fitCanvas()
    const onHashChange = () => {
      clearTrail()
      cancelPress()
    }
    const onVisibilityChange = () => {
      if (document.hidden) hidePointer()
    }
    const onReadyStateChange = () => {
      documentLoading = document.readyState !== 'complete'
      syncBusy()
    }
    const onLoad = () => {
      documentLoading = false
      syncBusy()
    }
    const onBusy = (event: Event) => {
      const detail = (event as CustomEvent<BusyDetail>).detail
      manualBusy = typeof detail === 'object' && detail !== null ? Boolean(detail.busy) : Boolean(detail)
      syncBusy()
    }

    const syncMode = () => {
      enabled = finePointer.matches && !reducedMotion.matches
      canvas.hidden = !enabled
      follower.hidden = !enabled
      if (!enabled) hidePointer()
      else fitCanvas()
    }

    /* fetch / XHR 只用于等待态计数；卸载时恢复原实现，避免 StrictMode 重复包装。 */
    const nativeFetch = window.fetch
    const trackedFetch = typeof nativeFetch === 'function'
      ? (...args: Parameters<typeof window.fetch>) => {
          const done = beginRequest()
          let request: ReturnType<typeof window.fetch>
          try {
            request = nativeFetch.apply(window, args)
          } catch (error) {
            done()
            throw error
          }
          return request.finally(done)
        }
      : null
    if (trackedFetch) window.fetch = trackedFetch as typeof window.fetch

    const nativeSend = window.XMLHttpRequest.prototype.send
    const trackedSend = function (this: XMLHttpRequest, ...args: Parameters<XMLHttpRequest['send']>) {
      const done = beginRequest()
      this.addEventListener('loadend', done, { once: true })
      try {
        return nativeSend.apply(this, args)
      } catch (error) {
        done()
        throw error
      }
    }
    window.XMLHttpRequest.prototype.send = trackedSend

    const observer = new MutationObserver(syncBusy)
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['aria-busy'],
      subtree: true,
    })

    document.addEventListener('mousemove', onMouseMove, { passive: true })
    document.addEventListener('pointerdown', onPointerDown, { passive: true })
    document.addEventListener('pointerup', releasePress, { passive: true })
    document.addEventListener('pointercancel', cancelPress, { passive: true })
    document.documentElement.addEventListener('mouseleave', hidePointer)
    window.addEventListener('blur', hidePointer)
    window.addEventListener('resize', onResize)
    window.addEventListener('hashchange', onHashChange)
    document.addEventListener('visibilitychange', onVisibilityChange)
    document.addEventListener('readystatechange', onReadyStateChange)
    window.addEventListener('load', onLoad)
    window.addEventListener('tradinglab:busy', onBusy)
    finePointer.addEventListener('change', syncMode)
    reducedMotion.addEventListener('change', syncMode)

    Promise.all([imageReady(branch), imageReady(bloom)]).then(() => {
      if (disposed) return
      assetsReady = true
      follower.dataset.assetsReady = 'true'
      syncFollowerVisibility()
      scheduleFrame()
    }).catch(() => {
      if (disposed) return
      assetsReady = false
      follower.dataset.assetsReady = 'error'
      syncFollowerVisibility()
    })

    syncMode()
    syncBusy()

    return () => {
      disposed = true
      document.documentElement.classList.remove('global-ink-custom-cursor')
      window.clearTimeout(pressTimer)
      window.clearTimeout(busyTimer)
      if (frame) cancelAnimationFrame(frame)
      if (trackedFetch && window.fetch === trackedFetch) window.fetch = nativeFetch
      if (window.XMLHttpRequest.prototype.send === trackedSend) window.XMLHttpRequest.prototype.send = nativeSend
      observer.disconnect()
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('pointerup', releasePress)
      document.removeEventListener('pointercancel', cancelPress)
      document.documentElement.removeEventListener('mouseleave', hidePointer)
      window.removeEventListener('blur', hidePointer)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('hashchange', onHashChange)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      document.removeEventListener('readystatechange', onReadyStateChange)
      window.removeEventListener('load', onLoad)
      window.removeEventListener('tradinglab:busy', onBusy)
      finePointer.removeEventListener('change', syncMode)
      reducedMotion.removeEventListener('change', syncMode)
    }
  }, [])

  return (
    <>
      <canvas ref={canvasRef} className="global-ink-trail" data-global-ink-trail="true" aria-hidden="true" hidden />
      <div
        ref={followerRef}
        className="global-plum-follower"
        data-global-plum-follower="true"
        data-global-cursor-state="branch"
        data-assets-ready="false"
        aria-hidden="true"
        hidden
      >
        <img ref={branchRef} className="global-cursor-layer global-cursor-branch" data-global-cursor-branch alt="" draggable="false" src="/ink/plum-sparse.png" />
        <img ref={bloomRef} className="global-cursor-layer global-cursor-bloom" data-global-cursor-bloom alt="" draggable="false" src="/ink/cursor-plum-bloom.png" />
        <svg className="global-cursor-layer global-cursor-wait" data-global-cursor-wait viewBox="0 0 48 48" focusable="false" aria-hidden="true">
          <circle cx="24" cy="24" r="21" fill="#f7f6f1" />
          <path d="M24 3 A21 21 0 0 1 24 45 A10.5 10.5 0 0 1 24 24 A10.5 10.5 0 0 0 24 3 Z" fill="#292929" />
          <circle cx="24" cy="13.5" r="3.2" fill="#f7f6f1" />
          <circle cx="24" cy="34.5" r="3.2" fill="#292929" />
          <circle cx="24" cy="24" r="21" fill="none" stroke="#292929" strokeWidth="1.2" />
        </svg>
      </div>
    </>
  )
}
