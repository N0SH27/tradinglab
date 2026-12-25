import type { IndustryEvent, IndustryNode, IndustryRelationship, MapId, MapProjection, MetricObservation } from '../types.ts'
import { LEGACY_EDGES, LEGACY_NODES, LEGACY_PROJECTIONS } from './legacy.ts'
import { AI_SCIENCE_EVENTS, AI_SCIENCE_MAP, AI_SCIENCE_METRICS, AI_SCIENCE_NODES, AI_SCIENCE_PROJECTIONS, AI_SCIENCE_RELATIONSHIPS } from './ai-science.ts'
import { PHYSICAL_AI_EVENTS, PHYSICAL_AI_MAP, PHYSICAL_AI_METRICS, PHYSICAL_AI_NODES, PHYSICAL_AI_PROJECTIONS, PHYSICAL_AI_RELATIONSHIPS } from './physical-ai.ts'

export const MAP_DEFINITIONS: Array<{
  id: MapId
  no: string
  name: string
  en: string
  definition: string
  href?: string
}> = [
  { id: 'map-01', no: '01', name: 'AI 基础设施与算力', en: 'INFRASTRUCTURE & COMPUTE', definition: '保留现有阴阳、估值、时代标尺与全部研究日志。', href: '#/map' },
  { id: 'map-02', no: '02', name: 'AI for Science', en: 'SCIENCE & VERIFICATION', definition: '从科学数据与模型，穿过实验、临床或形式化验证。', href: '#/map?map=map-02' },
  { id: 'map-03', no: '03', name: 'Physical AI', en: 'EMBODIED & AUTONOMOUS SYSTEMS', definition: '成熟自动化、通用机器人与区域自主系统分层观察。', href: '#/map?map=map-03' },
  { id: 'map-04', no: '04', name: 'AI 企业与专业应用', en: 'ENTERPRISE & PROFESSIONAL', definition: '等工作流、付费、权限与财务证据形成闭环后建设。' },
  { id: 'map-05', no: '05', name: 'AI 消费与内容生态', en: 'CONSUMER & CONTENT', definition: '等活跃、付费、留存与新增利润证据形成闭环后建设。' },
  { id: 'map-06', no: '06', name: '前沿计算与安全', en: 'FRONTIER & SECURITY', definition: '量子、PQC 与 AI 安全保持独立边界，后续逐项审核。' },
]

export const INDUSTRY_NODES: IndustryNode[] = [
  ...LEGACY_NODES,
  ...PHYSICAL_AI_NODES,
  ...AI_SCIENCE_NODES,
]

export const MAP_PROJECTIONS: MapProjection[] = [
  ...LEGACY_PROJECTIONS,
  ...PHYSICAL_AI_PROJECTIONS,
  ...AI_SCIENCE_PROJECTIONS,
]

export const INDUSTRY_RELATIONSHIPS: IndustryRelationship[] = [
  ...PHYSICAL_AI_RELATIONSHIPS,
  ...AI_SCIENCE_RELATIONSHIPS,
]

export const METRIC_OBSERVATIONS: MetricObservation[] = [
  ...PHYSICAL_AI_METRICS,
  ...AI_SCIENCE_METRICS,
]

export const INDUSTRY_EVENTS: IndustryEvent[] = [
  ...PHYSICAL_AI_EVENTS,
  ...AI_SCIENCE_EVENTS,
]

export const CANDIDATE_MAPS = [PHYSICAL_AI_MAP, AI_SCIENCE_MAP]

export const nodeById = (id: string) => INDUSTRY_NODES.find((node) => node.id === id)
export const projectionsForMap = (mapId: MapId) => MAP_PROJECTIONS.filter((projection) => projection.mapId === mapId)
export const projectionsForNode = (nodeId: string) => MAP_PROJECTIONS.filter((projection) => projection.nodeId === nodeId)
export const relationshipsForMap = (mapId: MapId) => INDUSTRY_RELATIONSHIPS.filter((relationship) => relationship.mapIds.includes(mapId))
export const metricsForNode = (nodeId: string) => METRIC_OBSERVATIONS.filter((metric) => metric.nodeId === nodeId)
export const eventsForNode = (nodeId: string) => INDUSTRY_EVENTS.filter((event) => event.nodeIds.includes(nodeId))
export const mapDefinition = (mapId: MapId) => MAP_DEFINITIONS.find((map) => map.id === mapId)
export const candidateMap = (mapId: 'map-02' | 'map-03') => CANDIDATE_MAPS.find((map) => map.id === mapId)

/** MAP 00 只读取注册表与关系派生，不保存另一份总览内容。 */
export function deriveMapSummary(mapId: MapId) {
  const projections = projectionsForMap(mapId)
  return {
    candidates: projections.filter((projection) => projection.status === 'candidate').length,
    published: projections.filter((projection) => projection.status === 'published').length,
    relationships: mapId === 'map-01' ? LEGACY_EDGES.length : relationshipsForMap(mapId).length,
  }
}

export { LEGACY_EDGES }
