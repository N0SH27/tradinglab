import { useState } from 'react'
import {
  CYCLE_STAGES, CYCLE_INDUSTRIES, CYCLE_NOTE,
  TRADING_CYCLE, EXPECTATION_REALITY, CYCLE_REVIEW,
  CYCLE_RESONANCE, CYCLE_VERIFICATION, STRUCTURAL_WATCH, CYCLE_DYNAMICS,
  THEME_LIFECYCLE, THEME_LEVELS, SENTIMENT_NODES, FACE_WEIGHTS,
} from '../data/content'
import { Label, PageHead, SectionHead, Taiji } from '../components/Bits'

/* 阶段卡：note 为多段「；」分隔的时序记录时，默认只展示最新一段的第一句
   （最新最关键的一句，2026-10-27 Human 裁决），点击卡片展开完整证据链；
   单段短结论原样展示。 */
function StageItem({ name, note }: { name: string; note: string }) {
  const [expanded, setExpanded] = useState(false)
  const segs = (() => {
    const parts: string[] = []
    let start = 0
    for (let i = 0; i <= note.length; i++) {
      if (i === note.length || note[i] === '；') {
        parts.push(note.slice(start, i))
        start = i + 1
      }
    }
    return parts
  })()
  const truncated = segs.length > 1
  const latest = truncated ? segs[segs.length - 1].trim() : note
  const firstSentence = (t: string) => {
    const i = t.indexOf('。')
    return i >= 0 ? t.slice(0, i + 1) : t
  }
  return (
    <div
      className={truncated ? 'cursor-pointer' : ''}
      onClick={() => truncated && setExpanded((v) => !v)}
    >
      <div className="text-sm font-medium mb-1">{name}</div>
      <div className="text-xs leading-relaxed ink-3">{expanded ? note : firstSentence(latest)}</div>
      {truncated && (
        <div className="font-mono-num text-[10px] ink-3 tracking-widest mt-1 opacity-70">
          {expanded ? '收起 ↑' : '完整证据链 ↓'}
        </div>
      )}
    </div>
  )
}

export default function Cycle() {
  return (
    <div className="max-w-[1400px] mx-auto px-5 md:px-10">
      <PageHead no="06" zh="周期" en="CYCLE" intro={CYCLE_NOTE} />

      {/* ── 交易周期：价格 × 情绪 ───────────── */}
      <section className="hairline-t pt-14 md:pt-20 pb-20 md:pb-28">
        <SectionHead no="Ⅰ" zh={TRADING_CYCLE.title} en={TRADING_CYCLE.en} note="位置看价格，逻辑看大众认知" />
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 mb-14 md:mb-20 items-start">
          <p className="lg:col-span-5 font-serif-sc font-black text-3xl md:text-5xl leading-snug tracking-tight">
            {TRADING_CYCLE.core}
          </p>
          <p className="lg:col-span-7 text-base md:text-lg leading-loose ink-2">
            {TRADING_CYCLE.lead}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10 md:mb-14">
          {TRADING_CYCLE.duals.map((d) => (
            <div key={d.name} className="bg-paper p-6 md:p-10">
              <div className="flex items-baseline justify-between gap-4 mb-5">
                <h3 className="font-serif-sc font-bold text-2xl">{d.name}</h3>
                <Label>{d.en}</Label>
              </div>
              <p className="font-serif-sc font-bold text-lg mb-4 water">{d.question}</p>
              <p className="text-sm leading-loose ink-2">{d.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
          {TRADING_CYCLE.stages.map((s, i) => (
            <article key={`${s.alias}-${i}`} className="bg-paper p-5 md:p-6 flex flex-col">
              <div className="hairline-b pb-4 mb-5">
                <span className="font-mono-num tnum text-[10px] ink-3 block mb-2">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-serif-sc font-black text-4xl">{s.name}</h3>
                  <span className="text-xs ink-3">{s.alias}</span>
                </div>
              </div>
              <div className="space-y-5 flex-1">
                <div>
                  <Label className="block mb-2">价格 · 现实</Label>
                  <p className="text-xs leading-relaxed ink-2">{s.price}</p>
                </div>
                <div>
                  <Label className="block mb-2">情绪 · 预期</Label>
                  <p className="text-xs leading-relaxed ink-2">{s.emotion}</p>
                </div>
                <div className="pt-4 hairline-t">
                  <Label className="block mb-2">应对</Label>
                  <p className="text-xs leading-relaxed ink-2">{s.action}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-6">
          <p className="max-w-5xl text-sm leading-loose ink-2">{TRADING_CYCLE.boundary}</p>
        </div>

        <div className="hairline-t mt-12 md:mt-16 pt-12 md:pt-16">
          <Label className="block mb-3">{CYCLE_DYNAMICS.en}</Label>
          <h3 className="font-serif-sc font-bold text-2xl md:text-3xl mb-4">{CYCLE_DYNAMICS.title}</h3>
          <p className="max-w-4xl text-sm md:text-base leading-loose ink-3 mb-8">{CYCLE_DYNAMICS.note}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10">
            {CYCLE_DYNAMICS.feedback.map((item, i) => (
              <article key={item.name} className="bg-paper p-5 md:p-6">
                <span className="font-mono-num tnum text-xs ink-3 block mb-4">{String(i + 1).padStart(2, '0')}</span>
                <h4 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h4>
                <p className="text-xs leading-relaxed ink-2">{item.desc}</p>
              </article>
            ))}
          </div>
          <div className="hairline-t pt-8 md:pt-10 mb-10">
            <Label className="block mb-3">{CYCLE_DYNAMICS.reflexivity.en}</Label>
            <h4 className="font-serif-sc font-bold text-xl md:text-2xl mb-4">{CYCLE_DYNAMICS.reflexivity.title}</h4>
            <p className="max-w-4xl text-sm leading-loose ink-3 mb-8">{CYCLE_DYNAMICS.reflexivity.note}</p>
            <div className="grid md:grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
              {CYCLE_DYNAMICS.reflexivity.checks.map((item) => (
                <article key={item.name} className="bg-paper p-6 md:p-8">
                  <h5 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h5>
                  <p className="text-sm font-medium leading-relaxed water mb-5">{item.question}</p>
                  <p className="text-sm leading-loose ink-2">{item.reading}</p>
                </article>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10">
            {CYCLE_DYNAMICS.states.map((item) => (
              <article key={item.name} className="bg-paper p-5 md:p-6">
                <Label className="block mb-4">{item.tag}</Label>
                <h4 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h4>
                <p className="text-sm leading-loose ink-2 mb-5">{item.reading}</p>
                <p className="pt-4 hairline-t text-xs leading-relaxed ink-3">{item.check}</p>
              </article>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
            {CYCLE_DYNAMICS.structures.map((item) => (
              <article key={item.name} className="bg-paper p-6 md:p-8">
                <h4 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h4>
                <p className="text-sm leading-loose ink-2">{item.reading}</p>
              </article>
            ))}
          </div>
          <ol className="grid md:grid-cols-2 gap-x-10 mt-8">
            {CYCLE_DYNAMICS.lateChecks.map((check, i) => (
              <li key={check} className="flex gap-4 items-baseline hairline-t py-4 text-sm leading-relaxed ink-2">
                <span className="font-mono-num tnum text-xs ink-3 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <span>{check}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="hairline-t mt-12 md:mt-16 pt-12 md:pt-16">
          <Label className="block mb-3">FIVE COORDINATES · NOT A DATE</Label>
          <h3 className="font-serif-sc font-bold text-2xl md:text-3xl mb-4">{TRADING_CYCLE.maturity.title}</h3>
          <p className="max-w-4xl text-sm leading-loose ink-3 mb-8">{TRADING_CYCLE.maturity.note}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
            {TRADING_CYCLE.maturity.items.map((item) => (
              <article key={item.name} className="bg-paper p-5 md:p-6">
                <h4 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h4>
                <p className="text-sm font-medium leading-relaxed water mb-5">{item.question}</p>
                <p className="text-xs leading-relaxed ink-2">{item.reading}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 预期 × 现实 ────────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="Ⅱ" zh={EXPECTATION_REALITY.title} en={EXPECTATION_REALITY.en} note="把错位看清楚，再决定有没有行动授权" />
        <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-8">
          {EXPECTATION_REALITY.cells.map((c) => (
            <article key={`${c.expectation}-${c.reality}`} className="bg-paper p-6 md:p-10">
              <div className="flex items-baseline justify-between gap-4 mb-5">
                <Label>{c.expectation} × {c.reality}</Label>
                <span className="font-serif-sc font-bold text-xl water">{c.name}</span>
              </div>
              <p className="text-sm leading-loose ink-2 mb-5">{c.reading}</p>
              <p className="pt-4 hairline-t text-sm font-medium leading-relaxed">{c.action}</p>
            </article>
          ))}
        </div>
        <p className="max-w-4xl text-sm leading-loose ink-3 mb-14 md:mb-20">{EXPECTATION_REALITY.note}</p>

        <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10">
          {EXPECTATION_REALITY.philosophies.map((p, i) => (
            <article key={p.name} className="bg-paper p-6 md:p-10">
              <span className="font-mono-num tnum text-xs ink-3 block mb-4">{String(i + 1).padStart(2, '0')} · {p.position}</span>
              <h3 className="font-serif-sc font-bold text-2xl mb-4">{p.name}</h3>
              <p className="text-sm leading-loose ink-2">{p.desc}</p>
            </article>
          ))}
        </div>
        <div className="border-l-2 border-[rgb(var(--cinnabar))] pl-6 md:pl-8 max-w-4xl">
          <h3 className="font-serif-sc font-bold text-xl md:text-2xl mb-3">{EXPECTATION_REALITY.node.title}</h3>
          <p className="text-sm md:text-base leading-loose ink-2">{EXPECTATION_REALITY.node.body}</p>
        </div>
      </section>

      {/* ── 产业七阶段谱系 ──────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="Ⅲ" zh="产业七阶段" en="SEVEN INDUSTRY STAGES" note="产业位置，不是交易买卖点" />
        <div className="flex flex-col md:flex-row items-center gap-10 md:gap-20 mb-16 md:mb-20">
          <Taiji size={150} slow />
          <div className="max-w-xl text-center md:text-left">
            <p className="font-serif-sc text-xl md:text-2xl font-bold leading-relaxed">
              盛极而衰，否极泰来。
            </p>
            <p className="mt-4 text-sm md:text-base leading-loose ink-2">
              圆环上的七个位置没有好坏之分——处于出清期的行业可能比处于狂热期的行业更接近机会。
              但产业进入新阶段，与价格完成交易周期确认，是两件事。
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-7 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
          {CYCLE_STAGES.map((stage, i) => {
            const items = CYCLE_INDUSTRIES.filter((x) => x.stage === stage)
            return (
              <div
                key={stage}
                className="min-h-[240px] md:min-h-[300px] p-4 md:p-5 flex flex-col bg-paper"
              >
                <div className="hairline-b pb-3 mb-4">
                  <span className="font-mono-num tnum text-[10px] ink-3 block mb-1">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-serif-sc font-bold text-lg tracking-widest">{stage}</span>
                </div>
                <div className="flex-1 space-y-4">
                  {items.length === 0 ? (
                    <span className="text-xs ink-3 tracking-widest">— 空 —</span>
                  ) : (
                    items.map((x) => <StageItem key={x.name} name={x.name} note={x.note} />)
                  )}
                </div>
              </div>
            )
          })}
          {/* 七格在窄屏两列下余出第 8 格：纸色占位，保持网格线完整 */}
          <div className="bg-paper md:hidden" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs ink-3 tracking-widest">
          读法：从左到右是一次完整的产业阴阳循环。「空」意味着当前没有行业处于该阶段——这本身值得思考。
        </p>
      </section>

      {/* ── 从产业事实到交易确认 ────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="Ⅳ" zh={CYCLE_VERIFICATION.title} en={CYCLE_VERIFICATION.en} note="每一级只回答自己能够回答的问题" />
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 mb-10 md:mb-14 items-start">
          <p className="lg:col-span-5 font-serif-sc font-black text-2xl md:text-4xl leading-snug tracking-tight">
            {CYCLE_VERIFICATION.core}
          </p>
          <p className="lg:col-span-7 text-sm md:text-base leading-loose ink-2">{CYCLE_VERIFICATION.note}</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-8">
          {CYCLE_VERIFICATION.steps.map((s, i) => (
            <article key={s.en} className="bg-paper p-6 md:p-8">
              <div className="flex items-baseline justify-between gap-4 hairline-b pb-4 mb-5">
                <h3 className="font-serif-sc font-bold text-xl">{s.name}</h3>
                <Label>{String(i + 1).padStart(2, '0')} · {s.en}</Label>
              </div>
              <div className="space-y-4">
                <p className="text-sm leading-loose ink-2"><span className="font-medium ink">能证明：</span>{s.proves}</p>
                <p className="text-sm leading-loose ink-2"><span className="font-medium ink">不能证明：</span>{s.notProves}</p>
                <p className="pt-4 hairline-t text-xs leading-relaxed ink-3">下一验证锚：{s.next}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="mb-14 md:mb-20">
          <Label className="block mb-4">订单质量 · 六项必查</Label>
          <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8">
            {CYCLE_VERIFICATION.orderChecks.map((check, i) => (
              <li key={check} className="flex gap-4 items-baseline hairline-t py-4 text-sm leading-relaxed ink-2">
                <span className="font-mono-num tnum text-xs ink-3 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <span>{check}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="hairline-t pt-12 md:pt-16">
          <Label className="block mb-3">{STRUCTURAL_WATCH.en}</Label>
          <h3 className="font-serif-sc font-bold text-2xl md:text-3xl mb-4">{STRUCTURAL_WATCH.title}</h3>
          <p className="max-w-4xl text-sm leading-loose ink-3 mb-8">{STRUCTURAL_WATCH.note}</p>
          <div className="grid lg:grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))]">
            {STRUCTURAL_WATCH.items.map((item) => (
              <article key={item.name} className="bg-paper p-6 md:p-8">
                <h4 className="font-serif-sc font-bold text-xl mb-3">{item.name}</h4>
                <p className="text-sm font-medium leading-relaxed water mb-5">{item.question}</p>
                <p className="text-sm leading-loose ink-2 mb-6">{item.reading}</p>
                <p className="pt-4 hairline-t text-xs leading-relaxed ink-3">{item.anchors}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 三层共振与复盘 ──────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="Ⅴ" zh="对象三层共振" en="TRIPLE RESONANCE" note="先大盘，后板块，再个股；必须 ≥2 层共振，禁止 3 层逆向" />
        <div className="grid md:grid-cols-3 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-6">
          {CYCLE_RESONANCE.map((r, i) => (
            <div key={r.level} className="bg-paper p-6 md:p-10">
              <span className="font-mono-num tnum text-xs ink-3 block mb-4">{String(i + 1).padStart(2, '0')} · {r.role}</span>
              <h3 className="font-serif-sc font-bold text-2xl mb-3">{r.level}</h3>
              <p className="text-sm leading-loose ink-2">{r.question}</p>
            </div>
          ))}
        </div>
        <p className="max-w-4xl text-sm leading-loose ink-3 mb-14 md:mb-20">
          这里检查的是交易对象之间的配合；同一标的大、中、小时间尺度的调整、传导与冲突，在
          <a href="#/system" className="water hover:opacity-70 transition-opacity">系统页的时间三周期</a>
          中单独检查。
        </p>

        <div className="max-w-5xl">
          <h3 className="font-serif-sc font-bold text-xl md:text-2xl leading-snug mb-10">{CYCLE_REVIEW.title}</h3>
          <div className="grid md:grid-cols-2 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-6">
            {CYCLE_REVIEW.scenarios.map((scenario) => (
              <article key={scenario.en} className="bg-paper p-6 md:p-8">
                <Label className="block mb-4">{scenario.en}</Label>
                <h4 className="font-serif-sc font-bold text-2xl mb-3">{scenario.name}</h4>
                <p className="text-sm font-medium leading-relaxed water mb-5">{scenario.question}</p>
                <p className="text-sm leading-loose ink-2 mb-5">{scenario.reading}</p>
                <p className="pt-4 hairline-t text-xs leading-relaxed ink-3">{scenario.action}</p>
              </article>
            ))}
          </div>
          <p className="text-sm leading-loose ink-3 mb-12">{CYCLE_REVIEW.scenarioNote}</p>
          <ol className="grid md:grid-cols-2 gap-x-10">
            {CYCLE_REVIEW.checks.map((c, i) => (
              <li key={i} className="flex gap-5 items-baseline hairline-t py-5">
                <span className="font-mono-num tnum text-xs ink-3 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm leading-loose ink-2">{c}</span>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-sm md:text-base leading-loose ink-2">{CYCLE_REVIEW.note}</p>
        </div>
      </section>

      {/* ── 题材生命周期 ──────────────────── */}
      <section className="pb-20 md:pb-28">
        <SectionHead no="Ⅵ" zh="题材的生命" en="LIFECYCLE OF A THEME" note="在启动点抓住机会，在退潮期规避风险" />
        <div className="grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <div className="border border-[rgb(var(--line))]">
              {THEME_LIFECYCLE.map((t, i) => (
                <div key={t.stage} className={`grid md:grid-cols-12 gap-3 md:gap-6 px-5 md:px-8 py-6 ${i > 0 ? 'hairline-t' : ''}`}>
                  <div className="md:col-span-3 flex items-baseline gap-3">
                    <span className="font-mono-num tnum text-xs ink-3">{String(i + 1).padStart(2, '0')}</span>
                    <span className="font-serif-sc font-bold text-xl water">{t.stage}</span>
                  </div>
                  <p className="md:col-span-9 text-sm leading-loose ink-2">{t.detail}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <Label className="block mb-6">题材的级别 · 理解力的前提</Label>
            <div className="border border-[rgb(var(--line))]">
              {THEME_LEVELS.map((l, i) => (
                <div key={l.level} className={`px-5 md:px-8 py-6 ${i > 0 ? 'hairline-t' : ''}`}>
                  <h4 className="font-serif-sc font-bold text-lg mb-2">{l.level}</h4>
                  <p className="text-sm leading-relaxed ink-2">{l.desc}</p>
                </div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-loose ink-2">
              驱动力度：政策驱动 ＞ 行业事件驱动 ＞ 消息驱动。
              股市是货币政策的晴雨表——判断题材级别，先看政策的级别。
            </p>
          </div>
        </div>

        <div className="hairline-t mt-12 md:mt-16 pt-12 md:pt-16">
          <Label className="block mb-3">{SENTIMENT_NODES.en}</Label>
          <h3 className="font-serif-sc font-bold text-2xl md:text-3xl mb-4">{SENTIMENT_NODES.title}</h3>
          <p className="max-w-4xl font-serif-sc text-lg font-bold leading-relaxed mb-5">{SENTIMENT_NODES.rule}</p>
          <p className="max-w-5xl text-sm md:text-base leading-loose ink-3 mb-8">{SENTIMENT_NODES.note}</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10">
            {SENTIMENT_NODES.stages.map((stage, i) => (
              <div key={stage} className="bg-paper p-5 md:p-6 text-center">
                <span className="font-mono-num tnum text-[10px] ink-3 block mb-3">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-serif-sc font-bold text-xl">{stage}</span>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-px bg-[rgb(var(--line))] border border-[rgb(var(--line))] mb-10">
            {SENTIMENT_NODES.nodes.map((node) => (
              <article key={node.name} className="bg-paper p-6 md:p-8">
                <h4 className="font-serif-sc font-bold text-xl mb-3">{node.name}</h4>
                <p className="text-sm font-medium leading-relaxed water mb-5">{node.question}</p>
                <p className="text-xs leading-relaxed ink-2">{node.reading}</p>
              </article>
            ))}
          </div>
          <div className="grid lg:grid-cols-12 gap-8">
            <ol className="lg:col-span-8 grid md:grid-cols-2 gap-x-8">
              {SENTIMENT_NODES.proxies.map((proxy, i) => (
                <li key={proxy} className="flex gap-4 items-baseline hairline-t py-4 text-sm leading-relaxed ink-2">
                  <span className="font-mono-num tnum text-xs ink-3 shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <span>{proxy}</span>
                </li>
              ))}
            </ol>
            <p className="lg:col-span-4 border-l-2 border-[rgb(var(--cinnabar))] pl-6 text-sm leading-loose ink-2">{SENTIMENT_NODES.boundary}</p>
          </div>
        </div>
      </section>

      {/* ── 四面权重 ─────────────────────── */}
      <section className="pb-8">
        <SectionHead no="Ⅶ" zh="四面权重" en="FOUR FACES, WEIGHTED" note="按市场状态分配四面的权重" />
        <div className="border border-[rgb(var(--line))] overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="grid grid-cols-5 hairline-b">
              <div className="px-5 py-4"><Label>市场状态</Label></div>
              {FACE_WEIGHTS.faces.map((f) => (
                <div key={f} className="px-5 py-4 text-right"><Label>{f}</Label></div>
              ))}
            </div>
            {FACE_WEIGHTS.rows.map((r, i) => {
              const max = Math.max(...r.weights)
              return (
                <div key={r.state} className={`grid grid-cols-5 items-baseline ${i > 0 ? 'hairline-t' : ''}`}>
                  <div className="px-5 py-5 font-serif-sc font-bold">{r.state}</div>
                  {r.weights.map((w, j) => (
                    <div key={j} className={`px-5 py-5 text-right font-mono-num tnum ${w === max ? 'ink font-medium' : 'ink-3'}`}>
                      {w}%
                    </div>
                  ))}
                </div>
              )
            })}
          </div>
        </div>
        <p className="mt-6 text-sm leading-loose ink-2 max-w-3xl">
          墨色加粗为该示例中权重最高的一面。数字只表示一种个人研究注意力的分配示例，不是跨市场通用配比，更不是仓位指令。
          环境变化时，因子与权重都可以变化；任何权重都不能跳过价格事实、样本验证与风险纪律。
        </p>
      </section>
    </div>
  )
}
