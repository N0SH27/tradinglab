import type { ReviewCheck } from '../data/content'
import { Label } from './Bits'

export function NextReview({ items }: { items: ReviewCheck[] }) {
  if (items.length === 0) return null

  return (
    <section className="hairline-t pt-12 md:pt-16 pb-14 max-w-4xl">
      <Label className="block mb-4">NEXT REVIEW · 下次复审清单</Label>
      <p className="text-sm ink-3 leading-relaxed mb-8">
        统一观察兑现链，不因单条新闻改分。只有新增事实满足加分条件，或触发减分与反证，才进入下一次裁决。
      </p>
      <div className="border border-[rgb(var(--line))]">
        {items.map((item, i) => (
          <div key={item.metric} className="p-5 md:p-6 hairline-b last:border-b-0">
            <div className="flex gap-4">
              <span className="font-mono-num tnum text-xs ink-3 mt-1 shrink-0">{String(i + 1).padStart(2, '0')}</span>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm md:text-base font-medium leading-relaxed">{item.metric}</h3>
                <div className="grid md:grid-cols-2 gap-5 mt-5">
                  <div>
                    <Label className="block mb-2 water">加分条件 · CONFIRM</Label>
                    <p className="text-sm ink-2 leading-relaxed">{item.confirm}</p>
                  </div>
                  <div>
                    <Label className="block mb-2">减分或反证 · DISCONFIRM</Label>
                    <p className="text-sm ink-2 leading-relaxed">{item.disconfirm}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
