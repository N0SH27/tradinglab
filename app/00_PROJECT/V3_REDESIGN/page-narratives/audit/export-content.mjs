import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const appRoot = path.resolve(__dirname, '../../../..')
const require = createRequire(path.join(appRoot, 'package.json'))
const esbuild = require(require.resolve('esbuild', { paths: [appRoot] }))
const appRequire = createRequire(path.join(appRoot, 'package.json'))
const sourceFile = (...parts) => path.join(appRoot, 'src', ...parts)

async function compile(entry, resolveDir = appRoot) {
  const result = await esbuild.build({
    stdin: { contents: entry, resolveDir, sourcefile: 'prototype-content-entry.tsx', loader: 'tsx' },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    target: 'node20',
    jsx: 'automatic',
    external: ['react', 'react/jsx-runtime'],
    nodePaths: [path.join(appRoot, 'node_modules')],
    logLevel: 'silent',
  })
  const module = { exports: {} }
  new Function('require', 'module', 'exports', result.outputFiles[0].text)(appRequire, module, module.exports)
  return module.exports
}

const dataEntry = `
export { SITE } from ${JSON.stringify(sourceFile('data/domains/site.ts'))}
export { OBSERVATIONS, WATCH_DATES } from ${JSON.stringify(sourceFile('data/domains/now.ts'))}
export { THESES } from ${JSON.stringify(sourceFile('data/domains/thesis.ts'))}
export { LEDGER } from ${JSON.stringify(sourceFile('data/domains/ledger.ts'))}
export { INDUSTRY_MAP, MAP_EDGES, MAP_ESSAY, MAP_ERA } from ${JSON.stringify(sourceFile('data/domains/map.ts'))}
export { JOURNAL } from ${JSON.stringify(sourceFile('data/domains/journal.ts'))}
export { NEXT_REVIEW } from ${JSON.stringify(sourceFile('data/domains/review.ts'))}
export { STOP_LOSS, EMOTION, LIFE_OS } from ${JSON.stringify(sourceFile('data/domains/wuwei.ts'))}
export {
  SYSTEM_PYRAMID, SYSTEM_THREE, SYSTEM_CASINO, SYSTEM_EVOLUTION,
  SYSTEM_PRINCIPLES, MARKET_STATES, SYSTEM_ESSENTIALS, TREND_LIFECYCLE,
  TAPE_SIGNALS, TRIGGER_SPECS, IF_THEN, EXECUTION_RESONANCE,
  TIME_RESONANCE, POSITION_DISCIPLINE, SYSTEM_ADAPTATION, TRADING_REVIEW,
} from ${JSON.stringify(sourceFile('data/domains/system.ts'))}
export {
  deltaOf, directionOf, revisionsOf, lastRevisedOf, deriveCurrentBelief,
  derivePlumState, latestChanges,
} from ${JSON.stringify(sourceFile('data/ledger.ts'))}
export { deriveThesisPolarity, formatPolarity } from ${JSON.stringify(sourceFile('data/polarity.ts'))}
`

function flattenReact(node) {
  if (node === null || node === undefined || typeof node === 'boolean') return ''
  if (Array.isArray(node)) return node.map(flattenReact).join(' ')
  if (typeof node === 'object' && 'props' in node) return flattenReact(node.props.children)
  return String(node)
}

const data = await compile(dataEntry)
const homeSource = fs.readFileSync(sourceFile('pages/Home.tsx'), 'utf8')
const homeEntry = homeSource
  .slice(0, homeSource.indexOf('const FILTER_META'))
  .replace('const RESEARCH_CARDS:', 'export const RESEARCH_CARDS:')
const homeModule = await compile(homeEntry, sourceFile('pages'))
const homeCards = homeModule.RESEARCH_CARDS.map((card) => ({
  name: card.name,
  type: card.type,
  frontTitle: card.frontTitle,
  frontBody: card.frontBody,
  backText: flattenReact(card.backBody).replace(/\s+/g, ' ').trim(),
  href: card.href,
}))

const reportSource = fs.readFileSync(sourceFile('pages/research/Report8.tsx'), 'utf8')
const reportMeta = reportSource.match(/meta=\{(\{[\s\S]*?\})\}\s*\n\s*sections=\{SECTIONS\}/)
if (!reportMeta) throw new Error('无法读取 RC-008 meta')
const reportEntry = `${reportSource
  .slice(0, reportSource.indexOf('export default function Report8'))
  .replace(/^import .*$/m, '')
  .replace('const SECTIONS:', 'export const SECTIONS:')}
export const REPORT_META = ${reportMeta[1]}
`
const reportModule = await compile(reportEntry)

const theses = data.THESES.map((thesis) => {
  const ledgerEntries = data.revisionsOf(data.LEDGER, thesis.id)
  const ledgerDates = new Set(ledgerEntries.map((revision) => revision.date))
  const legacyNarrative = thesis.revisions.filter((revision) => !ledgerDates.has(revision.date))
  const timeline = [
    ...ledgerEntries.map((revision) => ({ kind: 'revision', ...revision })),
    ...legacyNarrative.map((revision) => ({ kind: 'narrative', ...revision })),
  ].sort((a, b) => (a.date > b.date ? -1 : a.date < b.date ? 1 : 0))
  return {
    ...thesis,
    currentBelief: data.deriveCurrentBelief(thesis, data.LEDGER),
    lastRevised: data.lastRevisedOf(data.LEDGER, thesis.id, thesis.revisions[0]?.date ?? thesis.updated),
    polarity: data.formatPolarity(data.deriveThesisPolarity(thesis, data.INDUSTRY_MAP.nodes)),
    timeline,
  }
})

const snapshot = {
  generatedBy: 'audit/export-content.mjs · read-only projection of src/data and Report8/Home copy',
  site: data.SITE,
  observations: data.OBSERVATIONS,
  watchDates: data.WATCH_DATES,
  homeCards,
  homeChanges: data.latestChanges(data.LEDGER, 5),
  plumState: data.derivePlumState(data.LEDGER),
  theses,
  ledger: data.LEDGER,
  journalChanges: data.latestChanges(data.LEDGER, data.LEDGER.length),
  map: data.INDUSTRY_MAP,
  mapEdges: data.MAP_EDGES,
  mapEssay: data.MAP_ESSAY,
  mapEra: data.MAP_ERA,
  journal: data.JOURNAL,
  nextReview: data.NEXT_REVIEW,
  wuwei: { stopLoss: data.STOP_LOSS, emotion: data.EMOTION, lifeOs: data.LIFE_OS },
  system: {
    pyramid: data.SYSTEM_PYRAMID,
    three: data.SYSTEM_THREE,
    casino: data.SYSTEM_CASINO,
    evolution: data.SYSTEM_EVOLUTION,
    principles: data.SYSTEM_PRINCIPLES,
    marketStates: data.MARKET_STATES,
    essentials: data.SYSTEM_ESSENTIALS,
    lifecycle: data.TREND_LIFECYCLE,
    tapeSignals: data.TAPE_SIGNALS,
    triggerSpecs: data.TRIGGER_SPECS,
    ifThen: data.IF_THEN,
    execution: data.EXECUTION_RESONANCE,
    timeResonance: data.TIME_RESONANCE,
    positionDiscipline: data.POSITION_DISCIPLINE,
    adaptation: data.SYSTEM_ADAPTATION,
    tradingReview: data.TRADING_REVIEW,
  },
  research: { meta: reportModule.REPORT_META, sections: reportModule.SECTIONS },
  pageCopy: {
    home: {
      polarityTitle: '变化，不是线性的。',
      polarityNote: '我不预测拐点，只观察阴阳消长的速度。',
      wuwei: '有时，正确的仓位是空仓。',
      ending: '反者道之动，弱者道之用。',
    },
    world: {
      howToRead: [
        '这张地图读的不是名单，是位置。每个节点有两个坐标：产业景气（黑实/白空/半实）回答「生意好不好」，估值位置（朱砂/深水蓝描边）回答「市场已经为它付了多少钱」。两者可以背离——量价齐升的行业，股价可能已经开始不跟。',
        '节点状态只代表当下坐标。渗透率 15%–20% 进入成长期、35%–40% 步入成熟期；成长期看规模与增速，成熟期看格局与估值。每一次坐标修正，都在日志里留下日期与原因。',
        '这个世界没有永恒的赛道，只有永恒的周期思维。',
      ],
      essay: '如何写一个产业命题',
    },
    system: {
      intro: '行动获得授权之后，具体按照什么规则执行、管理与退出交易——状态机、盘面信号、触发器、仓位、止损与复盘。这一页是 HSN 多年全职交易的沉淀——它仍在演进。',
      closure: '复盘与认知的产出，反哺到周期判断——循环由此闭合，系统由此进化。',
      stateNote: '表中阈值与仓位是个人系统的参数示例，不是普适答案。实际使用须按策略样本、资金性质、流动性与最大可承受损失重新标定；状态模糊时降低暴露或暂停。',
      triggerNote: '规格在系统，确认在决策',
      reviewNote: '我执行得对吗',
    },
    journal: {
      intro: '不是日记，而是研究的迭代史。每一次观点的修正都留下日期、方向与原因——沉默地改观点，是研究的死亡。',
      quote: '错误的修正记录，比正确的预测更值得展示。',
    },
    thesis: {
      registryIntro: '不是文章目录，是信念注册表：当前仍然有效的投资判断，以及这些判断如何随现实变化而更新。每一行标注当前信念、阴阳极性、时间窗口与最近修正——完整论证与证伪条件收进单命题页。',
      archiveNote: '已经结束的命题与被现实证伪的命题——两者语义不同，都保留完整修正史。',
    },
    research: {
      sourceNote: '本页为中文编辑导读与阅读索引，不是全文翻译。数据、预测与市场观点均归属于原报告；编辑解读会单独标明。',
    },
  },
}

const target = path.join(root, 'assets', 'content-snapshot.json')
fs.writeFileSync(target, `${JSON.stringify(snapshot, null, 2)}\n`)
console.log(JSON.stringify({
  target,
  bytes: fs.statSync(target).size,
  homeCards: homeCards.length,
  homeChanges: snapshot.homeChanges.length,
  theses: theses.length,
  compute: {
    yang: theses.find((item) => item.id === 'compute')?.yang.length,
    yin: theses.find((item) => item.id === 'compute')?.yin.length,
    assumptions: theses.find((item) => item.id === 'compute')?.assumptions?.length,
    invalidation: theses.find((item) => item.id === 'compute')?.invalidation?.length,
    evidence: theses.find((item) => item.id === 'compute')?.evidence.length,
    timeline: theses.find((item) => item.id === 'compute')?.timeline.length,
    nextReview: data.NEXT_REVIEW.compute?.length,
  },
  ledger: data.LEDGER.length,
  journalDates: data.JOURNAL.length,
  journalItems: data.JOURNAL.reduce((sum, entry) => sum + entry.items.length, 0),
  mapNodes: data.INDUSTRY_MAP.nodes.length,
  mapEdges: data.MAP_EDGES.length,
  reportSections: reportModule.SECTIONS.length,
  system: Object.fromEntries(Object.entries(snapshot.system).map(([key, value]) => [key, Array.isArray(value) ? value.length : 1])),
  wuwei: {
    three: data.STOP_LOSS.three.length,
    truths: data.STOP_LOSS.truths.length,
    emotion: data.EMOTION.points.length,
    life: data.LIFE_OS.body.length,
  },
  plumState: snapshot.plumState,
}, null, 2))
