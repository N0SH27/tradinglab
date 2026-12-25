import { LEDGER, OBSERVATIONS, THESES } from '../../data/content'
import { deriveCurrentBelief } from '../../data/ledger'
import { PolarityTag } from '../../components/Bits'
import type { IndustryNode, MapId, RelationshipType } from '../types.ts'
import { evidenceById } from '../data/evidence.ts'
import { classificationForNode } from '../data/classification.ts'
import { chainsForNode } from '../data/concept-framework.ts'
import { eventsForNode, mapDefinition, metricsForNode, nodeById, projectionsForMap, projectionsForNode, relationshipsForMap } from '../data/registry.ts'

const RELATION_LABEL: Record<RelationshipType, string> = {
  UPSTREAM: '上游', DOWNSTREAM: '下游', ENABLES: '赋能', DEPENDS_ON: '依赖',
  COMPETES_WITH: '竞争', SUBSTITUTES: '替代', CONVERGES_WITH: '融合',
  SHARES_SUPPLY_CHAIN: '共享供应链', TRIGGERS: '触发复核', INVESTMENT_FLOW: '资本流向',
}

const AI_LABEL = {
  native: 'AI Native', transformative: 'AI Transformative · 候选', enhancing: 'AI Enhancing',
  feature: 'AI Feature', narrative: 'AI Narrative · 待反证',
} as const

const METRIC_STATUS = { actual: '实际', forecast: '预测', estimate: '估算', UNKNOWN: 'UNKNOWN' } as const
const VALUATION_LABEL = { stretched: '估值透支', fair: '估值合理', washed: '估值出清' } as const
const numberFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 1 })

function lead(text: string, count = 2) {
  const segments = text.split('。')
  const total = segments.length - (text.endsWith('。') ? 1 : 0)
  return total <= count ? text : `${segments.slice(0, count).join('。')}。`
}

function prototypeNodeHref(mapId: MapId | undefined, nodeId: string) {
  if (!mapId || mapId === 'map-00') return '#/map'
  return `#/map?map=${mapId}&node=${nodeId}`
}

export function NodeArchive({ node, mapId, onSelect }: { node: IndustryNode; mapId: MapId; onSelect: (id: string) => void }) {
  const metrics = metricsForNode(node.id)
  const events = eventsForNode(node.id)
  const relationships = relationshipsForMap(mapId).filter((relationship) => relationship.fromNodeId === node.id || relationship.toNodeId === node.id)
  const otherProjections = projectionsForNode(node.id).filter((projection) => projection.mapId !== mapId)
  const observations = OBSERVATIONS.filter((observation) => node.observationIds?.includes(observation.id))
  const theses = THESES.filter((thesis) => node.thesisIds?.includes(thesis.id))
  const currentNodeIds = new Set(projectionsForMap(mapId).map((projection) => projection.nodeId))
  const map = mapDefinition(mapId)
  const classification = mapId === 'map-02' || mapId === 'map-03' ? classificationForNode(node.id, mapId) : undefined
  const conceptChains = chainsForNode(node.id, mapId)

  return (
    <aside className="proto-archive" aria-live="polite" aria-label={`${node.name}研究档案`}>
      <div className="proto-archive__topline">
        <span>{map?.no} / {node.kind.toUpperCase()}</span>
        <div className="proto-archive__badges">
          {node.legacy && <span>{VALUATION_LABEL[node.legacy.valuation]}</span>}
          <span>{node.legacy ? '共享身份' : 'CANDIDATE'}</span>
          {node.legacy && <PolarityTag polarity={node.legacy.state} />}
        </div>
      </div>
      <h2>{node.name}</h2>
      <span className="proto-archive__en">{node.en}</span>

      <section className="proto-archive__judgment">
        <span className="proto-label">核心判断</span>
        <p>{lead(node.coreJudgment)}</p>
      </section>

      {node.latestIncrement && (
        <section className="proto-archive__increment">
          <span className="proto-label">最新登记 · {node.latestIncrement.date}</span>
          <p>{node.latestIncrement.text}</p>
        </section>
      )}

      <section className="proto-archive__section">
        <span className="proto-label">研究对象</span>
        <p className="proto-archive__body">{node.definition}</p>
      </section>

      {node.legacy ? (
        <>
          <section className="proto-archive__section">
            <div className="proto-research-axes">
              <div><span className="proto-label">生命周期</span><p>{node.legacy.penetration}</p></div>
              <div><span className="proto-label">当前分析重点</span><p>{node.legacy.stageFocus}</p></div>
            </div>
          </section>
          <section className="proto-archive__section proto-archive__state">
            <span className="proto-label">阴阳状态 · MAP 01 同源</span>
            <p>{node.legacy.stateNote}</p>
            <a className="proto-text-link" href="#/map?map=map-01">打开 MAP 01 完整原始档案 <span>→</span></a>
          </section>
        </>
      ) : (
        <section className="proto-archive__section">
          <div className="proto-research-axes">
            <div>
              <span className="proto-label">产业阶段</span>
              <p>{node.maturity ?? 'UNKNOWN'}</p>
            </div>
            <div>
              <span className="proto-label">AI 实际贡献</span>
              <p>{node.aiContribution ? AI_LABEL[node.aiContribution] : 'UNKNOWN'}</p>
            </div>
          </div>
          {node.aiContributionNote && <p className="proto-archive__fine">{node.aiContributionNote}</p>}
        </section>
      )}

      {classification && (
        <section className="proto-archive__section proto-archive__classification">
          <span className="proto-label">产业链位置 · 研究分类</span>
          <dl className="proto-dl">
            <div><dt>研究层级</dt><dd>{classification.researchLevel}</dd></div>
            <div><dt>链条位置</dt><dd>{classification.chainPosition}</dd></div>
            <div><dt>对象边界</dt><dd>{classification.objectBoundary}</dd></div>
            <div><dt>分类依据</dt><dd>{classification.basis}</dd></div>
          </dl>
          <div className="proto-classification__node-sources">
            {classification.evidenceIds.map((id) => {
              const source = evidenceById(id)
              return source ? <a key={id} href={source.url} target="_blank" rel="noreferrer">{source.citation} {source.title} ↗</a> : null
            })}
          </div>
        </section>
      )}

      {conceptChains.length > 0 && (
        <details className="proto-archive__more">
          <summary>概念链与检索锚点 <span>＋</span></summary>
          <section className="proto-archive__section proto-archive__concept-chains">
            <span className="proto-label">概念广场链条 · 板块检索锚点</span>
            {conceptChains.map((chain) => (
              <div key={chain.id}>
                <strong>{chain.id} · {chain.name}</strong>
                <p>{chain.anchors.join(' · ')}</p>
              </div>
            ))}
            <p className="proto-archive__fine">概念代码只用于查找板块，不代表个股、利润排序或买卖判断。</p>
          </section>
        </details>
      )}

      <details className="proto-archive__more">
        <summary>深入档案 · 规模、关系与研究 <span>＋</span></summary>
        <section className="proto-archive__section">
        <span className="proto-label">规模与验证指标</span>
        {metrics.length > 0 ? (
          <div className="proto-metrics">
            {metrics.map((metric) => {
              const source = evidenceById(metric.sourceId)
              return (
                <article key={metric.id}>
                  <div className="proto-metric__heading">
                    <span>{metric.label}</span>
                    <small className={metric.status === 'UNKNOWN' ? 'is-unknown' : ''}>{METRIC_STATUS[metric.status]}</small>
                  </div>
                  <strong>{metric.value === null ? 'UNKNOWN' : `${numberFormat.format(metric.value)} ${metric.unit}`}</strong>
                  <p>{metric.period} · {metric.geography}</p>
                  <p>{metric.basis}</p>
                  {source && <a href={source.url} target="_blank" rel="noreferrer" className="proto-source-link">{source.citation} {source.title} ↗</a>}
                </article>
              )
            })}
          </div>
        ) : (
          <p className="proto-archive__fine">本共享节点不在新图重算规模，完整研究日志仍由 MAP 01 持有。</p>
        )}
      </section>

      <section className="proto-archive__section">
        <span className="proto-label">价值捕获候选 · 非利润排名</span>
        <p className="proto-archive__body">{node.valueCapture}</p>
        <p className="proto-archive__fine">财务证据：{node.valueEvidence}</p>
      </section>

      {relationships.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">关联环节 · 类型与方向</span>
          <div className="proto-relations">
            {relationships.map((relationship) => {
              const outgoing = relationship.fromNodeId === node.id
              const otherId = outgoing ? relationship.toNodeId : relationship.fromNodeId
              const other = nodeById(otherId)
              if (!other) return null
              const inner = (
                <>
                  <span><small>{outgoing ? `${RELATION_LABEL[relationship.type]} →` : `← ${RELATION_LABEL[relationship.type]}`}</small>{other.name}</span>
                  <p>{relationship.scope}</p>
                </>
              )
              return currentNodeIds.has(otherId) ? (
                <button type="button" key={relationship.id} onClick={() => onSelect(otherId)}>{inner}</button>
              ) : (
                <a key={relationship.id} href={prototypeNodeHref(projectionsForNode(otherId)[0]?.mapId, otherId)}>{inner}</a>
              )
            })}
          </div>
        </section>
      )}

      {otherProjections.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">也在这些地图出现 · 同一身份</span>
          <div className="proto-crosslinks">
            {otherProjections.map((projection) => {
              const target = mapDefinition(projection.mapId)
              const href = prototypeNodeHref(projection.mapId, node.id)
              return <a key={projection.mapId} href={href}><span>MAP {target?.no} · {target?.name}</span><small>{projection.mapId === 'map-01' ? '原始档案' : '候选投影'} →</small></a>
            })}
          </div>
        </section>
      )}

      {node.research && node.research.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">Research · 系统解释</span>
          <div className="proto-crosslinks">
            {node.research.map((research) => <a key={research.id} href={research.href}><span>{research.title}</span><small>{research.role} →</small></a>)}
          </div>
        </section>
      )}

      {theses.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">Thesis · 当前信念仅由 Ledger 派生</span>
          <div className="proto-theses">
            {theses.map((thesis) => (
              <a key={thesis.id} href={`#/thesis/${thesis.id}`}>
                <span><small>{thesis.no}</small>{thesis.title}</span>
                <strong>{deriveCurrentBelief(thesis, LEDGER)}%</strong>
              </a>
            ))}
          </div>
        </section>
      )}

      {observations.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">NOW · 正在观察</span>
          <div className="proto-disclosures">
            {observations.map((observation) => (
              <details key={observation.id}>
                <summary><span>{observation.title}</span><small>{observation.date}</small></summary>
                <div><p>{observation.summary}</p>{observation.thesisId && <a className="proto-text-link" href={`#/thesis/${observation.thesisId}`}>查看关联命题 →</a>}</div>
              </details>
            ))}
          </div>
        </section>
      )}

      {events.length > 0 && (
        <section className="proto-archive__section">
          <span className="proto-label">产业事件 · 只登记，不自动改分</span>
          <div className="proto-disclosures proto-events">
            {events.map((event) => (
              <details key={event.id}>
                <summary><span>{event.title}</span><small>OBSERVED · {event.publishedAt}</small></summary>
                <div>
                  <p><strong>事实：</strong>{event.fact}</p>
                  <p><strong>机制：</strong>{event.mechanism}</p>
                  <p><strong>范围：</strong>{event.scope}</p>
                  <p><strong>反证 / 边界：</strong>{event.counterEvidence}</p>
                  <p><strong>技术条件：</strong>{event.technicalConditionAfter}</p>
                  <p><strong>商业条件：</strong>{event.commercialConditionAfter}</p>
                  <span className="proto-label">仍缺证据</span>
                  <ul>{event.missingEvidence.map((item) => <li key={item}>{item}</li>)}</ul>
                  <span className="proto-label">下一步验证</span>
                  <ol>{event.verificationPlan.map((item) => <li key={item}>{item}</li>)}</ol>
                  <div className="proto-event-sources">
                    {event.sourceIds.map((id) => {
                      const source = evidenceById(id)
                      return source ? <a key={id} href={source.url} target="_blank" rel="noreferrer">{source.citation} 来源 ↗</a> : null
                    })}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      </details>
      <p className="proto-archive__footer">候选档案 · 不构成正式发布或投资建议<br />审核：HSN · 2026.12.24</p>
    </aside>
  )
}
