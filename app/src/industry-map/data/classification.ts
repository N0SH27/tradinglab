import type { MapClassification, NodeClassification } from '../types.ts'

/**
 * 分类是原型的编辑层，不回写 MAP 01 原节点。
 * 来源提供产业框架；层级归位、研究边界和不可外推范围由本站单独标注。
 */
export const MAP_CLASSIFICATIONS: MapClassification[] = [
  {
    mapId: 'map-01',
    framework: '以“基础层—平台层—应用层”为总坐标，同时保留原图的上游、中游、下游与约束层。两种分类回答不同问题，不相互覆盖。',
    caution: '民生证券研究院访谈与同花顺转载的产业治理文章提供总框架；下列归位是本站研究编辑，不是证券行业分类，也不是利润排序。',
    evidenceIds: ['evidence-28', 'evidence-29'],
    layers: [
      { name: '基础层 · 算力硬件与设施', scope: '芯片、存储、设备材料、先进封装、互连、服务器、散热与数据中心设施。', nodeIds: ['gpu', 'hbm', 'dram', 'equip', 'cowos', 'optical', 'pcb', 'server', 'cooling', 'idc', 'operator'] },
      { name: '平台层 · 云与分发', scope: '把计算、存储与模型运行环境组织成可调用的服务。', nodeIds: ['cloud'] },
      { name: '应用层 · 场景验证', scope: '承接真实需求、付费与行业结果，不用基础设施收入替代应用验证。', nodeIds: ['app'] },
      { name: '价值计量 · 非产业层级', scope: 'Token 是用量与经济性观察尺，不另列为一个产业部门。', nodeIds: ['token'] },
      { name: '横向约束 · 能源', scope: '电力约束数据中心供给，不与机器人或终端耗电混算。', nodeIds: ['power'] },
    ],
  },
  {
    mapId: 'map-03',
    framework: '对应 C05–C08：把基础资源、核心部件、智能能力、本体与场景运营分开。人形、工业 / 服务 / 特种机器人、低空和自动驾驶只共享部分技术或供应链，不共享同一成熟度。',
    caution: '国信证券用于核心零部件、本体与场景的拆分；概念广场附件补充 C05–C08 的链条、检索锚点与验证顺序。层级归位是本站编辑，不采用附件或研报中的市场空间与盈利预测。',
    evidenceIds: ['evidence-30', 'evidence-28', 'evidence-29'],
    layers: [
      { name: '基础资源 · 计算与能源', scope: '训练、推理、仿真、数据回传的共享底座；用量按具体项目核验。', nodeIds: ['gpu', 'cloud', 'power'] },
      { name: '核心供给 · 执行与数据', scope: '丝杠、减速器、电机、传感、灵巧手及真实任务数据；BOM 必须保留年份与整机假设。', nodeIds: ['actuator-and-dexterous-hand', 'real-world-data-loop'] },
      { name: '技术层 · 感知与规划', scope: '连接多模态理解、空间推理、任务规划与动作候选，不预设跨本体复用。', nodeIds: ['robot-vla'] },
      { name: '应用层 · 本体与运营', scope: '成熟自动化、人形、Robotaxi 与无人机按产品、任务、适航或许可边界分别验证。', nodeIds: ['industrial-robot', 'humanoid-robot', 'robotaxi', 'drone-operations'] },
    ],
  },
  {
    mapId: 'map-02',
    framework: '对应 C14–C15：把科研计算、候选生成、自动实验与现实验证拆开。生命科学和数学研究共享部分基础设施，但临床、湿实验、形式化与同行核验各自承担不同的证明责任。',
    caution: '国金证券提供 AI4S 应用、数据与自动实验框架，中邮证券用于药物研发的湿实验边界；概念广场附件补充研发传导顺序。未回核的规模预测和待评审科学宣称不进入节点指标。',
    evidenceIds: ['evidence-31', 'evidence-32', 'evidence-02'],
    layers: [
      { name: '基础层 · 科研计算', scope: '支撑科学数据、模型训练、推理与模拟，不合并为统一的 AI4S 收入市场。', nodeIds: ['scientific-compute', 'gpu', 'cloud', 'power'] },
      { name: '技术层 · 候选生成', scope: '形成结构、靶点、分子、猜想或证明候选；生成本身不是科学结论。', nodeIds: ['protein-structure-prediction', 'target-and-drug-discovery', 'proof-generation'] },
      { name: '技术层 · 自动实验', scope: '让实验设计、执行与反馈形成闭环，仍须验证工业整合与完整成本。', nodeIds: ['self-driving-lab'] },
      { name: '验证层 · 现实核验', scope: '临床前、人体临床、形式化或同行核验分别承接不同问题；生产、BD 与商业化位于后续验证。', nodeIds: ['experiment-validation', 'clinical-validation', 'formal-verification'] },
    ],
  },
]

export const NODE_CLASSIFICATIONS: NodeClassification[] = [
  {
    nodeId: 'gpu', mapIds: ['map-02', 'map-03'], researchLevel: '基础层 · 计算硬件',
    chainPosition: '训练、推理、模拟与数据处理的上游计算资源。',
    objectBoundary: '只说明共享计算底座；总芯片市场不能直接映射为 AI4S 或 Physical AI 的可得市场。',
    basis: '民生证券研究院把 AI 芯片等硬件列入基础层；本站保留跨图共享身份，不新建第二颗“AI 芯片”节点。',
    evidenceIds: ['evidence-28', 'evidence-29'],
  },
  {
    nodeId: 'cloud', mapIds: ['map-02', 'map-03'], researchLevel: '平台层 · 云与数据工作流',
    chainPosition: '计算、存储、模型部署、仿真与数据回传的组织和分发环节。',
    objectBoundary: '具体科研或机器人项目用量、成本与续约必须独立核验，不以云总收入代替。',
    basis: '民生证券研究院把模型运行所需软件平台单列为平台层；国金证券同时强调 AI4S 仍需要硬件与计算基础配合。',
    evidenceIds: ['evidence-28', 'evidence-31'],
  },
  {
    nodeId: 'power', mapIds: ['map-02', 'map-03'], researchLevel: '横向约束 · 能源',
    chainPosition: '数据中心与云计算的供电约束，沿基础设施链影响可用性与成本。',
    objectBoundary: '只讨论数据中心供电，不扩展到机器人本体、车辆或实验室设备的全部能源消耗。',
    basis: '同花顺转载文章把算力安全列入基础层；本站将电力单列为横向约束，避免误写成 AI 应用。',
    evidenceIds: ['evidence-29', 'evidence-06'],
  },
  {
    nodeId: 'industrial-robot', mapIds: ['map-03'], researchLevel: '应用层 · 成熟自动化',
    chainPosition: '制造场景中的既有机器人本体、控制与系统集成。',
    objectBoundary: '焊接、搬运、装配与协作机器人不等于通用人形；既有安装量不是 AI 新增收入。',
    basis: '国信证券指出人形硬件链与工业机器人、汽车产业存在重合；IFR 的成熟装机数据用于维持两者的成熟度分界。',
    evidenceIds: ['evidence-30', 'evidence-10'],
  },
  {
    nodeId: 'humanoid-robot', mapIds: ['map-03'], researchLevel: '应用层 · 通用本体与系统集成',
    chainPosition: '连接上游执行、传感与计算能力和下游制造、物流等真实任务。',
    objectBoundary: '试点、出货、验收、连续运行和重复采购分开；不能用产能或预订证明真实部署。',
    basis: '国信证券按核心零部件、本体与应用梳理产业链；本站只借用结构，不采用其量产节奏与空间预测。',
    evidenceIds: ['evidence-30', 'evidence-11'],
  },
  {
    nodeId: 'robotaxi', mapIds: ['map-03'], researchLevel: '应用层 · 区域出行运营',
    chainPosition: '感知、规划、车载计算与车队运营共同进入特定区域的收费载客服务。',
    objectBoundary: 'ADAS、测试许可、部署许可、收费许可和实际开放范围分别判断，不外推全球。',
    basis: '民生证券研究院把自动驾驶列入应用层；CPUC 文件用于限定具体公司、区域与许可范围。',
    evidenceIds: ['evidence-28', 'evidence-12'],
  },
  {
    nodeId: 'drone-operations', mapIds: ['map-03'], researchLevel: '应用层 · 行业无人机运营',
    chainPosition: '整机、任务系统与运营网络进入农业、巡检、物流和特种场景。',
    objectBoundary: '成熟航拍、农业和巡检不等于 BVLOS 大规模物流；拟议规则不写成现行许可。',
    basis: '本站按场景与监管边界归类；FAA Part 108 仅作为 BVLOS 边界的证据，不作为全行业成熟度依据。',
    evidenceIds: ['evidence-13'],
  },
  {
    nodeId: 'robot-vla', mapIds: ['map-03'], researchLevel: '技术层 · 感知、决策与规划',
    chainPosition: '把多模态输入转成任务规划或动作候选，再由本体与控制环节执行。',
    objectBoundary: '不假设同一模型可跨所有本体复用；通用模型发布不等于机器人任务实测。',
    basis: '国信证券将感知决策与执行硬件拆开；本站进一步把 VLA 作为能力层，而非独立终端市场。',
    evidenceIds: ['evidence-30', 'evidence-11', 'evidence-27'],
  },
  {
    nodeId: 'actuator-and-dexterous-hand', mapIds: ['map-03'], researchLevel: '基础层 · 核心零部件与执行',
    chainPosition: '丝杠、减速与传动、电机、灵巧手、六维力 / 触觉传感和热管理进入机器人本体。',
    objectBoundary: '硬件不是 AI 原生资产；BOM 比例必须带年份、整机假设和统计范围，供应链产能、送样和降本不等于需求与利润兑现。',
    basis: '国信证券的人形机器人专题详列执行器、减速器、丝杠、电机、传感与灵巧手等核心部件。',
    evidenceIds: ['evidence-30', 'evidence-11'],
  },
  {
    nodeId: 'real-world-data-loop', mapIds: ['map-03'], researchLevel: '技术层 · 数据与训练闭环',
    chainPosition: '真实任务与失败案例回传，经训练或仿真后再进入模型和任务验证。',
    objectBoundary: '原始采集时长不等于有效数据；权属、失败覆盖、可复用性与任务改善均需验证。',
    basis: '本站将数据闭环放在能力层而非本体层；IFR 用于限制人形部署外推，具体数据效果仍保留 UNKNOWN。',
    evidenceIds: ['evidence-11'],
  },
  {
    nodeId: 'scientific-compute', mapIds: ['map-02'], researchLevel: '基础层 · 科研计算',
    chainPosition: '科学数据、模型训练、推理、模拟和研究工作流的计算支撑。',
    objectBoundary: '不是统一的科学应用市场；云、芯片、软件与科研服务收入不能混算。',
    basis: '国金证券把 AI4S 放在应用端研究，同时保留硬件和软件基础；本站将科研计算放在支撑层，避免与科学应用混写。',
    evidenceIds: ['evidence-31', 'evidence-02'],
  },
  {
    nodeId: 'protein-structure-prediction', mapIds: ['map-02'], researchLevel: '技术层 · 科学模型与结构表征',
    chainPosition: '从序列等输入形成结构预测，再进入机制研究或药物研发假设。',
    objectBoundary: '结构预测不等于生物机制、湿实验复现或临床有效，也不是完整药物资产。',
    basis: '国金证券以 AlphaFold 说明数据驱动、大规模计算与高维搜索；本站据此限定为候选生成能力。',
    evidenceIds: ['evidence-31', 'evidence-02'],
  },
  {
    nodeId: 'target-and-drug-discovery', mapIds: ['map-02'], researchLevel: '应用层 · 研发候选生成',
    chainPosition: '疾病与靶点评估、虚拟筛选、分子生成、先导优化和早期 ADMET 形成候选，再进入湿实验和临床前验证。',
    objectBoundary: '只覆盖发现环节；不等于整个创新药产业，平台收入、合作披露总额、首付款和药物资产不能混算。',
    basis: '国金证券区分合同研发与内部研发；中邮证券强调 AI 设计分子仍需真实湿实验验证与反馈。',
    evidenceIds: ['evidence-31', 'evidence-32', 'evidence-07'],
  },
  {
    nodeId: 'experiment-validation', mapIds: ['map-02'], researchLevel: '验证层 · 湿实验与临床前',
    chainPosition: '蛋白合成、药效与安全性、机制复现、毒性和临床前 CRO 共同承接候选分子或科学假设。',
    objectBoundary: '与人体临床分开；一次实验、单一设备价格或临床前外包收入不代表完整验证成本、平台成功率或后续临床价值。',
    basis: '中邮证券把湿实验反馈视为药物研发迭代的现实约束；本站因此把验证层从候选生成中独立出来。',
    evidenceIds: ['evidence-32', 'evidence-07', 'evidence-08'],
  },
  {
    nodeId: 'clinical-validation', mapIds: ['map-02'], researchLevel: '验证层 · 临床与监管',
    chainPosition: '具体药物资产经临床 CRO、人体试验和注册申报，再接受生产、BD 授权、支付与商业化检验。',
    objectBoundary: '每个资产独立记录；早期临床、BD 披露总额或单一审批事件不能外推平台普遍成功率，AI 也不能替代人体试验。',
    basis: 'Nature 综述用于限定具体临床资产与证据范围；中邮证券仅补充研发链位置，不替代临床证据。',
    evidenceIds: ['evidence-07', 'evidence-32'],
  },
  {
    nodeId: 'self-driving-lab', mapIds: ['map-02'], researchLevel: '技术层 · 自动实验闭环',
    chainPosition: '连接实验设计、机器人执行、数据反馈与下一轮模型迭代。',
    objectBoundary: '单机自动化设备不等于完整闭环；跨实验室复现、工业整合和全流程成本仍待证。',
    basis: '国金证券讨论多模态模型与自动化实验协同；Nature Synthesis 用于限制规模化、标准与复现外推。',
    evidenceIds: ['evidence-31', 'evidence-08'],
  },
  {
    nodeId: 'proof-generation', mapIds: ['map-02'], researchLevel: '技术层 · 猜想与证明候选生成',
    chainPosition: '生成猜想、证明候选或科研推理，再交由形式化工具或同行核验。',
    objectBoundary: '流畅文本不自动等于定理成立；生成数量不能替代独立核验率。',
    basis: '本站沿用数学与计算科学综述的生成—验证分界，不把 AI4S 药物链套用到数学研究。',
    evidenceIds: ['evidence-09'],
  },
  {
    nodeId: 'formal-verification', mapIds: ['map-02'], researchLevel: '验证层 · 形式化与同行核验',
    chainPosition: '检查证明或软件产物，同时复核定义、假设与原始问题是否一致。',
    objectBoundary: '形式化通过提供强证据，但不自动证明问题陈述忠实，也不等于产业采用。',
    basis: 'Communications Physics 综述支持生成与验证分层；本站不借用药物临床链解释数学验证。',
    evidenceIds: ['evidence-09'],
  },
]

export const mapClassification = (mapId: MapClassification['mapId']) => MAP_CLASSIFICATIONS.find((item) => item.mapId === mapId)
export const classificationForNode = (nodeId: string, mapId: 'map-02' | 'map-03') => NODE_CLASSIFICATIONS.find((item) => item.nodeId === nodeId && item.mapIds.includes(mapId))
