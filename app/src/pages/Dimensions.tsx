import { useEffect, useState } from 'react'
import { FOUR_DIMENSIONS, CONVERGENCE_DIVERGENCE, BREAKOUT_ABSORPTION, COUNTERCLOCKWISE, DIMENSIONS_NOTE } from '../data/content'
import { Label, PageHead, SectionHead, PolarityTag } from '../components/Bits'

/* 反方向的钟：黑色块依 01 → 09 行进，再回到 01 从头循环。
   钟的节拍等长——不加速、不停顿，「持有」与八个位置同拍。 */
const CLOCK_TICK_MS = 2000

export default function Dimensions() {
  /* prefers-reduced-motion：不走针，黑块停在 05「持有」（原静态语义） */
  const [clockPos, setClockPos] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 4 : 0,
  )
  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setClockPos((p) => (p + 1) % 9), CLOCK_TICK_MS)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10">
      <PageHead no="07" zh="四象" en="FOUR DIMENSIONS" intro={DIMENSIONS_NOTE} />

      {/* ── 四象阴阳 ─────────────────────── */}
      <section className="hairline-t pt-14 md:pt-20 pb-20 md:pb-28">
        <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
          {FOUR_DIMENSIONS.map((d) => (
            <div key={d.name} className="bg-paper p-6 md:p-12">
              <div className="flex items-start justify-between mb-8">
                <span className="font-serif-sc font-black text-6xl md:text-8xl leading-none">{d.name}</span>
                <div className="text-right">
                  <PolarityTag polarity={d.polarity} />
                  <Label className="block mt-2">{d.en}</Label>
                </div>
              </div>
              <p className="font-serif-sc font-bold text-lg md:text-xl mb-5">{d.essence}</p>
              <p className="text-sm md:text-base leading-loose ink-2 mb-8">{d.body}</p>
              <ul>
                {d.rules.map((r) => (
                  <li key={r.clue} className="flex gap-3 hairline-b py-5 first:pt-0 last:border-0 last:pb-0">
                    <span className={`mt-2 shrink-0 w-1.5 h-1.5 ${d.polarity === 'yang' ? 'bg-ink' : 'border border-[rgb(var(--water))]'}`} />
                    <div>
                      <p className="text-sm font-medium leading-relaxed mb-3">{r.clue}</p>
                      <p className="text-xs leading-relaxed ink-2 mb-2"><span className="ink font-medium">成立：</span>{r.condition}</p>
                      <p className="text-xs leading-relaxed ink-3"><span className="ink-2 font-medium">反证：</span>{r.counter}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm leading-loose ink-2 max-w-3xl">
          读法：量价记录已经发生的交易，时空提供位置与尺度。四者共同形成观察，不单独生成行动授权；任何经验线索都要写出成立条件与反证。
        </p>
      </section>

      {/* ── 收敛与背离 ────────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="◇" zh={CONVERGENCE_DIVERGENCE.title} en={CONVERGENCE_DIVERGENCE.en} note={CONVERGENCE_DIVERGENCE.note} />
        <div className="grid md:grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
          {CONVERGENCE_DIVERGENCE.items.map((item, i) => (
            <article key={item.name} className="bg-paper p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4 hairline-b pb-4 mb-5">
                <h3 className="font-serif-sc font-bold text-2xl">{item.name}</h3>
                <Label>{String(i + 1).padStart(2, '0')}</Label>
              </div>
              <p className="font-serif-sc font-bold text-lg water mb-4">{item.alias}</p>
              <p className="text-sm leading-loose ink-2 mb-6">{item.reading}</p>
              <p className="pt-4 hairline-t text-xs leading-relaxed ink-3">{item.checks}</p>
            </article>
          ))}
        </div>
      </section>

      {/* ── 突破质量与分歧承接 ─────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="⊹" zh={BREAKOUT_ABSORPTION.title} en={BREAKOUT_ABSORPTION.en} note="形态只是起点，后续反馈才是裁判" />
        <p className="max-w-5xl text-sm md:text-base leading-loose ink-2 mb-10">{BREAKOUT_ABSORPTION.note}</p>
        <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-8">
          {BREAKOUT_ABSORPTION.items.map((item, i) => (
            <article key={item.name} className="bg-paper p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4 hairline-b pb-4 mb-5">
                <h3 className="font-serif-sc font-bold text-xl">{item.name}</h3>
                <Label>{String(i + 1).padStart(2, '0')}</Label>
              </div>
              <p className="text-sm font-medium leading-relaxed water mb-5">{item.clue}</p>
              <p className="text-xs leading-relaxed ink-2 mb-3"><span className="ink font-medium">成立：</span>{item.condition}</p>
              <p className="text-xs leading-relaxed ink-3"><span className="ink-2 font-medium">反证：</span>{item.counter}</p>
            </article>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
          {BREAKOUT_ABSORPTION.crossChecks.map((check, i) => (
            <div key={check} className="bg-paper p-4 md:p-5">
              <span className="font-mono-num tnum text-[10px] ink-3 block mb-3">{String(i + 1).padStart(2, '0')}</span>
              <p className="text-xs leading-relaxed ink-2">{check}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── 反方向的钟 ────────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="◔" zh="反方向的钟" en="REVERSED CLOCK" note="一笔完整交易的九个位置" />
        <div className="grid grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] max-w-3xl">
          {/* 按逆时针布局：左列自下而上，顶行自左而右 */}
          {[4, 3, 2, 5, 0, 1, 6, 7, 8].map((idx) => {
            const isActive = idx === clockPos
            const isWatch = idx === 0
            return (
              <div
                key={idx}
                className={`clock-cell bg-paper aspect-square flex flex-col items-center justify-center gap-3 ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <span className={`relative font-mono-num tnum text-xs transition-colors duration-700 ${
                  isActive ? 'text-[rgb(var(--paper))]' : 'ink-3'
                }`}>
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span className={`relative font-serif-sc font-bold text-lg md:text-2xl transition-colors duration-700 ${
                  isActive ? 'text-[rgb(var(--paper))]' : isWatch ? 'water' : ''
                }`}>
                  {COUNTERCLOCKWISE[idx]}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-8 grid md:grid-cols-2 gap-8 max-w-4xl">
          <p className="text-sm leading-loose ink-2">
            从「观察」出发，逆时针行进：反转确认后买入，持续买入，进入持有；警告出现则卖出，
            持续卖出，直至清仓——然后回到观察。九宫格的中心是「持有」：
            整个交易过程中时间占比最长的状态，恰恰是什么都不做的状态。
          </p>
          <p className="text-sm leading-loose ink-2">
            利弗莫尔说：从来不是思考替我赚大钱，而是我的坐功。在你什么都不做的时候，
            那些觉得每天都必须买进卖出的投机者，正在为你的下一次出手打基础。
          </p>
        </div>
      </section>

      {/* ── 关键量价关系 ──────────────────── */}
      <section className="hairline-t py-16 md:py-24">
        <div className="max-w-4xl space-y-10">
          <div>
            <Label className="block mb-3">关系一</Label>
            <p className="font-serif-sc font-bold text-2xl md:text-4xl leading-snug">历史巨量区，需要重新确认</p>
            <p className="mt-4 text-sm md:text-base leading-loose ink-2 max-w-2xl">
              历史放量留下过多空分歧与筹码记忆，但突破不等于站稳。只有时间沉淀、成交和回踩承接共同确认，
              才能把压力转为支撑作为有效解释；“脚踩巨量”只是观察起点，不是涨幅承诺。
            </p>
          </div>
          <div>
            <Label className="block mb-3">关系二</Label>
            <p className="font-serif-sc font-bold text-2xl md:text-4xl leading-snug">量价配合，由后续反馈裁决</p>
            <p className="mt-4 text-sm md:text-base leading-loose ink-2 max-w-2xl">
              量价齐升、放量滞涨和天量都只是线索，要结合位置、真实流通、广度与价格效率。
              没有“天量之后必有天价”的固定顺序；关键位置定义结构边界，失效条件决定何时退出。
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
