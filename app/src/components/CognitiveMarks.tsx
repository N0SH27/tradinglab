/* TradingLabb 认知记号：只把既有真实状态翻译成品牌图形。
 * 句读墨点 = 观察密度；双点笔迹 = 一次判断从 THEN 到 NOW。
 * 全部静止、确定性好、无新数据、无新色彩，也不承担独立交互。 */

const DOT_PATHS = [
  'M50 13 C66 12 82 25 86 43 C91 61 79 81 59 87 C40 91 21 81 15 62 C9 43 19 24 36 16 C41 14 46 13 50 13 Z',
  'M51 14 C69 10 84 28 85 46 C88 65 76 83 56 86 C37 90 19 78 15 59 C12 40 22 21 40 16 C44 15 48 14 51 14 Z',
  'M48 13 C65 12 82 23 87 41 C92 59 82 79 63 86 C44 93 24 84 17 66 C9 49 16 29 33 19 C38 16 43 14 48 13 Z',
  'M52 12 C70 14 84 27 86 45 C89 63 77 82 58 87 C39 91 21 82 15 63 C10 45 18 26 35 17 C41 14 47 12 52 12 Z',
]

function hashText(text: string) {
  let hash = 0
  for (let index = 0; index < text.length; index += 1) hash = (hash * 31 + text.charCodeAt(index)) >>> 0
  return hash
}

export function ObservationMark({
  date,
  count,
  watch = false,
  selected = false,
}: {
  date: string
  count: number
  watch?: boolean
  selected?: boolean
}) {
  const path = DOT_PATHS[hashText(date) % DOT_PATHS.length]
  const level = Math.min(3, Math.max(0, count))
  const opacity = [0.08, 0.32, 0.65, 0.92][level]
  const scale = [0.58, 0.82, 0.92, 1][level]

  return (
    <svg
      viewBox="0 0 100 100"
      className="block h-full w-full"
      aria-hidden="true"
      focusable="false"
      data-observation-mark={watch ? 'watch' : level}
    >
      <path
        d={path}
        transform={`translate(50 50) scale(${watch ? 0.9 : scale}) translate(-50 -50)`}
        fill={watch ? 'rgb(var(--cinnabar))' : 'rgb(var(--ink))'}
        fillOpacity={watch ? (selected ? 0.14 : 0.025) : opacity}
        stroke={watch ? 'rgb(var(--cinnabar))' : undefined}
        strokeOpacity={watch ? (selected ? 1 : 0.72) : undefined}
        strokeWidth={watch ? (selected ? 5 : 3.5) : undefined}
      />
    </svg>
  )
}

export function RevisionStroke({ from, to, seed }: { from: number; to: number; seed: string }) {
  const rises = to > from
  const y0 = rises ? 14 : 6
  const y1 = rises ? 6 : 14
  const bend = ((hashText(seed) % 5) - 2) * 0.45
  const path = `M7 ${y0} C23 ${y0 + bend}, 42 ${y1 - bend}, 57 ${y1}`

  return (
    <svg
      viewBox="0 0 64 20"
      className="h-5 w-14 shrink-0"
      aria-hidden="true"
      focusable="false"
      data-revision-stroke={rises ? 'up' : 'down'}
    >
      {/* 润墨底层、主笔与断续飞白；斜向只表示修正方向，不冒充定量坐标。 */}
      <path d={path} fill="none" stroke="rgb(var(--ink))" strokeOpacity="0.07" strokeWidth="5" strokeLinecap="round" />
      <path d={path} fill="none" stroke="rgb(var(--ink-2))" strokeOpacity="0.62" strokeWidth="1.5" strokeLinecap="round" />
      <path
        d={path}
        fill="none"
        stroke="rgb(var(--ink))"
        strokeOpacity="0.2"
        strokeWidth="0.65"
        strokeDasharray="9 4 1 6"
        strokeLinecap="round"
        transform="translate(0 1.1)"
      />
      <circle cx="7" cy={y0} r="2.25" fill="rgb(var(--paper))" stroke="rgb(var(--ink-3))" strokeWidth="1" />
      <circle cx="57" cy={y1} r="2.55" fill="rgb(var(--ink))" />
    </svg>
  )
}
