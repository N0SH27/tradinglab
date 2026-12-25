import type { MapId } from '../types.ts'

export interface ConceptChain {
  id: string
  mapId: MapId
  name: string
  anchors: string[]
  nodeIds: string[]
  logic: string
  verification: string[]
  note?: string
}

export const CONCEPT_SOURCE_NOTE = '概念名称与指数代码整理自用户提供的《AI 产业链细致研究（同花顺概念广场口径）》（2026-12-25）。这里只继承分类、传导与验证方法；附件中的转引数字、预测和待评审宣称未逐项回核，不进入节点指标。概念指数是板块检索锚点，不是个股推荐。'

/**
 * 十九条研究链只建立一套总目录。
 * 已建地图通过 nodeIds 把链条投回真实节点；规划地图只保留研究范围，不创建空节点。
 */
export const CONCEPT_CHAINS: ConceptChain[] = [
  {
    id: 'C01', mapId: 'map-01', name: 'AI 算力 · 芯片 / 互联 / 散热 / 整机',
    anchors: ['芯片概念 885756', '先进封装 886009', '存储芯片 886042', 'PCB 概念 885959', '共封装光学（CPO）886033', '液冷服务器 886044'],
    nodeIds: ['gpu', 'hbm', 'dram', 'equip', 'cowos', 'optical', 'pcb', 'server', 'cooling'],
    logic: '训练与推理需求 → 芯片、存储和互联 → 整机与集群交付 → 功耗和散热约束 → 核验价值是否向真实瓶颈集中。',
    verification: ['服务器出货与集群验收', '800G / 1.6T 出货占比', 'DRAM 合约价与液冷渗透'],
    note: '只补充检索口径，不改 MAP 01 的节点、连线与原始判断。',
  },
  {
    id: 'C02', mapId: 'map-01', name: '算力 · 能源 / 运营 / 国产替代',
    anchors: ['东数西算（算力）885957', '算力租赁 886050', '绿色电力 885936', '虚拟电厂 886004', '数据中心（AIDC）885887'],
    nodeIds: ['gpu', 'idc', 'power', 'operator', 'cloud', 'app', 'token'],
    logic: '集群建设 → 数据中心运营与供电 → 云和算力服务 → 真实调用与 Token 计量 → 利用率、回款和能源成本共同验证。',
    verification: ['机柜上架与利用率', '供电容量和 PUE', '云服务续约、回款与单位 Token 成本'],
  },
  {
    id: 'C03', mapId: 'map-01', name: '数据要素 · 语料 / 标注',
    anchors: ['数据要素 886041', '数据确权 886023', 'AI 语料 886074', '时空大数据 886036'],
    nodeIds: [],
    logic: '合法授权语料 → 清洗、标注与结构化 → 确权、流通和训练使用 → 以数据质量与合规性验证价值。',
    verification: ['授权链条与版权合规', '专家标注占比和质检', '训练效果与可复用性'],
    note: '原图暂无独立语料或标注节点；不以应用层或 Token 冒充数据链。',
  },
  {
    id: 'C04', mapId: 'map-04', name: '大模型 · MaaS / Agent / AI 编程',
    anchors: ['人工智能 885728', 'AI 应用 886108', 'AI 智能体 886099', '多模态 AI 886062', 'MLOps 概念 886040'],
    nodeIds: [],
    logic: '基座能力 → 工具协议与知识工作流 → 企业交付 → 留存、续约和可验证业务结果。',
    verification: ['POC 到生产转化率', '客户留存与 AI 业务收入', '权限、系统对接与单位经济性'],
  },
  {
    id: 'C05', mapId: 'map-03', name: '人形机器人 · 具身智能',
    anchors: ['人形机器人 886069', '机器人概念 885517', '减速器 886008', '传感器 885946', '机器视觉 886002', 'PEEK 材料 886063'],
    nodeIds: ['humanoid-robot', 'robot-vla', 'actuator-and-dexterous-hand', 'real-world-data-loop', 'industrial-robot', 'gpu', 'cloud'],
    logic: '模型与数据能力 → 本体试点和执行部件验证 → 真实场景部署 → 数据回流；量产、成本、可靠性和复购必须分别成立。',
    verification: ['连续任务成功率与人工接管', '丝杠、减速器、传感器良率和寿命', '交付验收、重复订单与全生命周期成本'],
    note: 'BOM 占比必须同时保留年份、整机假设和统计范围，不用单一比例给零部件排序。',
  },
  {
    id: 'C06', mapId: 'map-03', name: '工业 / 服务 / 特种机器人',
    anchors: ['机器人概念 885517', '工业母机 885930', '智能物流 885770', '工业互联网 885783'],
    nodeIds: ['industrial-robot', 'humanoid-robot', 'actuator-and-dexterous-hand', 'real-world-data-loop'],
    logic: '成熟装机与既有场景 → AI 改善编程、视觉、柔性和维护 → 产线对照验证 → 服务收入与客户回购。',
    verification: ['产线稼动率和部署成本', 'AI 前后良率及维护对照', '售后收入与客户回购'],
    note: '成熟自动化与人形小批量验证并列，不合并成熟度或装机量。',
  },
  {
    id: 'C07', mapId: 'map-03', name: '低空经济 · 无人机 / eVTOL',
    anchors: ['低空经济 886067', '飞行汽车（eVTOL）886066', '无人机 885564', '固态电池 886032', '卫星导航 885574'],
    nodeIds: ['drone-operations', 'robot-vla', 'gpu', 'power'],
    logic: '既有工业无人机场景 → 三电、飞控与任务系统 → 适航和运营许可 → 任务频次、可靠性与单位运营成本验证。',
    verification: ['具体机型适航和运营许可', '任务频次、可靠性与地面保障', '单位配送或巡检成本'],
    note: '当前图只呈现无人机运营及其共享能力；eVTOL 整机、三电和基础设施不虚构为同一节点。',
  },
  {
    id: 'C08', mapId: 'map-03', name: '自动驾驶 · 智能座舱',
    anchors: ['无人驾驶 885736', '智能座舱 886059', '车联网（车路协同）885662', '毫米波雷达 886035', '汽车芯片 885945'],
    nodeIds: ['robotaxi', 'robot-vla', 'gpu', 'cloud'],
    logic: '感知、决策和执行冗余 → 区域准入与责任边界 → Robotaxi 或封闭场景运营 → 付费里程、安全和单位经济。',
    verification: ['测试、部署和收费许可分别核验', '付费里程、车队利用与远程支持', '保险、折旧和事故责任成本'],
    note: 'ADAS、智能座舱与 Robotaxi 不用同一市场规模或成熟度替代。',
  },
  {
    id: 'C09', mapId: 'map-05', name: 'AI 手机 · 端侧芯片',
    anchors: ['AI 手机 886070', 'AIPC 886071', '存储芯片 886042', '消费电子概念 885800'],
    nodeIds: [],
    logic: '端侧模型与系统权限 → NPU、存储、散热和电源 → 整机成本与体验 → OS 级 Agent 入口和真实换机需求。',
    verification: ['端侧任务与功耗实测', '单机价值量和存储成本', '系统权限、留存与换机周期'],
  },
  {
    id: 'C10', mapId: 'map-05', name: 'AI 眼镜 · 新终端',
    anchors: ['AI 眼镜 886085', '智能穿戴 885454', 'MicroLED 概念 885987', 'MR（混合现实）886046', '空间计算 886049'],
    nodeIds: [],
    logic: '模型降本 → 无屏或有屏产品分层 → 光学、芯片和整机工艺 → 生态入口与持续使用。',
    verification: ['重量、续航、显示和价格', '光学与芯片 BOM 口径', '活跃、留存和内容消费'],
  },
  {
    id: 'C11', mapId: 'map-05', name: 'AI 视频 · 漫剧 / 短剧',
    anchors: ['AI 视频 886068', '短剧游戏 886060', '文化传媒概念 885418', '知识产权保护 885791'],
    nodeIds: [],
    logic: '生成模型 → 制作管线与 Token 成本 → 投流和分发 → 平台分账；制作降本不等于制作方获得利润。',
    verification: ['全流程制作成本与返工', '投流占比和盈亏平衡', '分账、版权与平台留存'],
  },
  {
    id: 'C12', mapId: 'map-05', name: 'AI 广告 · 营销 / 数字人',
    anchors: ['AIGC 概念 886019', '虚拟数字人 885950', '文化传媒概念 885418', 'IP 经济（谷子经济）886095'],
    nodeIds: [],
    logic: '素材自动生成 → 投放反馈迭代 → 无效预算退出 → 以转化、续约和利润修复验证服务价值。',
    verification: ['素材到转化的对照实验', '投放 ROI 与客户续约', '服务商人力和技术成本结构'],
  },
  {
    id: 'C13', mapId: 'map-05', name: 'AI 音乐 / 游戏 / 影视 IP',
    anchors: ['网络游戏 885603', '手机游戏 885457', '云游戏 885874', '电子竞技 885737', '元宇宙 885934'],
    nodeIds: [],
    logic: '美术、配音和配乐降本 → 内容与交互生产改善 → 留存和 IP 运营 → 核验利润是否持续而非一次性降本。',
    verification: ['内容生产周期和返工', '玩家或观众留存', 'IP 收入与持续运营成本'],
  },
  {
    id: 'C14', mapId: 'map-02', name: 'AI 制药 · 生命科学 AI4S',
    anchors: ['创新药 886015', 'CRO 概念 885927', '基因测序 885578', '细胞免疫治疗 885769', '合成生物 886077', '智能医疗 885402'],
    nodeIds: ['scientific-compute', 'protein-structure-prediction', 'target-and-drug-discovery', 'experiment-validation', 'clinical-validation', 'self-driving-lab', 'gpu', 'cloud', 'power'],
    logic: '科学数据与结构能力 → 靶点和分子候选 → 临床前与湿实验 → 人体临床、监管和生产 → BD 或商业化验证；任何一环都不能被模型跳过。',
    verification: ['候选到临床各阶段转化率', '实验复现、完整成本与研发周期', '首付款、里程碑实收和资产权益'],
    note: '合作披露总额、首付款、平台收入和药物资产分别记录；不混成同一个 AI 制药市场。',
  },
  {
    id: 'C15', mapId: 'map-02', name: 'AI4S · 数学 / 物理 / 材料 / 地球',
    anchors: ['人工智能 885728', '超导概念 886038', '可控核聚变 886065', 'AI4S 综合领域 · 无独立概念指数'],
    nodeIds: ['scientific-compute', 'proof-generation', 'formal-verification', 'self-driving-lab', 'gpu', 'cloud', 'power'],
    logic: '科研计算与数据 → 猜想、证明或实验候选 → 形式化、同行或现实验证 → 可复核的方法和科研基础设施；不硬造统一产业规模。',
    verification: ['独立核验率和定义忠实性', '跨实验室复现与完整部署成本', '真实科研采用和付费证据'],
    note: '当前只呈现科研计算、数学验证和自动实验；物理、材料、地球领域不建立空节点，待评审宣称不写成已解决。',
  },
  {
    id: 'C16', mapId: 'map-04', name: 'AI 行业应用 · 法律 / 医疗 / 教育 / 金融 / 办公 / 政务',
    anchors: ['AI 应用 886108', '智能医疗 885402', '在线教育 885480', '智慧政务 885956', '云办公 885881', '财税数字化 886080'],
    nodeIds: [],
    logic: '垂直知识与权限 → 人机协同工作流 → 机构交付和合规 → 按业务结果、留存和续约验证。',
    verification: ['人工复核与错误责任', 'POC 到生产转化率', '业务结果、留存与续约'],
  },
  {
    id: 'C17', mapId: 'map-06', name: '量子科技',
    anchors: ['量子科技 885730', '超导概念 886038'],
    nodeIds: [],
    logic: '比特和测控需求 → 上游制冷、测控和材料 → 整机路线与量子通信 → 混合计算和具体行业验证。',
    verification: ['设备交付、冷量与测控性能', '技术路线和纠错结果', '真实行业任务与混合计算成本'],
  },
  {
    id: 'C18', mapId: 'map-06', name: '密码 · AI 安全',
    anchors: ['网络安全 885459', '数据安全 885942', '数字水印 886034', '信创 886013', '抗量子密码 · 无独立概念指数'],
    nodeIds: [],
    logic: '量子威胁与 AI 攻防 → PQC 迁移和安全工程 → 软件、协议与硬件原生改造 → 以迁移覆盖、攻防验证和真实采购衡量。',
    verification: ['资产识别与迁移覆盖率', '协议、密码库和硬件验证', '安全事件、采购和持续运营'],
    note: '抗量子密码只按研究标签登记，不虚构独立概念指数。',
  },
  {
    id: 'C19', mapId: 'map-06', name: '脑机接口 · 前沿补充',
    anchors: ['脑机接口 886047'],
    nodeIds: [],
    logic: '电极、采集芯片与解码算法 → 设备系统和临床样本 → 医疗康复场景 → 以临床、产品迭代和持续使用验证。',
    verification: ['临床样本和长期安全性', '信号质量、解码效果与设备可靠性', '康复结果、机构采购和随访'],
  },
]

export const chainsForMap = (mapId: MapId) => CONCEPT_CHAINS.filter((chain) => chain.mapId === mapId)
export const chainsForNode = (nodeId: string, mapId: MapId) => CONCEPT_CHAINS.filter((chain) => chain.mapId === mapId && chain.nodeIds.includes(nodeId))
