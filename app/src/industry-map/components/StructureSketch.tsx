import { useState } from 'react'
import type { MapId } from '../types.ts'
import { chainsForMap } from '../data/concept-framework.ts'
import { mapDefinition } from '../data/registry.ts'
import { MapCanvasTop, MapLegend } from './MapChrome.tsx'
import { MAP_GLYPH_SCALE } from '../constants.ts'

type ProfessionalSketchMap = 'map-04' | 'map-05' | 'map-06'
type PanoramaTarget = Exclude<MapId, 'map-00'>
type SketchNode = {
  id: string
  label: string
  en: string
  role: string
  x: number
  y: number
  r: number
  target?: PanoramaTarget
}

type SketchDefinition = {
  canvasNote: string
  reading: string
  judgment: string
  nodes: SketchNode[]
  edges: Array<[number, number]>
}

type SketchFlow = { from: string; to: string; d: string; dashed?: boolean }
type ProfessionalCanvasProps = {
  nodes: SketchNode[]
  edges: Array<[number, number]>
  activeId: string
  hoverId: string | null
  onSelect: (id: string) => void
  onHover: (id: string | null) => void
}

const PROFESSIONAL_SKETCHES: Record<ProfessionalSketchMap, SketchDefinition> = {
  'map-04': {
    canvasNote: '机构工作流 · 从能力输入到结果复核',
    reading: '模型与 Agent 进入权限、知识和业务流程，再由具体行业交付；最终回到可复核的业务结果。',
    judgment: '企业应用的核心不是行业标签，而是智能能力能否进入真实工作流，并通过权限、责任与续约验证。',
    nodes: [
      { id: 'workflow', label: '行业工作流', en: 'WORKFLOW', role: '结构中心 · 业务任务与人机协同', x: 48, y: 51, r: 5.8 },
      { id: 'agent', label: '模型与 Agent', en: 'MODEL & AGENT', role: '基础能力 · 生成、工具调用与任务执行', x: 17, y: 22, r: 4.4 },
      { id: 'permission', label: '权限与知识', en: 'CONTEXT', role: '机构上下文 · 数据、知识与访问边界', x: 17, y: 51, r: 4.1 },
      { id: 'finance-law', label: '金融 / 法律', en: 'PROFESSIONAL', role: '行业交付 · 高复核要求的专业任务', x: 79, y: 20, r: 4.2 },
      { id: 'health-industry', label: '医疗 / 制造', en: 'INSTITUTION', role: '行业交付 · 机构流程与责任约束', x: 79, y: 49, r: 4.2 },
      { id: 'public-office', label: '政务 / 办公', en: 'ORGANIZATION', role: '行业交付 · 组织协同与内部流程', x: 79, y: 79, r: 4.2 },
      { id: 'outcome', label: '业务结果', en: 'OUTCOME', role: '验证出口 · 错误责任、业务结果与续约', x: 49, y: 99, r: 4.4 },
    ],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [1, 6], [3, 6], [4, 6], [5, 6]],
  },
  'map-05': {
    canvasNote: '消费反馈环 · 入口、供给、分发与留存',
    reading: '终端提供入口，模型降低生产门槛，平台完成分发，用户留存和付费再反哺内容与终端。',
    judgment: '消费生态不能用一次降本替代持续价值，需要同时观察入口、内容供给、分发效率与真实留存。',
    nodes: [
      { id: 'user', label: '用户与场景', en: 'USER & CONTEXT', role: '结构中心 · 使用、留存与付费', x: 49, y: 55, r: 5.8 },
      { id: 'phone', label: 'AI 手机 / AIPC', en: 'PERSONAL DEVICE', role: '终端入口 · 系统权限与端侧任务', x: 17, y: 33, r: 4.2 },
      { id: 'glasses', label: 'AI 眼镜', en: 'NEW TERMINAL', role: '新终端 · 光学、交互与持续使用', x: 46, y: 15, r: 4.1 },
      { id: 'generation', label: '内容生成', en: 'GENERATION', role: '供给能力 · 视频、音乐与素材生产', x: 80, y: 29, r: 4.3 },
      { id: 'platform', label: '平台与分发', en: 'DISTRIBUTION', role: '分发环节 · 投流、分账与平台规则', x: 83, y: 70, r: 4.3 },
      { id: 'entertainment', label: '娱乐与 IP', en: 'ENTERTAINMENT', role: '内容消费 · 游戏、影视与持续运营', x: 54, y: 95, r: 4.2 },
      { id: 'marketing', label: '广告与营销', en: 'MARKETING', role: '商业连接 · 素材、转化与预算反馈', x: 18, y: 77, r: 4.2 },
    ],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [3, 4], [4, 5], [4, 6], [5, 6]],
  },
  'map-06': {
    canvasNote: '独立技术路线 · 科研、工程与部署分开验证',
    reading: '量子、密码、安全与脑机接口各自保留技术路径和验证方法，只在基础能力与科研计算处发生交叉。',
    judgment: '前沿计算需要保留路线差异，不能把科研进展、工程交付和商业部署写成同一个成熟阶段。',
    nodes: [
      { id: 'frontier', label: '前沿计算', en: 'FRONTIER', role: '结构中心 · 技术路线与科研能力交叉', x: 11, y: 58, r: 5.6 },
      { id: 'quantum', label: '量子计算', en: 'QUANTUM', role: '技术分支 · 整机路线、纠错与混合计算', x: 37, y: 20, r: 4.3 },
      { id: 'control', label: '测控与制冷', en: 'CONTROL', role: '上游能力 · 冷量、测控与设备交付', x: 37, y: 46, r: 4.1 },
      { id: 'communication', label: '量子通信', en: 'COMMUNICATION', role: '技术分支 · 通信协议与具体部署', x: 35, y: 82, r: 4.1 },
      { id: 'pqc', label: 'PQC 迁移', en: 'CRYPTOGRAPHY', role: '安全分支 · 资产识别、迁移与协议验证', x: 65, y: 84, r: 4.2 },
      { id: 'security', label: 'AI 安全', en: 'AI SECURITY', role: '安全分支 · 攻防、采购与持续运营', x: 84, y: 54, r: 4.2 },
      { id: 'bci', label: '脑机接口', en: 'BCI', role: '前沿补充 · 设备、解码与临床验证', x: 81, y: 20, r: 4.2 },
    ],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [1, 2], [2, 3], [4, 5], [1, 6]],
  },
}

const PANORAMA_NODES: SketchNode[] = [
  { id: 'capability', label: '模型与智能能力', en: 'MODEL & INTELLIGENCE', role: '共享能力层', x: 50, y: 58, r: 6.7 },
  { id: 'compute', label: 'AI 基础设施', en: 'COMPUTE', role: '芯片 · 算力 · 数据 · 能源', x: 18, y: 24, r: 5.3, target: 'map-01' },
  { id: 'science', label: '科学发现', en: 'AI FOR SCIENCE', role: 'AI4S · 生物医药 · 数理验证', x: 50, y: 14, r: 5.1, target: 'map-02' },
  { id: 'physical', label: '物理世界', en: 'PHYSICAL AI', role: '机器人 · 无人机 · 自动驾驶', x: 82, y: 28, r: 5.2, target: 'map-03' },
  { id: 'enterprise', label: '专业工作', en: 'ENTERPRISE', role: '金融 · 法律 · 医疗 · 制造', x: 82, y: 78, r: 5.1, target: 'map-04' },
  { id: 'consumer', label: '消费生活', en: 'CONSUMER', role: '终端 · 内容 · 娱乐 · 助手', x: 48, y: 94, r: 5.1, target: 'map-05' },
  { id: 'frontier', label: '前沿与安全', en: 'FRONTIER & SECURITY', role: '量子 · 密码学 · AI 安全', x: 17, y: 78, r: 5.1, target: 'map-06' },
]

const MAP_INFO: Record<'map-00' | ProfessionalSketchMap, { direction: string; title: string; paragraphs: [string, string]; closing: string }> = {
  'map-00': {
    direction: '共享能力 · 六个入口', title: '先建立位置，再进入专业地图',
    paragraphs: [
      '全景读的是六个产业世界的相对位置，不是把公司名单再排一次。中央能力主轴表示共享模型与智能能力，六个入口通向不同结构的专业地图。',
      '入口大小只区分阅读层级；阴阳、转换中与估值描边只在专业地图完成定标后使用。全景不替任何领域预判景气或价格。',
    ],
    closing: '先建立位置，再进入验证。',
  },
  'map-04': {
    direction: '输入 → 结果', title: '沿工作流，而不是沿行业名单阅读',
    paragraphs: [
      '从左向右读：模型与机构上下文进入工作流，再分流到专业任务，最后以错误责任、业务结果和续约复核。',
      '本图只验证信息结构，阴阳、估值、规模和公司均未评。节点形状区分工作流角色，不是财务评级。',
    ],
    closing: '应用的价值，要回到真实工作流。',
  },
  'map-05': {
    direction: '入口 ↻ 留存', title: '沿反馈环阅读持续价值',
    paragraphs: [
      '沿环形箭头阅读：终端提供入口，生成扩大供给，平台完成分发，用户留存与付费再反哺内容和终端。',
      '本图只验证信息结构，阴阳、估值和规模未评。环形位置表达反馈方向，不表示企业份额或成熟度。',
    ],
    closing: '一次降本不是持续留存。',
  },
  'map-06': {
    direction: '路线 → 证据', title: '每条技术路线独立定标',
    paragraphs: [
      '每条技术路线独立阅读：量子与测控、量子通信、PQC 与 AI 安全、脑机接口分别保留验证方法；交叉不等于合并成熟度。',
      '本图只验证信息结构，阴阳、估值、规模未评。位置表达研究路径，不构成时间进度或商业排名。',
    ],
    closing: '前沿可以相邻，证据不能混用。',
  },
}

function ArrowDefs({ id }: { id: string }) {
  return (
    <defs>
      <marker id={`${id}-arrow`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0L6 3L0 6Z" fill="rgb(var(--ink-3))" />
      </marker>
      <marker id={`${id}-arrow-active`} viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0L6 3L0 6Z" fill="rgb(var(--cinnabar))" />
      </marker>
    </defs>
  )
}

function NodeLabel({ node, y = 10, anchor = 'middle', showRole = true }: { node: SketchNode; y?: number; anchor?: 'middle' | 'start' | 'end'; showRole?: boolean }) {
  return (
    <>
      <text x={anchor === 'middle' ? 0 : anchor === 'start' ? -6 : 6} y={y} textAnchor={anchor} className="proto-node-name" fontSize={node.r > 5.5 ? 3.15 : 2.8} fontWeight={node.r > 5.5 ? 700 : 500}>{node.label}</text>
      <text x={anchor === 'middle' ? 0 : anchor === 'start' ? -6 : 6} y={y + 3} textAnchor={anchor} className="proto-node-en" fontSize="1.5">{node.en}</text>
      {showRole && <text x={anchor === 'middle' ? 0 : anchor === 'start' ? -6 : 6} y={y + 6} textAnchor={anchor} className="proto-sketch-role" fontSize="1.3">{node.role}</text>}
    </>
  )
}

function SketchNodeFrame({ node, active, dimmed, onSelect, onHover, children }: {
  node: SketchNode
  active: boolean
  dimmed: boolean
  onSelect?: () => void
  onHover: (id: string | null) => void
  children: React.ReactNode
}) {
  const interactive = Boolean(onSelect)
  return (
    <g
      transform={`translate(${node.x}, ${node.y})`}
      className={`proto-node${active ? ' is-active' : ''}${dimmed ? ' is-dimmed' : ''}`}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? `${node.label}，${node.target ? '进入对应产业视角' : '结构示意节点'}` : undefined}
      aria-pressed={interactive ? active : undefined}
      onClick={onSelect}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
      onKeyDown={(event) => {
        if (interactive && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault()
          onSelect?.()
        }
      }}
    >
      <title>{node.label} · {node.role}</title>
      {interactive && <rect x="-8" y="-8" width="16" height="16" fill="transparent" />}
      {active && <path d="M-8-4V-8H-4" fill="none" stroke="rgb(var(--cinnabar))" strokeWidth="0.45" />}
      {children}
    </g>
  )
}

function linkedNodeIds(edges: Array<[number, number]>, nodes: SketchNode[], focusId: string) {
  return new Set(edges.filter(([a, b]) => nodes[a]?.id === focusId || nodes[b]?.id === focusId).flatMap(([a, b]) => [nodes[a]?.id, nodes[b]?.id]))
}

function FlowPaths({ flows, focusId, hoverId, markerId, arrows = true }: { flows: SketchFlow[]; focusId: string; hoverId: string | null; markerId: string; arrows?: boolean }) {
  return flows.map((flow) => {
    const focused = flow.from === focusId || flow.to === focusId
    const dim = hoverId !== null && !focused
    return (
      <path
        key={`${flow.from}-${flow.to}`}
        d={flow.d}
        fill="none"
        stroke={focused ? 'rgb(var(--cinnabar))' : 'rgb(var(--ink))'}
        strokeWidth={focused ? 0.34 : 0.2}
        strokeDasharray={flow.dashed ? '1.2 1' : undefined}
        opacity={dim ? 0.08 : focused ? 0.8 : 0.28}
        markerEnd={arrows ? `url(#${markerId}-arrow${focused ? '-active' : ''})` : undefined}
      />
    )
  })
}

function FlatGlyph({ children, scale = MAP_GLYPH_SCALE }: { children: React.ReactNode; scale?: number }) {
  return <g transform={`scale(${scale})`} fill="currentColor" stroke="none">{children}</g>
}

function ChipGlyph() {
  return (
    <>
      <path fillRule="evenodd" d="M-5-5H5V5H-5ZM-3-3V3H3V-3Z" />
      <path d="M-7-3H-5V-1H-7ZM-7 1H-5V3H-7ZM5-3H7V-1H5ZM5 1H7V3H5ZM-3-7H-1V-5H-3ZM1-7H3V-5H1ZM-3 5H-1V7H-3ZM1 5H3V7H1Z" />
      <rect x="-1.5" y="-1.5" width="3" height="3" />
    </>
  )
}

export function GearGlyph() {
  return (
    <>
      <path d="M-1.4-9H1.4V9H-1.4ZM-9-1.4H9V1.4H-9Z" />
      <path d="M-1.4-9H1.4V9H-1.4ZM-9-1.4H9V1.4H-9Z" transform="rotate(45)" />
      <circle r="5.8" />
      <circle r="2.2" fill="rgb(var(--paper))" />
    </>
  )
}

function ComputerGlyph() {
  return (
    <>
      <rect x="-10" y="-8" width="20" height="14" rx="1.2" />
      <rect x="-8" y="-6" width="16" height="10" fill="rgb(var(--paper))" />
      <path d="M-2 6H2V9H6V11H-6V9H-2Z" />
    </>
  )
}

function SparkGlyph() {
  return <path d="M0-9L2-2L9 0L2 2L0 9L-2 2L-9 0L-2-2ZM7-9L8-6L11-5L8-4L7-1L6-4L3-5L6-6ZM-7 5L-6 8L-3 9L-6 10L-7 13L-8 10L-11 9L-8 8Z" />
}

function LockGlyph() {
  return (
    <>
      <path fillRule="evenodd" d="M-5-1V-4A5 5 0 0 1 5-4V-1H3V-4A3 3 0 0 0-3-4V-1Z" />
      <rect x="-7" y="-1" width="14" height="9" rx="1.2" />
      <rect x="-0.7" y="2" width="1.4" height="3" fill="rgb(var(--paper))" />
    </>
  )
}

function DomainGlyph({ id }: { id: string }) {
  let glyph: React.ReactNode
  if (id === 'compute') glyph = <ChipGlyph />
  else if (id === 'science') glyph = <><path d="M-3-9H3V-7H2V-3L7 5Q9 9 4 9H-4Q-9 9-7 5L-2-3V-7H-3Z" /><circle cx="1" cy="2" r="1.2" fill="rgb(var(--paper))" /><circle cx="-2" cy="5" r="0.8" fill="rgb(var(--paper))" /></>
  else if (id === 'physical') glyph = <><path d="M-8 6H8V9H-8ZM-5 5L-3-3L0-4L2-1L0 5ZM-1-5L5-8L7-6L1-2ZM5-8L9-7L8-4L5-5ZM6-3L9-2L7 1L4 0Z" /><circle cx="-2" cy="-4" r="2.7" /><circle cx="-2" cy="-4" r="1" fill="rgb(var(--paper))" /></>
  else if (id === 'enterprise') glyph = <><rect x="-7" y="-4" width="14" height="11" rx="1.2" /><path d="M-3-4V-7H3V-4H1V-5H-1V-4Z" /><rect x="-7" y="-0.7" width="14" height="1.4" fill="rgb(var(--paper))" /></>
  else if (id === 'consumer') glyph = <SparkGlyph />
  else glyph = <ComputerGlyph />
  return <g data-domain-glyph={id}><FlatGlyph scale={MAP_GLYPH_SCALE}>{glyph}</FlatGlyph></g>
}

function PanoramaCanvas({ selectedDomain, onEnterMap, onHover }: { selectedDomain?: string | null; onEnterMap?: (id: PanoramaTarget) => void; onHover: (id: string | null) => void }) {
  const branches: SketchFlow[] = [
    { from: 'capability', to: 'compute', d: 'M24 24H30V46H50V52' },
    { from: 'capability', to: 'science', d: 'M56 14H62V52H66' },
    { from: 'capability', to: 'physical', d: 'M88 28H92V46H66V52' },
    { from: 'capability', to: 'enterprise', d: 'M82 72V70H66V65' },
    { from: 'capability', to: 'consumer', d: 'M48 83V76H50V65' },
    { from: 'capability', to: 'frontier', d: 'M17 71V70H34V65' },
  ]
  return (
    <svg viewBox="0 0 100 120" role="group" aria-label="选择领域进入专业地图" onMouseLeave={() => onHover(null)}>
      <FlowPaths flows={branches} focusId="" hoverId={null} markerId="panorama" arrows={false} />
      <g transform="translate(50 58)" className="proto-capability-spine">
        <path d="M-16-6H16M-16 7H16" stroke="rgb(var(--ink))" strokeWidth="0.28" opacity="0.7" />
        <text textAnchor="middle" y="0" className="proto-node-name" fontSize="3.15" fontWeight="700">模型与智能能力</text>
        <text textAnchor="middle" y="3.5" className="proto-node-en" fontSize="1.5">SHARED CAPABILITY SPINE</text>
      </g>
      {PANORAMA_NODES.filter((node) => node.target).map((node) => (
        <SketchNodeFrame
          key={node.id}
          node={node}
          active={node.target === selectedDomain}
          dimmed={false}
          onSelect={() => onEnterMap?.(node.target!)}
          onHover={onHover}
        >
          <DomainGlyph id={node.id} />
          <NodeLabel node={node} y={9.5} />
        </SketchNodeFrame>
      ))}
    </svg>
  )
}

function EnterpriseGlyph({ id }: { id: string }) {
  let glyph: React.ReactNode
  if (id === 'workflow') glyph = <path d="M-6-5H6V-3H-6ZM-6-1H6V1H-6ZM-6 3H3V5H-6Z" />
  else if (id === 'agent') glyph = <ChipGlyph />
  else if (id === 'permission') glyph = <LockGlyph />
  else if (id === 'outcome') glyph = <><circle r="7" /><path d="M-3 0L-1 3L4-3" fill="none" stroke="rgb(var(--paper))" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></>
  else if (id === 'finance-law') glyph = <path d="M-1-8H1V6H6V8H-6V6H-1ZM-8-6H8V-4H-8ZM-6-3L-9 2Q-6 6-3 2ZM6-3L3 2Q6 6 9 2Z" />
  else if (id === 'health-industry') glyph = <><rect x="-7" y="-7" width="14" height="14" rx="1.8" /><path d="M-1-4H1V-1H4V1H1V4H-1V1H-4V-1H-1Z" fill="rgb(var(--paper))" /></>
  else glyph = <path d="M-8-3L0-8L8-3ZM-7-1H7V1H-7ZM-6 2H-3V7H-6ZM-1.5 2H1.5V7H-1.5ZM3 2H6V7H3ZM-8 7H8V9H-8Z" />
  return <FlatGlyph scale={MAP_GLYPH_SCALE}>{glyph}</FlatGlyph>
}

const ENTERPRISE_FLOWS: SketchFlow[] = [
  { from: 'agent', to: 'workflow', d: 'M24 22H33V43H38' },
  { from: 'permission', to: 'workflow', d: 'M24 51H38' },
  { from: 'workflow', to: 'finance-law', d: 'M58 43H66V20H72' },
  { from: 'workflow', to: 'health-industry', d: 'M58 50H72' },
  { from: 'workflow', to: 'public-office', d: 'M58 59H66V79H72' },
  { from: 'finance-law', to: 'outcome', d: 'M86 27V89H58V95' },
  { from: 'health-industry', to: 'outcome', d: 'M79 56V89H58' },
  { from: 'public-office', to: 'outcome', d: 'M79 86V89H58' },
  { from: 'outcome', to: 'workflow', d: 'M43 95V69H44V61', dashed: true },
]

function EnterpriseCanvas(props: ProfessionalCanvasProps) {
  const { nodes, edges, activeId, hoverId, onSelect, onHover } = props
  const focusId = hoverId ?? activeId
  const linked = linkedNodeIds(edges, nodes, focusId)
  return (
    <svg viewBox="0 0 100 120" role="group" aria-label="选择工作流位置查看说明" onMouseLeave={() => onHover(null)}>
      <ArrowDefs id="enterprise" />
      <path d="M7 13V104M7 104H94" fill="none" stroke="rgb(var(--ink-3))" strokeWidth="0.18" opacity="0.25" />
      <FlowPaths flows={ENTERPRISE_FLOWS} focusId={focusId} hoverId={hoverId === activeId ? null : hoverId} markerId="enterprise" />
      {nodes.map((node) => (
        <SketchNodeFrame key={node.id} node={node} active={node.id === activeId} dimmed={hoverId !== null && hoverId !== activeId && !linked.has(node.id)} onSelect={() => onSelect(node.id)} onHover={onHover}>
          <EnterpriseGlyph id={node.id} />
          <NodeLabel node={node} y={node.id === 'workflow' ? 11 : 8.5} />
        </SketchNodeFrame>
      ))}
    </svg>
  )
}

function ConsumerGlyph({ id }: { id: string }) {
  let glyph: React.ReactNode
  if (id === 'user') glyph = <><circle cx="-3" cy="-3" r="3" /><circle cx="4" cy="-2" r="2.4" /><path d="M-8 8V4C-8-1 2-1 2 4V8ZM3 8V4C3 0 9 0 9 4V8Z" /></>
  else if (id === 'phone') glyph = <><rect x="-5" y="-9" width="10" height="18" rx="1.5" /><rect x="-2" y="5" width="4" height="1" fill="rgb(var(--paper))" /></>
  else if (id === 'glasses') glyph = <><rect x="-9" y="-3" width="7" height="6" rx="1.4" /><rect x="2" y="-3" width="7" height="6" rx="1.4" /><path d="M-2-1H2V1H-2ZM-11-2H-9V0H-11ZM9-2H11V0H9Z" /></>
  else if (id === 'generation') glyph = <SparkGlyph />
  else if (id === 'platform') glyph = <><path d="M-7-6H7V-3H-7ZM-7-1H7V2H-7ZM-7 4H7V7H-7Z" /><path d="M-3-6H-1V-3H-3ZM2-1H4V2H2ZM-1 4H1V7H-1Z" fill="rgb(var(--paper))" /></>
  else if (id === 'entertainment') glyph = <><rect x="-8" y="-6" width="16" height="12" rx="1.8" /><path d="M-2-3L4 0L-2 3Z" fill="rgb(var(--paper))" /></>
  else glyph = <path d="M-8-2H-4L4-7V7L-4 2H-8ZM-4 3L-1 8H-4L-6 3ZM6-3H9V-1H6ZM6 1H9V3H6Z" />
  return <FlatGlyph scale={MAP_GLYPH_SCALE}>{glyph}</FlatGlyph>
}

const CONSUMER_FLOWS: SketchFlow[] = [
  { from: 'phone', to: 'glasses', d: 'M22 33H28V15H40' },
  { from: 'glasses', to: 'generation', d: 'M52 15H64V29H74' },
  { from: 'generation', to: 'platform', d: 'M86 29H92V70H89' },
  { from: 'platform', to: 'entertainment', d: 'M77 70H68V95H60' },
  { from: 'entertainment', to: 'marketing', d: 'M48 95H30V77H24' },
  { from: 'marketing', to: 'phone', d: 'M12 77H7V33H11' },
]

function ConsumerCanvas(props: ProfessionalCanvasProps) {
  const { nodes, edges, activeId, hoverId, onSelect, onHover } = props
  const focusId = hoverId ?? activeId
  const linked = linkedNodeIds(edges, nodes, focusId)
  const flows = CONSUMER_FLOWS.map((flow) => focusId === 'user' ? { ...flow, from: 'user' } : flow)
  return (
    <svg viewBox="0 0 100 120" role="group" aria-label="选择消费生态位置查看说明" onMouseLeave={() => onHover(null)}>
      <ArrowDefs id="consumer" />
      <FlowPaths flows={flows} focusId={focusId} hoverId={hoverId === activeId ? null : hoverId} markerId="consumer" />
      {nodes.map((node) => (
        <SketchNodeFrame key={node.id} node={node} active={node.id === activeId} dimmed={hoverId !== null && hoverId !== activeId && !linked.has(node.id)} onSelect={() => onSelect(node.id)} onHover={onHover}>
          <ConsumerGlyph id={node.id} />
          <NodeLabel node={node} y={node.id === 'user' ? 10.5 : 8.5} />
        </SketchNodeFrame>
      ))}
    </svg>
  )
}

function FrontierGlyph({ id }: { id: string }) {
  let glyph: React.ReactNode
  if (id === 'frontier') glyph = <ComputerGlyph />
  else if (id === 'quantum') glyph = <><g fill="none" stroke="currentColor" strokeWidth="1.5"><ellipse rx="8" ry="3" transform="rotate(35)" /><ellipse rx="8" ry="3" transform="rotate(-35)" /></g><circle r="1.7" /></>
  else if (id === 'control') glyph = <path d="M-1-9H1V9H-1ZM-8-5L-7-7L8 5L7 7ZM-8 5L7-7L8-5L-7 7ZM-4-7L-2-9L0-7L2-9L4-7L1-5H-1ZM-4 7L-1 5H1L4 7L2 9L0 7L-2 9Z" />
  else if (id === 'communication') glyph = <><path d="M-9-2A13 13 0 0 1 9-2L7 0A10 10 0 0 0-7 0ZM-6 2A9 9 0 0 1 6 2L4 4A6 6 0 0 0-4 4ZM-3 6A5 5 0 0 1 3 6L0 10Z" /></>
  else if (id === 'pqc') glyph = <LockGlyph />
  else if (id === 'security') glyph = <><path d="M0-9L7-6V0C7 5 3 8 0 9C-3 8-7 5-7 0V-6Z" /><path d="M-3 0L-1 3L4-3" fill="none" stroke="rgb(var(--paper))" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></>
  else glyph = <><path d="M-7 8V-2C-7-9 4-10 7-3V1L4 3V8Z" /><path d="M-4 0H-2L0-3L2 3L4 0" fill="none" stroke="rgb(var(--paper))" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></>
  return <FlatGlyph scale={MAP_GLYPH_SCALE}>{glyph}</FlatGlyph>
}

const FRONTIER_FLOWS: SketchFlow[] = [
  { from: 'frontier', to: 'quantum', d: 'M17 56H25V20H30' },
  { from: 'quantum', to: 'control', d: 'M37 27V39' },
  { from: 'frontier', to: 'communication', d: 'M17 60H25V82H28' },
  { from: 'frontier', to: 'pqc', d: 'M17 62H52V84H58' },
  { from: 'frontier', to: 'security', d: 'M18 58H74V54H77' },
  { from: 'pqc', to: 'security', d: 'M71 84H84V61' },
  { from: 'frontier', to: 'bci', d: 'M17 54H55V20H74', dashed: true },
]

function FrontierCanvas(props: ProfessionalCanvasProps) {
  const { nodes, edges, activeId, hoverId, onSelect, onHover } = props
  const focusId = hoverId ?? activeId
  const linked = linkedNodeIds(edges, nodes, focusId)
  return (
    <svg viewBox="0 0 100 120" role="group" aria-label="选择前沿技术路线查看说明" onMouseLeave={() => onHover(null)}>
      <ArrowDefs id="frontier" />
      <FlowPaths flows={FRONTIER_FLOWS} focusId={focusId} hoverId={hoverId === activeId ? null : hoverId} markerId="frontier" />
      {nodes.map((node) => (
        <SketchNodeFrame key={node.id} node={node} active={node.id === activeId} dimmed={hoverId !== null && hoverId !== activeId && !linked.has(node.id)} onSelect={() => onSelect(node.id)} onHover={onHover}>
          <FrontierGlyph id={node.id} />
          <NodeLabel node={node} y={8.5} showRole={node.id !== 'frontier'} />
        </SketchNodeFrame>
      ))}
    </svg>
  )
}

function PanoramaArchive({ selectedDomain, onEnterMap }: {
  selectedDomain?: string | null
  onEnterMap?: (id: PanoramaTarget) => void
}) {
  const selected = selectedDomain && selectedDomain !== 'map-00' ? mapDefinition(selectedDomain as PanoramaTarget) : undefined
  return (
    <aside className="proto-archive proto-sketch-archive" aria-label="全景阅读说明">
      <div className="proto-archive__topline"><span>MAP 00 / NAVIGATION</span><span>关系总览</span></div>
      <h2>{selected?.name ?? 'AI 产业全景'}</h2>
      <span className="proto-archive__en">{selected?.en ?? 'ATLAS, NOT ANOTHER DATABASE'}</span>
      <section className="proto-archive__judgment">
        <span className="proto-label">先整体，后深入</span>
        <p>{selected ? '你正从这个专业视角返回。全景只保留它与其他产业的相对位置。' : '全景负责建立空间位置，再把阅读交给专业地图。'}</p>
      </section>
      <section className="proto-archive__section">
        <span className="proto-label">{selected ? '当前领域' : '如何使用'}</span>
        <p className="proto-archive__body">{selected?.definition ?? '点击六个领域之一，在同一画布中进入对应关系网络。中央模型能力只表达共享依赖，不单独成为第七个专业分类。'}</p>
      </section>
      <section className="proto-archive__section">
        <span className="proto-label">关系边界</span>
        <p className="proto-archive__body">连线表示技术依赖、能力支撑与交叉关系，不代表产业之间只有单向价值传导。</p>
      </section>
      {selected && selectedDomain && (
        <button className="proto-sketch-enter" type="button" onClick={() => onEnterMap?.(selectedDomain as PanoramaTarget)}>
          重新进入 {selected.name} <span>→</span>
        </button>
      )}
    </aside>
  )
}

function ProfessionalArchive({ mapId, node, definition }: {
  mapId: ProfessionalSketchMap
  node: SketchNode
  definition: SketchDefinition
}) {
  const chains = chainsForMap(mapId)
  return (
    <aside className="proto-archive proto-sketch-archive" aria-live="polite" aria-label={`${node.label}结构说明`}>
      <div className="proto-archive__topline"><span>{mapDefinition(mapId)?.no} / STRUCTURE SKETCH</span><span>非正式节点</span></div>
      <h2>{node.label}</h2>
      <span className="proto-archive__en">{node.en}</span>
      <section className="proto-archive__judgment">
        <span className="proto-label">核心判断</span>
        <p>{definition.judgment}</p>
      </section>
      <section className="proto-archive__section">
        <span className="proto-label">在哪里</span>
        <p className="proto-archive__body">{node.role}。它在这里只承担结构定位，帮助验收不同产业是否应当使用不同的组织方式。</p>
      </section>
      <section className="proto-archive__section">
        <span className="proto-label">当前边界</span>
        <p className="proto-archive__body">这是结构示意，不是新增产业档案。规模、成熟度、价值捕获、公司与事件均保持未评，不能由这张示意图推断。</p>
      </section>
      <details className="proto-archive__more">
        <summary>研究链与验证口径 <span>＋</span></summary>
        <div className="proto-sketch-chains">
          {chains.map((chain) => (
            <article key={chain.id}>
              <strong>{chain.id} · {chain.name}</strong>
              <p>{chain.logic}</p>
              <small>验证：{chain.verification.join(' · ')}</small>
              <small>检索锚点：{chain.anchors.join(' · ')}</small>
            </article>
          ))}
        </div>
      </details>
    </aside>
  )
}

export function StructureSketch({ mapId, selectedDomain, onEnterMap }: {
  mapId: 'map-00' | ProfessionalSketchMap
  selectedDomain?: string | null
  onEnterMap?: (id: PanoramaTarget) => void
}) {
  const panorama = mapId === 'map-00'
  const definition = panorama ? undefined : PROFESSIONAL_SKETCHES[mapId]
  const nodes = panorama ? PANORAMA_NODES : definition!.nodes
  const [activeId, setActiveId] = useState(nodes[0]?.id ?? '')
  const [hoverId, setHoverId] = useState<string | null>(null)

  const active = nodes.find((node) => node.id === activeId) ?? nodes[0]
  const info = MAP_INFO[mapId]

  return (
    <div className={`proto-map-grid proto-structure-grid proto-structure-grid--${mapId}`}>
      <section className="proto-map-stage" aria-label={panorama ? 'AI 产业全景关系示意' : `${mapDefinition(mapId)?.name}结构示意`}>
        <div className={`proto-map-canvas proto-map-canvas--${mapId}`}>
          <MapCanvasTop
            root={panorama ? 'AI 产业全景' : mapDefinition(mapId)?.name ?? ''}
            note={panorama ? '六个专业视角共享同一产业世界' : definition!.canvasNote}
            direction={info.direction}
            infoTitle={info.title}
            infoParagraphs={info.paragraphs}
            infoClosing={info.closing}
          />
          {panorama ? (
            <PanoramaCanvas selectedDomain={selectedDomain} onEnterMap={onEnterMap} onHover={setHoverId} />
          ) : mapId === 'map-04' ? (
            <EnterpriseCanvas nodes={nodes} edges={definition!.edges} activeId={activeId} hoverId={hoverId} onSelect={setActiveId} onHover={setHoverId} />
          ) : mapId === 'map-05' ? (
            <ConsumerCanvas nodes={nodes} edges={definition!.edges} activeId={activeId} hoverId={hoverId} onSelect={setActiveId} onHover={setHoverId} />
          ) : (
            <FrontierCanvas nodes={nodes} edges={definition!.edges} activeId={activeId} hoverId={hoverId} onSelect={setActiveId} onHover={setHoverId} />
          )}
        </div>
        <MapLegend variant={panorama ? 'panorama' : 'sketch'} />
        <div className="proto-map-reading">
          <span className="proto-label">{panorama ? '全景读法' : '结构读法'}</span>
          <p>{panorama ? '全景不堆叠所有节点。先选择产业世界，再进入对应的关系网络与节点档案。' : definition!.reading}</p>
          <p className="proto-map-reading__boundary">{panorama ? '示意关系不代表单向依赖；选择领域后仍可返回此处。' : '本视角只验证信息组织方式；正式节点、关系与指标仍需独立研究审核。'}</p>
        </div>
      </section>
      {panorama
        ? <PanoramaArchive selectedDomain={selectedDomain} onEnterMap={onEnterMap} />
        : active && <ProfessionalArchive mapId={mapId as ProfessionalSketchMap} node={active} definition={definition!} />}
    </div>
  )
}
