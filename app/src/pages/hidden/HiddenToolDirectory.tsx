import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ToolGroup } from './hiddenTypes'

type Props = {
  groups: ToolGroup[]
  activeGroup: number
  onClose: () => void
}

export default function HiddenToolDirectory({ groups, activeGroup, onClose }: Props) {
  const [query, setQuery] = useState('')
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  const active = groups[activeGroup] ?? groups[0]
  const normalizedQuery = query.trim().toLocaleLowerCase()
  const visibleLinks = useMemo(() => {
    if (!active || !normalizedQuery) return active?.links ?? []
    return active.links.filter(link =>
      `${link.title} ${link.institution} ${link.description}`.toLocaleLowerCase().includes(normalizedQuery)
    )
  }, [active, normalizedQuery])

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const returnFocus = previousFocus?.closest('.folder-root')?.querySelector<HTMLElement>('.folder-stage') ?? previousFocus
    const previousOverflow = document.body.style.overflow
    const previousPaddingRight = document.body.style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`

    const frame = requestAnimationFrame(() => dialogRef.current?.focus({ preventScroll: true }))

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab' || !dialogRef.current) return
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )).filter(element => element.getClientRects().length > 0)
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPaddingRight
      requestAnimationFrame(() => {
        if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true })
      })
    }
  }, [])

  if (!active) return null

  return createPortal(
    <div className="ah-tool-overlay" onClick={event => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <div
        id="ah-tool-directory"
        ref={dialogRef}
        className="ah-tool-dialog ah-tool-directory"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ah-tool-dialog-title"
        aria-describedby="ah-tool-dialog-description"
        tabIndex={-1}
      >
        <header className="ah-tool-dialog-header">
          <div>
            <span>AFTER HOURS / TOOL DIRECTORY</span>
            <h2 id="ah-tool-dialog-title">实用工具</h2>
            <p id="ah-tool-dialog-description">当前分类共 {active.links.length} 个真实网站入口，单击直接访问原始网站。</p>
          </div>
          <div className="ah-tool-dialog-actions">
            <span>{String(active.links.length).padStart(2, '0')} / SOURCE LINKS</span>
            <button type="button" className="ah-tool-close" onClick={onClose} aria-label="关闭工具目录">
              <span>关闭</span><b aria-hidden="true">×</b>
            </button>
          </div>
        </header>

        <div className="ah-tool-dialog-body">
          <section id="ah-tool-results" className="ah-tool-results" aria-labelledby="ah-tool-active-title">
            <div className="ah-tool-directory-heading">
              <div>
                <span>{String(activeGroup + 1).padStart(2, '0')} / CURRENT COLLECTION</span>
                <h3 id="ah-tool-active-title">{active.title}</h3>
              </div>
              <p>{active.description}</p>
            </div>

            <div className="ah-tool-search">
              <label htmlFor="ah-tool-search-input">搜索当前分类</label>
              <div>
                <span aria-hidden="true">⌕</span>
                <input
                  id="ah-tool-search-input"
                  type="search"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  placeholder="搜索标题、机构或说明…"
                  autoComplete="off"
                />
                {query && <button type="button" onClick={() => setQuery('')} aria-label="清空搜索">清空</button>}
              </div>
              <span aria-live="polite">{visibleLinks.length} / {active.links.length} 个结果</span>
            </div>

            <div className="ah-tool-results-scroll">
              {visibleLinks.length > 0 ? (
                <div className="ah-tool-links">
                  {visibleLinks.map(link => {
                    const sourceIndex = active.links.indexOf(link)
                    return (
                      <a href={link.url} target="_blank" rel="noreferrer" key={link.url}>
                        <span className="ah-tool-link-index">{String(sourceIndex + 1).padStart(2, '0')}</span>
                        <span className="ah-tool-link-title"><strong>{link.title}</strong><small>{link.institution}</small></span>
                        <span className="ah-tool-link-description">{link.description}</span>
                        <span className="ah-tool-link-arrow" aria-hidden="true">↗</span>
                      </a>
                    )
                  })}
                </div>
              ) : (
                <div className="ah-tool-search-empty" role="status">
                  <span>00 / NO MATCHES</span>
                  <h3>当前分类没有匹配结果</h3>
                  <p>换一个关键词，或清空搜索查看全部 {active.links.length} 个入口。</p>
                  <button type="button" onClick={() => setQuery('')}>清空搜索，显示全部</button>
                </div>
              )}
              <p className="ah-tool-source-note">选自你提供的数据网站与机构研究清单。链接在新标签页打开；部分完整报告可能需要注册、订阅或客户权限，数据含义与发布时间以原始机构页面为准。</p>
            </div>
          </section>
        </div>
      </div>
    </div>,
    document.body
  )
}
