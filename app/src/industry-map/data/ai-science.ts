import type { CandidateMap, IndustryEvent, IndustryNode, IndustryRelationship, MapProjection, MetricObservation } from '../types.ts'

export const AI_SCIENCE_MAP: CandidateMap = {
  id: 'map-02',
  no: '02',
  name: '科学智能',
  en: 'AI FOR SCIENCE',
  intro: '研究链不是“模型—论文—市场”，而是科学数据、模型、假设、实验或形式化验证，最后才可能成为产业资产。首批只保留能够形成验证闭环的节点。',
  canvasNote: '验证链候选 · 箭头语义与证据边界在档案中阅读，不用论文数替代产业规模',
}

export const AI_SCIENCE_NODES: IndustryNode[] = [
  {
    id: 'scientific-compute', name: '科研计算', en: 'Scientific Compute', kind: 'capability',
    definition: '服务于科学模型训练、推理、模拟与数据处理算力工作流；复用 MAP 01 的计算、云与电力身份。',
    coreJudgment: '科研计算是 AI4S 的底座，不是统一的科学应用市场。任务、模型、数据和验证流程决定真实算力需求。',
    maturity: 'S2–S4 · 依研究工作流', maturityEvidenceIds: ['evidence-02'], aiContribution: 'enhancing',
    aiContributionNote: '计算增强科研；AI 原生模型在具体下游节点另评。',
    valueCapture: '计算、存储、专业软件与科研服务是候选，不预设利润池大小。',
    valueEvidence: '需补真实任务用量、利用率、科研预算、续约和现金回收。',
  },
  {
    id: 'protein-structure-prediction', name: '蛋白质结构预测', en: 'Protein Structure Prediction', kind: 'capability',
    definition: '从序列等输入预测蛋白质结构的科学能力；可进入生命科学与药物研发，但不等于机制或临床有效。',
    coreJudgment: '结构表征可以缩短部分假设形成过程，真正价值仍要穿过生物实验、机制复现与具体研发任务。',
    maturity: 'S3–S4 · 工具应用期', maturityEvidenceIds: ['evidence-02'], aiContribution: 'transformative',
    aiContributionNote: '改变部分结构研究流程；不得外推为所有生命科学问题已经解决。',
    valueCapture: '高质量数据、可验证模型、实验仪器与研发合作权益。',
    valueEvidence: '需补多实验室复现、实验闭环缩短、续约与实际研发结果。',
  },
  {
    id: 'target-and-drug-discovery', name: '靶点 / 药物发现', en: 'Target & Drug Discovery', kind: 'capability',
    definition: 'AI 参与靶点识别、分子生成与性质预测的研发环节；不是 AI 制药企业，也不是整个创新药产业。',
    coreJudgment: 'AI 可以改变候选产生方式，但后续毒性、转化医学、临床、审批与生产没有消失。平台收入、合作总额和药物资产不能混算。',
    maturity: 'S2–S3 · 项目制验证', maturityEvidenceIds: ['evidence-07'], aiContribution: 'transformative',
    aiContributionNote: '流程改变是候选判断；截至 2026 年中总体临床影响证据仍有限。',
    valueCapture: '验证后的资产权益、可持续合作、独占数据与临床监管能力。',
    valueEvidence: '需补独立项目临床结果、里程碑实收、现金消耗与资产权益。',
    latestIncrement: { date: '2026.08.07', text: 'Nature 综述记录 Rentosertib 单项 Phase IIa 结果；单一资产不能证明平台普遍成功率。' },
    thesisIds: ['innovative-drug', 'innovative-drug-value-capture'], observationIds: ['innovative-drug-bd-curve', 'innovative-drug-go-global'],
  },
  {
    id: 'experiment-validation', name: '实验验证', en: 'Experimental Validation', kind: 'capability',
    definition: '湿实验、临床前、机制复现与工程验证构成的证据层；模型候选必须在这里接受现实约束。',
    coreJudgment: '预测不是机制，实验也不只是一次演示。多体系复现、负样本、自动化整合与完整成本共同决定研究可信度。',
    maturity: '成熟验证方法 · AI 增强另评', maturityEvidenceIds: ['evidence-07', 'evidence-08'], aiContribution: 'enhancing',
    aiContributionNote: 'AI 可提升实验设计与吞吐，但验证责任不能被模型替代。',
    valueCapture: '仪器、自动化工作流、专业数据、研发服务与可信复现。',
    valueEvidence: '需补实验成本、仪器利用、复现率、服务收入和真实研发周期。',
    thesisIds: ['innovative-drug', 'innovative-drug-value-capture'], observationIds: ['cro-monkey-price-slope'],
  },
  {
    id: 'clinical-validation', name: '临床验证', en: 'Clinical Validation', kind: 'capability',
    definition: '具体药物资产进入人体临床、监管与商业化验证的环节；每个资产独立记录。',
    coreJudgment: '单项积极临床结果只支持对应资产继续研究。平台普遍成功率必须由更多独立项目、审批和商业化共同证明。',
    maturity: '成熟监管流程 · AI 资产逐项验证', maturityEvidenceIds: ['evidence-07'], aiContribution: 'enhancing',
    aiContributionNote: 'AI 可辅助设计与管理，但不能成为免临床捷径。',
    valueCapture: '经验证的资产权益、临床与监管能力，而非算法调用量本身。',
    valueEvidence: '需补后续临床、完整对照、审批、支付、生产与商业化。',
    latestIncrement: { date: '2026.08.07', text: 'Rentosertib：71 名 IPF 患者，最高剂量组 FVC 平均改善 98.4 mL；后续 Phase III 状态未核实。' },
    thesisIds: ['innovative-drug', 'innovative-drug-value-capture'], observationIds: ['innovative-drug-bd-curve', 'innovative-drug-go-global', 'cell-therapy-zero-to-one', 'cro-monkey-price-slope'],
  },
  {
    id: 'self-driving-lab', name: '自驱动实验室', en: 'Self-driving Laboratory', kind: 'capability',
    definition: 'AI、机器人与自动化共同形成实验设计、执行和反馈闭环；单机设备不等于完整工业流程。',
    coreJudgment: '真正的拐点不是机械臂视频，而是可复现地嵌入生产与研发流程，同时证明标准、安全、复现和全流程经济性。',
    maturity: 'S2–S3 · 产品与工业整合验证', maturityEvidenceIds: ['evidence-08'], aiContribution: 'transformative',
    aiContributionNote: '可能改变实验闭环；规模化、数据共享与既有流程整合仍构成瓶颈。',
    valueCapture: '仪器装机、自动化工作流、专业数据与持续服务。',
    valueEvidence: '需补完整部署成本、复现、仪器利用、服务续约和工业放大结果。',
  },
  {
    id: 'proof-generation', name: '数学证明生成', en: 'Proof Generation', kind: 'capability',
    definition: 'AI 用于猜想搜索、证明候选与科研推理；生成文本不自动等于定理成立。',
    coreJudgment: '证明生成的价值要由形式化工具或同行核验承接。表达看起来严密与数学实质成立必须分开。',
    maturity: 'S1–S3 · 研究生成与工具验证', maturityEvidenceIds: ['evidence-09'], aiContribution: 'native',
    aiContributionNote: '生成能力由 AI 构成；科学正确性由独立验证决定。',
    valueCapture: '科研工具、形式化工作流与可信验证服务是候选。',
    valueEvidence: '需补独立核验率、真实使用、研究时间节省与付费证据。',
  },
  {
    id: 'formal-verification', name: '形式化验证', en: 'Formal Verification', kind: 'capability',
    definition: '用 Lean 等形式化工具或同行核验检查证明与软件产物；与证明生成是不同节点。',
    coreJudgment: '形式化通过提供强证据，但仍需检查定义、假设与问题陈述是否忠实于原始科学问题。',
    maturity: 'S3–S4 · 依工具与项目', maturityEvidenceIds: ['evidence-09'], aiContribution: 'enhancing',
    aiContributionNote: 'AI 可辅助验证，形式化方法本身并非由 AI 创造。',
    valueCapture: '验证工具、可信工作流与高责任场景的审计能力。',
    valueEvidence: '需补核验覆盖、定义忠实性、实际采用与部署结果。',
  },
]

export const AI_SCIENCE_PROJECTIONS: MapProjection[] = [
  { mapId: 'map-02', nodeId: 'scientific-compute', role: '计算底座', x: 17, y: 18, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'protein-structure-prediction', role: '生命科学能力', x: 49, y: 18, size: 3, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'target-and-drug-discovery', role: '研发候选', x: 82, y: 22, size: 3, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'experiment-validation', role: '现实验证', x: 80, y: 51, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'clinical-validation', role: '资产验证', x: 80, y: 72, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'self-driving-lab', role: '自动实验', x: 49, y: 51, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'proof-generation', role: '数学与计算科学', x: 18, y: 50, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'formal-verification', role: '独立核验', x: 18, y: 78, size: 2, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'gpu', role: '共享身份 · MAP 01', x: 44, y: 82, size: 1, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'cloud', role: '共享身份 · MAP 01', x: 59, y: 85, size: 1, status: 'candidate' },
  { mapId: 'map-02', nodeId: 'power', role: '共享身份 · MAP 01', x: 73, y: 89, size: 1, status: 'candidate' },
]

export const AI_SCIENCE_RELATIONSHIPS: IndustryRelationship[] = [
  { id: 'as-gpu-enables-compute', fromNodeId: 'gpu', type: 'ENABLES', toNodeId: 'scientific-compute', direction: 'directed', evidenceIds: ['evidence-02'], scope: '科研模型计算底座；具体用量与成本逐项目核实。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-cloud-enables-compute', fromNodeId: 'cloud', type: 'ENABLES', toNodeId: 'scientific-compute', direction: 'directed', evidenceIds: ['evidence-02'], scope: '云端科研训练、推理与数据工作流。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-compute-enables-protein', fromNodeId: 'scientific-compute', type: 'ENABLES', toNodeId: 'protein-structure-prediction', direction: 'directed', evidenceIds: ['evidence-02'], scope: '训练与推理支持，不证明生物机制或临床结果。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-protein-enables-discovery', fromNodeId: 'protein-structure-prediction', type: 'ENABLES', toNodeId: 'target-and-drug-discovery', direction: 'directed', evidenceIds: ['evidence-07'], scope: '结构能力进入研发链，不推出临床有效。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-discovery-needs-experiment', fromNodeId: 'target-and-drug-discovery', type: 'DEPENDS_ON', toNodeId: 'experiment-validation', direction: 'directed', evidenceIds: ['evidence-07'], scope: '毒性、机制、临床前与复现不可省略。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-experiment-enables-clinical', fromNodeId: 'experiment-validation', type: 'ENABLES', toNodeId: 'clinical-validation', direction: 'directed', evidenceIds: ['evidence-07'], scope: '支持具体资产进入临床，不保证临床成功。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-sdl-enables-experiment', fromNodeId: 'self-driving-lab', type: 'ENABLES', toNodeId: 'experiment-validation', direction: 'directed', evidenceIds: ['evidence-08'], scope: '自动实验连接模型与验证；工业整合仍有限。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-compute-enables-proof', fromNodeId: 'scientific-compute', type: 'ENABLES', toNodeId: 'proof-generation', direction: 'directed', evidenceIds: ['evidence-09'], scope: '支持猜想和证明候选生成，不替代正确性验证。', mapIds: ['map-02'], status: 'candidate' },
  { id: 'as-proof-needs-formal', fromNodeId: 'proof-generation', type: 'DEPENDS_ON', toNodeId: 'formal-verification', direction: 'directed', evidenceIds: ['evidence-09'], scope: '形式化或同行核验；仍需审查定义与假设忠实性。', mapIds: ['map-02'], status: 'candidate' },
]

export const AI_SCIENCE_METRICS: MetricObservation[] = [
  { id: 'as-compute-market-unknown', nodeId: 'scientific-compute', metric: 'revenue', label: 'AI4S 独立可比收入', value: null, unit: '未建立可比口径', geography: '全球', period: '当前研究截面', basis: '科研软件、仪器、服务与最终资产不可混为单一市场', status: 'UNKNOWN', sourceId: 'evidence-02', sourcePublishedAt: '2026', confidence: 'A' },
  { id: 'as-protein-reproduction-unknown', nodeId: 'protein-structure-prediction', metric: 'other', label: '多实验室机制复现', value: null, unit: '未建立可比口径', geography: '跨实验室', period: '当前研究截面', basis: '结构预测 benchmark 不等于机制复现或药物研发结果', status: 'UNKNOWN', sourceId: 'evidence-02', sourcePublishedAt: '2026', confidence: 'A' },
  { id: 'as-discovery-platform-success-unknown', nodeId: 'target-and-drug-discovery', metric: 'clinical', label: 'AI 研发平台普遍成功率', value: null, unit: '未建立可比口径', geography: '全球', period: '截至 2026 年中', basis: '单一资产早期临床不能外推整个平台', status: 'UNKNOWN', sourceId: 'evidence-07', sourcePublishedAt: '2026.08.07', confidence: 'A' },
  { id: 'as-experiment-cost-unknown', nodeId: 'experiment-validation', metric: 'other', label: '完整验证成本变化', value: null, unit: '未建立可比口径', geography: '全球', period: '当前研究截面', basis: '需同时计仪器、人工、复现、失败与流程整合', status: 'UNKNOWN', sourceId: 'evidence-08', sourcePublishedAt: '2026.10.08', confidence: 'A' },
  { id: 'as-rentosertib-sample', nodeId: 'clinical-validation', metric: 'clinical', label: 'Rentosertib Phase IIa 样本', value: 71, unit: '人', geography: '研究所述 IPF 患者', period: 'Phase IIa · 综述截至 2026 年中', basis: '单一资产早期临床样本，不是平台项目总数', status: 'actual', sourceId: 'evidence-07', sourcePublishedAt: '2026.08.07', confidence: 'A' },
  { id: 'as-rentosertib-fvc', nodeId: 'clinical-validation', metric: 'clinical', label: '最高剂量组 FVC 平均改善', value: 98.4, unit: 'mL', geography: '研究所述 IPF 患者', period: 'Phase IIa · 最高剂量组', basis: '仅对应最高剂量组；后续 Phase III 状态 UNKNOWN', status: 'actual', sourceId: 'evidence-07', sourcePublishedAt: '2026.08.07', confidence: 'A' },
  { id: 'as-sdl-total-cost-unknown', nodeId: 'self-driving-lab', metric: 'other', label: '全流程部署成本', value: null, unit: '未建立可比口径', geography: '全球', period: '当前研究截面', basis: '文中约 5000 美元设备例子不能代表完整部署成本或 ROI', status: 'UNKNOWN', sourceId: 'evidence-08', sourcePublishedAt: '2026.10.08', confidence: 'A' },
  { id: 'as-proof-valid-rate-unknown', nodeId: 'proof-generation', metric: 'other', label: '生成证明独立核验率', value: null, unit: '未建立可比口径', geography: '全球', period: '当前研究截面', basis: '生成数量不能替代形式化或同行核验', status: 'UNKNOWN', sourceId: 'evidence-09', sourcePublishedAt: '2026.05.14', confidence: 'A' },
  { id: 'as-formal-fidelity-unknown', nodeId: 'formal-verification', metric: 'other', label: '定义与问题陈述忠实性', value: null, unit: '未建立可比口径', geography: '跨项目', period: '当前研究截面', basis: '形式化通过仍需检查恒真化与错误假设', status: 'UNKNOWN', sourceId: 'evidence-09', sourcePublishedAt: '2026.05.14', confidence: 'A' },
]

export const AI_SCIENCE_EVENTS: IndustryEvent[] = [
  {
    id: 'event-rentosertib-phase-iia', title: 'Rentosertib Phase IIa 单资产临床事件', occurredAt: 'UNKNOWN', publishedAt: '2026.08.07', eventType: '临床验证事件', sourceIds: ['evidence-07'], evidenceGrade: 'A',
    fact: 'Nature 综述记录 71 名 IPF 患者；最高剂量组 FVC 平均改善 98.4 mL。', affectedMapIds: ['map-02'], nodeIds: ['target-and-drug-discovery', 'clinical-validation'], relationshipIds: ['as-discovery-needs-experiment', 'as-experiment-enables-clinical'],
    technicalConditionBefore: '特定资产进入早期临床验证', technicalConditionAfter: '单一资产出现积极早期结果', commercialConditionBefore: '平台普遍成功率 UNKNOWN', commercialConditionAfter: 'UNKNOWN · 未证明审批、商业化或平台成功率',
    mechanism: '结果支持特定资产继续研究，不能跨越独立项目、后续临床与监管环节外推。', scope: 'Rentosertib；IPF；Phase IIa；最高剂量组', counterEvidence: '总体临床影响证据仍有限；截至 2026 年中无 AI 设计小分子获 FDA 上市批准。',
    missingEvidence: ['后续临床状态', '完整对照与结果', '更多独立资产', '审批与商业化'], verificationPlan: ['跟踪后续临床', '审查完整结果', '与其他独立资产并列验证'], nextReviewAt: '新的临床或监管披露', status: 'OBSERVED', relatedResearchIds: [], thesisIds: ['innovative-drug', 'innovative-drug-value-capture'], observationIds: ['innovative-drug-bd-curve'], humanReview: { reviewer: 'HSN', date: '2026.12.24', reason: '保留单资产边界；不得自动修改 Ledger。' },
  },
  {
    id: 'event-self-driving-lab-review', title: '自驱动实验室工业转化复核', occurredAt: 'UNKNOWN', publishedAt: '2026.10.08', eventType: '研究综述 / 工业验证', sourceIds: ['evidence-08'], evidenceGrade: 'A',
    fact: 'Nature Synthesis 讨论自驱动实验室的规模放大、标准、共享数据、复现、安全与既有流程整合。', affectedMapIds: ['map-02'], nodeIds: ['self-driving-lab', 'experiment-validation'], relationshipIds: ['as-sdl-enables-experiment'],
    technicalConditionBefore: '自动实验平台与单机演示', technicalConditionAfter: '工业整合成为明确验证任务', commercialConditionBefore: '完整部署成本 UNKNOWN', commercialConditionAfter: 'UNKNOWN · 单机价格不代表 ROI',
    mechanism: '只有实验闭环可复现并嵌入真实流程，技术能力才可能转化为持续价值。', scope: '工业自驱动实验室；非单一设备采购', counterEvidence: '设备价格、演示视频和论文数量都不能证明完整经济性。',
    missingEvidence: ['全流程成本', '跨实验室复现', '安全与标准', '服务续约'], verificationPlan: ['记录完整部署账', '跟踪复现与利用率', '核验工业客户服务收入'], nextReviewAt: '新的工业部署证据', status: 'OBSERVED', relatedResearchIds: [], thesisIds: [], observationIds: [], humanReview: { reviewer: 'HSN', date: '2026.12.24', reason: '只建立验证链，不确认全行业成本拐点。' },
  },
  {
    id: 'event-formal-verification-boundary', title: '证明生成与形式化验证分层', occurredAt: 'UNKNOWN', publishedAt: '2026.05.14', eventType: '科学方法边界', sourceIds: ['evidence-09'], evidenceGrade: 'A',
    fact: '综述讨论机器学习在数学证明、形式化验证、物理和科学发现中的作用。', affectedMapIds: ['map-02'], nodeIds: ['proof-generation', 'formal-verification'], relationshipIds: ['as-proof-needs-formal'],
    technicalConditionBefore: '证明候选可由模型生成', technicalConditionAfter: '需形式化或同行核验，并检查定义与假设', commercialConditionBefore: '科研工具付费 UNKNOWN', commercialConditionAfter: 'UNKNOWN',
    mechanism: '生成和验证拆成不同节点，避免把流畅文本直接当成科学结论。', scope: '数学与计算科学；不外推所有科学发现', counterEvidence: '形式化通过仍可能存在错误定义、恒真化或与原问题不忠实。',
    missingEvidence: ['独立核验率', '定义忠实性', '实际科研采用', '付费证据'], verificationPlan: ['保存生成与核验两层结果', '审查问题陈述', '跟踪真实工作流'], nextReviewAt: '新的可复核项目', status: 'OBSERVED', relatedResearchIds: [], thesisIds: [], observationIds: [], humanReview: { reviewer: 'HSN', date: '2026.12.24', reason: '生成、形式化与产业转化不混写。' },
  },
]
