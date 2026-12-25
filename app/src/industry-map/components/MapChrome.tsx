import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type MapCanvasTopProps = {
  root: string
  note?: string
  direction: string
  infoTitle: string
  infoParagraphs: [string, string]
  infoClosing: string
}

export function MapCanvasTop({ root, note, direction, infoTitle, infoParagraphs, infoClosing }: MapCanvasTopProps) {
  const [infoOpen, setInfoOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!infoOpen) return
    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setInfoOpen(false)
      if (event.key === 'Tab') {
        event.preventDefault()
        closeRef.current?.focus()
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [infoOpen])

  const close = () => {
    setInfoOpen(false)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }

  return (
    <>
      <div className="proto-map-canvas__top">
        <div className="proto-map-canvas__identity">
          <span>{root}</span>
          {note && <small>{note}</small>}
        </div>
        <div className="proto-map-canvas__tools">
          <span>{direction}</span>
          <button
            ref={triggerRef}
            type="button"
            className="proto-info-trigger"
            aria-label="使用说明"
            aria-expanded={infoOpen}
            onClick={() => setInfoOpen((current) => !current)}
          >
            <svg width="21" height="21" viewBox="0 0 21 21" fill="none" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="9.5" stroke="currentColor" strokeWidth="1" />
              <circle cx="10.5" cy="6.6" r="1.15" fill="currentColor" />
              <path d="M10.5 9.3v5.6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
      {infoOpen && createPortal(
        <div className="proto-info-scrim" onClick={close}>
          <div
            className="proto-info-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="地图使用说明"
            onClick={(event) => event.stopPropagation()}
          >
            <button ref={closeRef} type="button" autoFocus className="proto-info-close" aria-label="关闭使用说明" onClick={close}>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
                <path d="M1 1l11 11M12 1L1 12" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </button>
            <span className="proto-kicker">使用说明 · HOW TO READ</span>
            <h2>{infoTitle}</h2>
            <div className="proto-info-dialog__body">
              {infoParagraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              <p className="proto-info-dialog__closing">{infoClosing}</p>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}

function StateLegend() {
  return (
    <span className="proto-legend-states">
      <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="rgb(var(--ink))" /></svg>阳</span>
      <span><svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="rgb(var(--paper))" stroke="rgb(var(--water))" strokeWidth="1.4" /></svg>阴</span>
      <span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="5" fill="rgb(var(--paper))" stroke="rgb(var(--ink))" strokeWidth="1" /><path d="M 1 6 A 5 5 0 0 1 11 6 Z" fill="rgb(var(--ink))" /></svg>转换中</span>
    </span>
  )
}

export function MapLegend({ variant, shared = false }: { variant: 'panorama' | 'candidate' | 'sketch'; shared?: boolean }) {
  const stateNote = variant === 'panorama' ? '总览不评级' : '本图未定标'
  const sizeNote = variant === 'candidate' ? '节点大小 = 研究层级' : variant === 'panorama' ? '入口大小 = 阅读层级' : '图形大小 = 结构层级'
  return (
    <div className="proto-map-legend" aria-label="地图图例">
      <StateLegend />
      <small className="proto-legend-note">{stateNote}</small>
      <span><i className="proto-legend-active" />当前选中</span>
      <span>{sizeNote}</span>
      {shared && <span><i className="proto-legend-shared" />MAP 01 共享身份</span>}
      <span className="proto-legend-valuations">
        <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.2" fill="none" stroke="rgb(var(--cinnabar))" strokeWidth="0.8" /></svg>
        <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.2" fill="none" stroke="rgb(var(--water))" strokeWidth="0.8" /></svg>
        估值描边 · 未评
      </span>
    </div>
  )
}
