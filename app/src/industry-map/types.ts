import type { MapNode } from '../data/domains/map'

export type MapId = 'map-00' | 'map-01' | 'map-02' | 'map-03' | 'map-04' | 'map-05' | 'map-06'
export type ProjectionStatus = 'candidate' | 'reviewed' | 'published'
export type NodeKind = 'industry' | 'capability' | 'product' | 'resource' | 'constraint'
export type Maturity = 'S1' | 'S2' | 'S3' | 'S4' | 'S5'
export type AiContribution = 'native' | 'transformative' | 'enhancing' | 'feature' | 'narrative'
export type RelationshipType =
  | 'UPSTREAM'
  | 'DOWNSTREAM'
  | 'ENABLES'
  | 'DEPENDS_ON'
  | 'COMPETES_WITH'
  | 'SUBSTITUTES'
  | 'CONVERGES_WITH'
  | 'SHARES_SUPPLY_CHAIN'
  | 'TRIGGERS'
  | 'INVESTMENT_FLOW'

export interface ResearchLink {
  id: string
  title: string
  href: string
  role: 'primary' | 'supporting' | 'counter-evidence'
}

export interface IndustryNode {
  id: string
  name: string
  en: string
  kind: NodeKind
  definition: string
  coreJudgment: string
  maturity?: string
  maturityEvidenceIds: string[]
  aiContribution?: AiContribution
  aiContributionNote?: string
  valueCapture: string
  valueEvidence: string
  latestIncrement?: { date: string; text: string }
  thesisIds?: string[]
  observationIds?: string[]
  research?: ResearchLink[]
  /** 仅旧 MAP 01 节点持有原始对象引用；新节点不得伪造这些字段。 */
  legacy?: MapNode
}

export interface MapProjection {
  mapId: MapId
  nodeId: string
  role: string
  x: number
  y: number
  size: 1 | 2 | 3
  status: ProjectionStatus
}

export interface LegacyMapEdge {
  id: string
  kind: 'legacy-map-01-edge'
  nodeIds: [string, string]
  direction: 'undirected'
  status: 'published'
}

export interface IndustryRelationship {
  id: string
  fromNodeId: string
  type: RelationshipType
  toNodeId: string
  direction: 'directed' | 'undirected'
  evidenceIds: string[]
  scope: string
  mapIds: MapId[]
  status: ProjectionStatus
}

export interface EvidenceSource {
  id: string
  citation: string
  title: string
  url: string
  publishedAt: string
  grade: 'A' | 'B' | 'C'
}

export interface MetricObservation {
  id: string
  nodeId: string
  metric: 'revenue' | 'spend' | 'shipments' | 'installed-base' | 'energy' | 'clinical' | 'other'
  label: string
  value: number | null
  unit: string
  geography: string
  period: string
  basis: string
  status: 'actual' | 'forecast' | 'estimate' | 'UNKNOWN'
  sourceId: string
  sourcePublishedAt: string
  confidence: 'A' | 'B' | 'C' | 'LOW CONFIDENCE'
}

export interface IndustryEvent {
  id: string
  title: string
  occurredAt: string
  publishedAt: string
  eventType: string
  sourceIds: string[]
  evidenceGrade: 'A' | 'B' | 'C'
  fact: string
  affectedMapIds: MapId[]
  nodeIds: string[]
  relationshipIds: string[]
  technicalConditionBefore: string
  technicalConditionAfter: string
  commercialConditionBefore: string
  commercialConditionAfter: string
  mechanism: string
  scope: string
  counterEvidence: string
  missingEvidence: string[]
  verificationPlan: string[]
  nextReviewAt: string
  status: 'OBSERVED' | 'SUPPORTED' | 'CONFIRMED' | 'REJECTED' | 'SUPERSEDED'
  relatedResearchIds: string[]
  thesisIds: string[]
  observationIds: string[]
  humanReview: { reviewer: string; date: string; reason: string }
}

export interface CandidateMap {
  id: 'map-02' | 'map-03'
  no: string
  name: string
  en: string
  intro: string
  canvasNote: string
}

export interface MapClassification {
  mapId: 'map-01' | 'map-02' | 'map-03'
  framework: string
  caution: string
  evidenceIds: string[]
  layers: Array<{
    name: string
    scope: string
    nodeIds: string[]
  }>
}

export interface NodeClassification {
  nodeId: string
  mapIds: Array<'map-02' | 'map-03'>
  researchLevel: string
  chainPosition: string
  objectBoundary: string
  basis: string
  evidenceIds: string[]
}
