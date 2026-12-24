import React, { useEffect, useRef, useState } from 'react'
import { NAV, SITE, ARCHIVE_TREE } from '../data/content'
import { Label } from './Bits'
import { HSNSeal, HSNSymbol } from './Brand'
import { EdgeStroke } from '../ink/brush'
import { ScrollTitleIsland } from './ScrollTitleIsland'

/* 视觉 lockup「trading·lab BY HSN」= Founder Signature（V2-06-00 裁决 A）：
   与 canonical brand（SITE.name = 'TradingLabb'）正式解耦——
   Header wordmark 永远渲染此字面量，不消费 SITE.name，不随 canonical brand 变化。
   字面量保持原 'trading-lab' 形态（配合 lowercase class，像素级不变）。 */
const HEADER_LOCKUP = 'trading-lab'

function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const desktopNavRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!openMenu) return

    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!desktopNavRef.current?.contains(event.target as Node)) setOpenMenu(null)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpenMenu(null)
    }

    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [openMenu])

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-paper hairline-b">
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 h-14 flex items-center justify-between">
        <a
          href="#/"
          className="flex items-center gap-2.5 group"
          onClick={() => {
            setOpen(false)
            setOpenMenu(null)
          }}
        >
          <HSNSymbol size={22} />
          <span className="font-mono-num font-medium tracking-tight text-base lowercase">{HEADER_LOCKUP}</span>
          <span className="label-sm hidden xl:inline">by {SITE.author}</span>
        </a>
        <nav ref={desktopNavRef} className="hidden lg:flex items-stretch gap-5 self-stretch">
          {NAV.map((n) =>
            'children' in n ? (
              <div
                key={n.label}
                className="nav-group relative flex items-center"
                onBlur={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setOpenMenu((current) => current === n.label ? null : current)
                  }
                }}
              >
                <button
                  type="button"
                  aria-haspopup="true"
                  aria-expanded={openMenu === n.label}
                  aria-controls={`nav-panel-${n.label}`}
                  aria-label={`${n.label}栏目`}
                  onClick={() => setOpenMenu((current) => current === n.label ? null : n.label)}
                  className={`ink-hv text-xs leading-none tracking-[0.2em] cursor-pointer ${
                    n.children.some((c) => c.path === path) ? 'ink font-medium' : 'ink-3 hover:ink'
                  }`}
                >
                  {n.label}
                </button>
                <div
                  id={`nav-panel-${n.label}`}
                  className={`nav-panel absolute left-1/2 -translate-x-1/2 top-full ${openMenu === n.label ? 'block' : 'hidden'}`}
                >
                  <div className="mt-2.5 bg-paper border border-[rgb(var(--line))] min-w-36 py-1.5">
                    {n.children.map((c) => (
                      <a
                        key={c.path}
                        href={`#${c.path}`}
                        onClick={() => setOpenMenu(null)}
                        className={`ink-hv flex items-baseline justify-between gap-7 px-4 py-2.5 text-xs tracking-[0.2em] whitespace-nowrap ${
                          path === c.path ? 'ink font-medium' : 'ink-3 hover:ink'
                        }`}
                      >
                        <span>{c.label}</span>
                        <span className="label-sm">{c.en}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <a
                key={n.path}
                href={`#${n.path}`}
                onClick={() => setOpenMenu(null)}
                className={`flex items-center text-xs leading-none tracking-[0.2em] ${
                  path === n.path ? 'ink font-medium' : 'ink-3 hover:ink'
                }`}
              >
                <span className="ink-hv">{n.label}</span>
              </a>
            )
          )}
        </nav>
        <button
          type="button"
          className="lg:hidden min-h-11 px-2 -mr-2 text-xs tracking-[0.2em] ink-2"
          onClick={() => setOpen(!open)}
          aria-label="菜单"
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? '关闭' : '菜单'}
        </button>
      </div>
      {open && (
        <>
          {/* 纸面遮蔽层：抽屉展开时压住下方页面，点击任意处收起 */}
          <div
            className="fixed inset-0 top-14 z-40 lg:hidden bg-[rgb(var(--paper)/0.88)]"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <nav id="mobile-navigation" aria-label="移动导航" className="relative z-50 lg:hidden hairline-t bg-paper max-h-[70vh] overflow-y-auto">
            {NAV.map((n) =>
              'children' in n ? (
                <div key={n.label}>
                  <div
                    className={`flex items-center justify-between px-5 py-3.5 hairline-b text-sm tracking-widest ${
                      n.children.some((c) => c.path === path) ? 'ink font-medium' : 'ink-3'
                    }`}
                  >
                    <span>{n.label}</span>
                    <span className="label-sm">{n.en}</span>
                  </div>
                  {n.children.map((c) => (
                    <a
                      key={c.path}
                      href={`#${c.path}`}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between pl-9 pr-5 py-3.5 hairline-b text-sm tracking-widest ${
                        path === c.path ? 'ink font-medium' : 'ink-3'
                      }`}
                    >
                      <span>{c.label}</span>
                      <span className="label-sm">{c.en}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <a
                  key={n.path}
                  href={`#${n.path}`}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between px-5 py-3.5 hairline-b text-sm tracking-widest ${
                    path === n.path ? 'ink font-medium' : 'ink-3'
                  }`}
                >
                  <span>{n.label}</span>
                  <span className="label-sm">{n.en}</span>
                </a>
              )
            )}
          </nav>
        </>
      )}
    </header>
  )
}

function Footer() {
  return (
    <footer className="hairline-t mt-24 md:mt-32">
      {/* 知识归档树 */}
      <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-16 md:py-20">
        <div className="flex items-baseline gap-x-4 gap-y-2 mb-10 flex-wrap">
          <Label>ARCHIVE · 知识树</Label>
          <span className="text-xs ink-3 shrink-0">内容最终沉淀为一棵树，而非时间流</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-10">
          {ARCHIVE_TREE.map((node) => (
            <div key={node.name}>
              <div className="font-serif-sc font-bold text-sm tracking-widest mb-3 hairline-b pb-2">
                {node.name}
              </div>
              <ul className="space-y-2">
                {node.children.map((c) => (
                  <li key={c} className="text-xs leading-relaxed ink-3">{c}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="hairline-t">
        <div className="max-w-[1400px] mx-auto px-5 md:px-10 py-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <HSNSeal size={30} tone="cinnabar" />
              <span className="font-mono-num font-medium text-xl tracking-[0.08em]">{SITE.author}</span>
              <span className="label-sm">· {SITE.name}</span>
            </div>
            <p className="text-xs leading-relaxed ink-3 max-w-md">{SITE.disclaimer}</p>
          </div>
          <div className="text-left md:text-right">
            <p className="font-serif-sc text-sm tracking-[0.2em] mb-2">{SITE.motto}</p>
            <p className="label-sm">CONTINUOUSLY UPDATED · SINCE 2026</p>
          </div>
        </div>
      </div>
    </footer>
  )
}

/* 行气题眼字（2026-10-27 三裁 · 全站每页一字）：一页一字，皆出道家语系——
   世界=观、周期=复（「万物并作，吾以观复」《道德经》十六章，与日志落款同源）、
   日志=记、论点=证、无为=无、首页=观；本轮补齐：宣言=易、系统=律、
   杂文=文、维度=衡、框架=枢、方法=法、研究=研（含 report/essay 详情页同源）。
   字库：马善正楷书 12 字子集（app/public/fonts/mashanzheng-subset.ttf）。
   六裁：只留一个淡淡的巨字单图层（无点景/朱点/涨墨/撕裂/游丝/飞溅），落 canvas z-[-1]。
   必须渲染在 #page-root 之内：page-root 的 relative+z-[1]+bg-paper 构成层叠上下文，
   画布以 z-[-1] 置于其背景之上、内容之下；挂在外面会被这层纸色整个盖住。 */
function edgeChar(path: string): string | null {
  if (path === '/') return '观'
  if (path === '/map') return '观'
  if (path === '/cycle') return '复'
  if (path === '/journal') return '记'
  if (path === '/thesis' || path.startsWith('/thesis/')) return '证'
  if (path === '/wuwei') return '无'
  if (path === '/manifesto') return '易'
  if (path === '/system') return '律'
  if (path === '/essays' || path.startsWith('/essays/')) return '文'
  if (path === '/dimensions') return '衡'
  if (path === '/framework') return '枢'
  if (path === '/method') return '法'
  if (path === '/research' || path.startsWith('/research/')) return '研'
  return null
}

export default function Layout({ path, children }: { path: string; children: React.ReactNode }) {
  const mainRef = useRef<HTMLElement>(null)
  return (
    <div id="page-root" className="min-h-screen flex flex-col relative z-[1] bg-paper">
      {edgeChar(path) && <EdgeStroke ch={edgeChar(path)!} mobileSoft />}
      <ScrollTitleIsland containerRef={mainRef} path={path} />
      <Header path={path} />
      <main ref={mainRef} className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
