import { PageHead } from '../../components/Bits'
import { useRevealRoot } from '../../hooks/useReveal'

/* ── 研报索引：固定内容报告页的导航落点 ─────────────────────
 * 保持直接索引，不在内容规模尚未要求时引入筛选、分类侧栏与搜索。 */

const REPORTS = [
  {
    href: '#/research/report-1',
    no: 'REPORT #1',
    title: '中国 AI 算力基础设施产业链研究',
    meta: 'INDUSTRY · 2026.08 · RESEARCH',
    review: 'v1.1.4',
  },
  {
    href: '#/research/report-2',
    no: 'REPORT #2',
    title: '存储周期：价格上涨失效的周期解剖',
    meta: 'INDUSTRY · 2026.08 · RESEARCH',
    review: 'v1.1.3',
  },
  {
    href: '#/research/report-3',
    no: 'REPORT #3',
    title: '电力约束：从判断到可跟踪结构',
    meta: 'INDUSTRY · 2026.08 · RESEARCH',
    review: 'v1.1.3',
  },
  {
    href: '#/research/report-4',
    no: 'REPORT #4',
    title: '商保支付端：从政策推演到目录落地',
    meta: 'INDUSTRY · 2026.09 · RESEARCH',
    review: 'v0.2',
  },
  {
    href: '#/research/report-5',
    no: 'REPORT #5',
    title: '存储：紧缺与斜率的分离',
    meta: 'INDUSTRY · 2026.09 · RESEARCH',
    review: 'v1.0.2',
  },
  {
    href: '#/research/report-6',
    no: 'REPORT #6',
    title: '算力租赁的单位经济学',
    meta: 'INDUSTRY · 2026.09 · RESEARCH',
    review: 'v1.0.1',
  },
  {
    href: '#/research/report-7',
    no: 'REPORT #7',
    title: 'AI 债务危机：从资本开支到信用定价',
    meta: 'CREDIT · 2026.11 · RESEARCH',
    review: 'v1.0.0',
  },
  {
    href: '#/research/report-8',
    no: 'REPORT #8',
    title: '物理 AI：从硬件量产到泛化闭环',
    meta: 'INDUSTRY · 2026.11 · RESEARCH',
    review: 'v1.0.0',
  },
]

export default function Research() {
  const rootRef = useRevealRoot<HTMLDivElement>()
  return (
    <div ref={rootRef} className="max-w-[1400px] mx-auto px-5 md:px-10 pb-24">
      <PageHead
        no="01"
        zh="研报"
        en="RESEARCH"
        intro="完整研究作品——对一个行业、一条链条、一个约束，研究出了什么。每份都写着：什么会让我改变。"
      />
      <div>
        {REPORTS.map((r) => (
          <a
            key={r.no}
            href={r.href}
            className="ink-row group grid grid-cols-12 items-baseline gap-3 md:gap-6 py-8 md:py-10 hairline-b first:border-t first:border-[rgb(var(--line))] px-2 md:px-4 -mx-2 md:-mx-4"
            data-reveal
          >
            <span className="col-span-12 md:col-span-2 font-mono-num tnum text-sm ink-3">{r.no}</span>
            <span className="ink-title col-span-12 md:col-span-6 font-serif-sc font-bold text-xl md:text-2xl tracking-tight leading-snug">
              {r.title}
            </span>
            <span className="col-span-8 md:col-span-2 font-mono-num text-xs ink-3 tracking-widest">{r.meta}</span>
            <span className="col-span-4 md:col-span-2 font-mono-num text-xs ink-3 tracking-widest md:text-right">
              {r.review}
            </span>
          </a>
        ))}
      </div>
    </div>
  )
}
