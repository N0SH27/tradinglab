import { useMemo, useState } from 'react'
import type { CandidateMap, IndustryNode, MapProjection } from '../types.ts'
import { nodeById, projectionsForMap, relationshipsForMap } from '../data/registry.ts'
import { mapClassification } from '../data/classification.ts'
import { chainsForMap } from '../data/concept-framework.ts'
import { NodeArchive } from './NodeArchive.tsx'
import { MapCanvasTop, MapLegend } from './MapChrome.tsx'
import { MAP_GLYPH_SCALE, MAP_NODE_RADII } from '../constants.ts'
import { GearGlyph } from './StructureSketch.tsx'

type Entry = { projection: MapProjection; node: IndustryNode }
type ResearchMapId = 'map-02' | 'map-03'

const PHYSICAL_SCENE_IDS = new Set(['industrial-robot', 'humanoid-robot', 'robotaxi', 'drone-operations'])

const RESEARCH_POSITIONS: Record<ResearchMapId, Record<string, { x: number; y: number }>> = {
  'map-02': {
    'scientific-compute': { x: 12, y: 46 },
    'protein-structure-prediction': { x: 36, y: 18 },
    'target-and-drug-discovery': { x: 70, y: 18 },
    'self-driving-lab': { x: 39, y: 47 },
    'experiment-validation': { x: 72, y: 47 },
    'clinical-validation': { x: 72, y: 75 },
    'proof-generation': { x: 40, y: 78 },
    'formal-verification': { x: 15, y: 84 },
    gpu: { x: 41, y: 105 }, cloud: { x: 58, y: 105 }, power: { x: 75, y: 105 },
  },
  'map-03': {
    'industrial-robot': { x: 18, y: 20 },
    'humanoid-robot': { x: 50, y: 20 },
    robotaxi: { x: 82, y: 20 },
    'robot-vla': { x: 20, y: 48 },
    'actuator-and-dexterous-hand': { x: 50, y: 48 },
    'drone-operations': { x: 82, y: 49 },
    'real-world-data-loop': { x: 20, y: 76 },
    gpu: { x: 42, y: 102 }, cloud: { x: 60, y: 102 }, power: { x: 78, y: 102 },
  },
}

const RESEARCH_FLOW_PATHS: Record<ResearchMapId, Record<string, string>> = {
  'map-02': {
    'as-gpu-enables-compute': 'M41 100V96H5V46H8',
    'as-cloud-enables-compute': 'M58 100V98H7V50H8',
    'as-compute-enables-protein': 'M15 43H24V18H31',
    'as-protein-enables-discovery': 'M41 18H65',
    'as-discovery-needs-experiment': 'M70 23H72V42',
    'as-experiment-enables-clinical': 'M72 52V70',
    'as-sdl-enables-experiment': 'M44 47H67',
    'as-compute-enables-proof': 'M15 49H27V78H35',
    'as-proof-needs-formal': 'M35 78H24V84H20',
    'shared-cloud-needs-power': 'M63 105H70',
  },
  'map-03': {
    'pa-industrial-shares-humanoid': 'M23 20H45',
    'pa-vla-enables-humanoid': 'M24 45L46 23',
    'pa-humanoid-needs-actuation': 'M50 25V43',
    'pa-data-enables-vla': 'M20 71V53',
    'pa-vla-enables-robotaxi': 'M24 45L77 22',
    'pa-vla-enables-drone': 'M25 49H77',
    'pa-gpu-enables-vla': 'M40 98L23 53',
    'pa-cloud-enables-data': 'M57 98L23 77',
    'shared-cloud-needs-power': 'M65 102H73',
  },
}

const RESEARCH_INFO: Record<ResearchMapId, { direction: string; title: string; paragraphs: [string, string]; closing: string }> = {
  'map-02': {
    direction: '假设 ↓ 验证', title: '两条路径，共用同一计算底座',
    paragraphs: [
      '生命科学从科研计算、结构预测和药物发现，穿过实验与临床；数理研究从证明生成进入形式化核验。自驱动实验室连接模型与现实验证。',
      '阴阳、转换中与估值描边尚未在本图定标。虚线小节点沿用 MAP 01 身份，节点大小只表示研究层级，不用论文数替代产业规模。',
    ],
    closing: '生成不是结论，验证才形成证据。',
  },
  'map-03': {
    direction: '资源 ↓ 场景', title: '按层阅读物理世界，不合并成熟度',
    paragraphs: [
      '这张地图按共享资源、真实数据、横向能力、物理执行和场景本体分层；各层可以共享供应链，但不共享同一个成熟阶段。',
      '阴阳与估值在本图尚未定标。虚线小节点沿用 MAP 01 身份，节点大小只表示研究层级，不能据此推断市场权重。',
    ],
    closing: '本体可以相似，兑现必须分别验证。',
  },
}

function CandidateNode({ mapId, entry, active, linked, dimmed, onSelect, onHover }: {
  mapId: ResearchMapId
  entry: Entry
  active: boolean
  linked: boolean
  dimmed: boolean
  onSelect: () => void
  onHover: (id: string | null) => void
}) {
  const { node, projection } = entry
  const r = MAP_NODE_RADII[projection.size]
  const labelY = active ? r + 5.2 : r + 3.8
  const shared = Boolean(node.legacy)
  const physicalScene = mapId === 'map-03' && PHYSICAL_SCENE_IDS.has(node.id)
  const verification = mapId === 'map-02' && ['experiment-validation', 'clinical-validation', 'formal-verification'].includes(node.id)
  const fill = active ? 'rgb(var(--cinnabar))' : 'rgb(var(--paper))'
  const stroke = active ? 'rgb(var(--cinnabar))' : shared ? 'rgb(var(--ink-3))' : 'rgb(var(--ink))'
  return (
    <g
      transform={`translate(${projection.x}, ${projection.y})`}
      className={`proto-node${active ? ' is-active' : ''}${dimmed ? ' is-dimmed' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={`${node.name}，${shared ? 'MAP 01 共享身份' : '候选研究节点'}`}
      aria-pressed={active}
      onClick={onSelect}
      onMouseEnter={() => onHover(node.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onHover(node.id)}
      onBlur={() => onHover(null)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onSelect()
        }
      }}
    >
      <title>{node.name} · {projection.role}</title>
      <circle r={r + 3.7} fill="transparent" />
      {active && <circle r={r + 1.8} fill="none" stroke="rgb(var(--cinnabar))" strokeWidth="0.24" strokeDasharray="1.1 0.9" />}
      {shared ? (
        <circle data-shared-resource="true" r={r} fill={fill} stroke={stroke} strokeWidth="0.24" strokeDasharray={active ? 'none' : '0.65 0.85'} />
      ) : mapId === 'map-02' ? (
        <>
          <path d={`M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z`} fill={fill} stroke={stroke} strokeWidth="0.3" />
          {verification && <path d="M-1.5 0L-0.3 1.2L1.8-1.2" fill="none" stroke={active ? 'rgb(var(--paper))' : 'rgb(var(--ink))'} strokeWidth="0.35" />}
        </>
      ) : physicalScene ? (
        <g data-physical-scene="true" transform={`scale(${MAP_GLYPH_SCALE})`} fill="currentColor" color={active ? 'rgb(var(--cinnabar))' : 'rgb(var(--ink))'}>
          <GearGlyph />
        </g>
      ) : (
        <>
          <rect x={-r * 1.15} y={-r * 0.76} width={r * 2.3} height={r * 1.52} rx="0.6" fill={fill} stroke={stroke} strokeWidth="0.3" />
          <path d={`M${-r * 0.55} 0H${r * 0.55}`} stroke={active ? 'rgb(var(--paper))' : 'rgb(var(--ink-3))'} strokeWidth="0.25" />
        </>
      )}
      <text
        y={labelY}
        textAnchor="middle"
        className="proto-node-name"
        fontSize={projection.size === 3 ? 3.15 : projection.size === 2 ? 2.8 : 2.45}
        fontWeight={projection.size === 3 ? 700 : 500}
        fill={active ? 'rgb(var(--cinnabar))' : linked ? 'rgb(var(--ink))' : 'rgb(var(--ink-2))'}
      >
        {node.name}
      </text>
      <text y={labelY + 3} textAnchor="middle" className="proto-node-en" fontSize="1.5" fill="rgb(var(--ink-3))">
        {node.en.toUpperCase()}
      </text>
      {shared && (
        <text y={-r - 2.1} textAnchor="middle" fontSize="1.4" fill="rgb(var(--ink-3))" className="proto-node-shared">
          MAP 01 共享
        </text>
      )}
    </g>
  )
}

function ResearchArrowDefs() {
  return (
    <defs>
      <marker id="research-arrow" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0L6 3L0 6Z" fill="rgb(var(--ink-3))" />
      </marker>
      <marker id="research-arrow-active" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
        <path d="M0 0L6 3L0 6Z" fill="rgb(var(--cinnabar))" />
      </marker>
    </defs>
  )
}

export function ResearchMap({ map, initialNodeId }: { map: CandidateMap; initialNodeId?: string }) {
  const entries = useMemo(() => projectionsForMap(map.id).flatMap((projection) => {
    const node = nodeById(projection.nodeId)
    if (!node) return []
    const position = RESEARCH_POSITIONS[map.id][node.id]
    return [{ projection: position ? { ...projection, ...position } : projection, node }]
  }), [map.id])
  const relationships = useMemo(() => relationshipsForMap(map.id), [map.id])
  const chains = useMemo(() => chainsForMap(map.id).filter((chain) => chain.nodeIds.length > 0), [map.id])
  const classification = mapClassification(map.id)
  const firstId = entries[0]?.node.id ?? ''
  const [activeId, setActiveId] = useState(entries.some((entry) => entry.node.id === initialNodeId) ? initialNodeId! : firstId)
  const [activeChainId, setActiveChainId] = useState('all')
  const [hoverId, setHoverId] = useState<string | null>(null)

  const active = entries.find((entry) => entry.node.id === activeId) ?? entries[0]
  const activeChain = chains.find((chain) => chain.id === activeChainId)
  const chainNodeIds = activeChain ? new Set(activeChain.nodeIds) : null
  const focusId = hoverId ?? activeId
  const linkedIds = new Set(relationships.filter((relationship) => relationship.fromNodeId === focusId || relationship.toNodeId === focusId).flatMap((relationship) => [relationship.fromNodeId, relationship.toNodeId]))
  const byId = new Map(entries.map((entry) => [entry.node.id, entry]))
  const info = RESEARCH_INFO[map.id]

  if (!active) return null

  const selectChain = (chainId: string) => {
    setActiveChainId(chainId)
    const chain = chains.find((item) => item.id === chainId)
    if (!chain || chain.nodeIds.includes(activeId)) return
    const next = entries.find((entry) => chain.nodeIds.includes(entry.node.id))
    if (next) setActiveId(next.node.id)
  }

  return (
    <section className="proto-map-page" aria-label={`${map.name}地图与节点说明`}>
      <div className={`proto-map-grid proto-research-grid proto-research-grid--${map.id}`}>
        <section className="proto-map-stage" aria-label={`${map.name}结构候选图`}>
          <div className="proto-chain-lens" aria-label="按产业链聚焦地图">
            <span>链条聚焦</span>
            <button type="button" aria-pressed={activeChainId === 'all'} onClick={() => selectChain('all')}>全图</button>
            {chains.map((chain) => (
              <button key={chain.id} type="button" aria-pressed={activeChainId === chain.id} onClick={() => selectChain(chain.id)}>
                <small>{chain.id}</small>{map.id === 'map-03' ? chain.name.split(' · ')[0] : chain.id === 'C14' ? '生命科学' : '数理与科研'}
              </button>
            ))}
          </div>

          <div className={`proto-map-canvas proto-map-canvas--${map.id}`}>
            <MapCanvasTop
              root={map.name}
              note={map.canvasNote}
              direction={info.direction}
              infoTitle={info.title}
              infoParagraphs={info.paragraphs}
              infoClosing={info.closing}
            />
            <svg viewBox="0 0 100 120" role="group" aria-label={`${map.name}，可选择节点`} onMouseLeave={() => setHoverId(null)}>
              <ResearchArrowDefs />
              {map.id === 'map-03' && (
                <g className="proto-map-tiers" aria-hidden="true">
                  <path d="M4 34H96M4 63H96M4 90H96" />
                  <text x="4" y="6">场景 / 本体</text>
                  <text x="4" y="39">能力 / 执行</text>
                  <text x="4" y="69">数据闭环</text>
                  <text x="4" y="96">共享资源</text>
                </g>
              )}
              {relationships.map((relationship) => {
                const from = byId.get(relationship.fromNodeId)
                const to = byId.get(relationship.toNodeId)
                if (!from || !to) return null
                const focused = relationship.fromNodeId === focusId || relationship.toNodeId === focusId
                const dim = hoverId !== null && !focused
                const chainDim = chainNodeIds !== null && (!chainNodeIds.has(relationship.fromNodeId) || !chainNodeIds.has(relationship.toNodeId))
                return (
                  <path
                    key={relationship.id}
                    d={RESEARCH_FLOW_PATHS[map.id][relationship.id]}
                    fill="none"
                    stroke={focused && !chainDim ? 'rgb(var(--cinnabar))' : 'rgb(var(--ink))'}
                    strokeWidth={focused && !chainDim ? 0.34 : 0.2}
                    opacity={chainDim ? 0.05 : dim ? 0.1 : focused ? 0.8 : 0.28}
                    markerEnd={relationship.direction === 'directed' ? `url(#research-arrow${focused && !chainDim ? '-active' : ''})` : undefined}
                  />
                )
              })}
              {[...entries].sort((a, b) => a.projection.size - b.projection.size).map((entry) => (
                <CandidateNode
                  key={entry.node.id}
                  mapId={map.id}
                  entry={entry}
                  active={entry.node.id === activeId}
                  linked={linkedIds.has(entry.node.id) && entry.node.id !== focusId}
                  dimmed={chainNodeIds !== null && !chainNodeIds.has(entry.node.id)}
                  onSelect={() => setActiveId(entry.node.id)}
                  onHover={setHoverId}
                />
              ))}
            </svg>
          </div>
          <MapLegend variant="candidate" shared />

          <div className="proto-map-reading" aria-live="polite">
            <span className="proto-label">{activeChain ? `${activeChain.id} · 核心逻辑串联` : '地图读法 · 先位置，后价值'}</span>
            <p>{activeChain?.logic ?? classification?.framework}</p>
            {activeChain ? (
              <>
                <p className="proto-map-reading__anchors"><strong>概念锚点</strong>{activeChain.anchors.join(' · ')}</p>
                <p className="proto-map-reading__checks"><strong>验证指标</strong>{activeChain.verification.join(' · ')}</p>
                {activeChain.note && <p className="proto-map-reading__boundary">{activeChain.note}</p>}
              </>
            ) : (
              <p className="proto-map-reading__boundary">{classification?.caution}</p>
            )}
          </div>
        </section>

        <NodeArchive node={active.node} mapId={map.id} onSelect={setActiveId} />
      </div>
    </section>
  )
}
