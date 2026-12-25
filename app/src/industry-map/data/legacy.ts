import { INDUSTRY_MAP, MAP_EDGES } from '../../data/domains/map.ts'
import type { IndustryNode, LegacyMapEdge, MapProjection } from '../types.ts'

const kindFor = (id: string): IndustryNode['kind'] => {
  if (id === 'power') return 'resource'
  if (id === 'app' || id === 'token') return 'product'
  if (id === 'cloud') return 'capability'
  return 'industry'
}

/**
 * 旁路适配，不复制旧节点事实源。legacy 始终指向正式 map.ts 中的原对象，
 * 因此 observation、阴阳、估值、坐标与关联命题不会被重写。
 */
export const LEGACY_NODES: IndustryNode[] = INDUSTRY_MAP.nodes.map((node) => ({
  id: node.id,
  name: node.name,
  en: node.en,
  kind: kindFor(node.id),
  definition: `${node.stage}；${node.penetration}`,
  coreJudgment: node.observation,
  maturityEvidenceIds: [],
  valueCapture: '沿用 MAP 01 原始研究档案，本适配器不另建价值结论。',
  valueEvidence: node.stageFocus,
  thesisIds: node.theses,
  observationIds: [],
  legacy: node,
}))

export const LEGACY_PROJECTIONS: MapProjection[] = INDUSTRY_MAP.nodes.map((node) => ({
  mapId: 'map-01',
  nodeId: node.id,
  role: node.stage,
  x: node.x,
  y: node.y,
  size: node.size as 1 | 2 | 3,
  status: 'published',
}))

export const LEGACY_EDGES: LegacyMapEdge[] = MAP_EDGES.map(([from, to], index) => ({
  id: `legacy-map-01-${String(index + 1).padStart(2, '0')}`,
  kind: 'legacy-map-01-edge',
  nodeIds: [from, to],
  direction: 'undirected',
  status: 'published',
}))

export const legacyNodeById = new Map(LEGACY_NODES.map((node) => [node.id, node]))
export { INDUSTRY_MAP, MAP_EDGES }
