# TradingLabb V3.0 · PHASE 2 全球竞品比较矩阵

> **DRAFT · HUMAN REVIEW**  
> 比较日期／证据访问日期：2026-12-22  
> 对应研究正文：`02_COMPETITIVE_RESEARCH.md`  
> 覆盖：TradingLabb 当前基线 + 12 个核心样本；另附 4 个补充样本转译表。  
> 阶段边界：这是 **PHASE 2 的比较矩阵**，不是 PHASE 3 信息架构方案；不打分、不排名、不进入施工。

---

## 00 · 如何阅读

### 0.1 这不是评分表

- 每个单元格描述**已观察到的机制及其适用边界**，不是“强／中／弱”评价。
- 不同样本面向不同任务：目录型首页、订阅型首页、数据主题页与作品档案不能直接判出胜负。
- “值得参考”只表示该机制能回应 TradingLabb 的某个具体问题，不表示应复制其页面或商业模式。
- 所有事实均应在 `02_COMPETITIVE_RESEARCH.md` 对应竞品卡的官网证据入口中回查；本矩阵不另造事实。

### 0.2 标记

- **NV**：本轮未验证，不用推测补齐。
- **有限**：有部分官网证据，但完整视觉、导航或交互未验证。
- **当前基线**：TradingLabb 行来自 PHASE 1 当前代码、内容与运行时审计，不代表 V3 方案。
- **转译**：后续可在现有内容实体上研究的设计原则，不是新增功能承诺。

### 0.3 维度拆分

11 个共享维度拆为三表，避免不可读的巨型表：

1. 品牌与入口：品牌辨识度、首页体验、导航、视觉；
2. 内容与阅读：内容组织、作者表达、阅读体验、信息可发现性；
3. 互动与复利：交互、内容档案、长期价值。

---

## 01 · 矩阵 A：品牌与入口

| 样本 | 品牌辨识度 | 首页体验 | 导航 | 视觉：层级／图片／字体／留白 |
|---|---|---|---|---|
| **TradingLabb 当前基线** | 纸墨／朱砂／水蓝与 Ledger、What Changed 等形成真实差异；不同页面仍复用较多编号卡片与发丝网格。 | 手工维护 6 张研究卡；另有 NOW 弹层等交互。首页入口与 Research 的 8 份收录不是同一维护链。 | 6 组顶栏；无独立 NOW、WORLD、LEDGER、About；未知路由回落 Home。 | 已有克制品牌令牌，但 Cycle、System、Method、Framework 等节奏趋同；本轮 PHASE 2 未新增当前截图证据。 |
| **A24** | 电影、剧院、会员、剧本与收藏品共同构成作品世界，而非只有一个影片目录。 | 文本提取突出 Cherry Lane Theatre；DOM 有部分影片图片替代文本，首屏实际构图未验证。 | 确认 A24 home、Primary navigation 与 Open menu；完整项目 NV。 | 字体清单含 Neue Montreal 与 Mono；图片关系、配色与留白 NV。 |
| **Readymag** | 作品策展、设计教学、人物史与完整项目共同构成设计出版品牌。 | 本样本重点为 Examples：类别按钮 + 作品缩略图 + 可进入真实项目的链接。 | Examples、Templates、Learn 与多类编辑项目并存；Examples 内按作品用途筛选。 | 实测系统无衬线正文、12px／500 的 H1；作品缩略图以 cover 填充。窄布局数据不外推桌面规范。 |
| **Experimental Jetset** | 档案本身就是品牌；几十年作品在同一排版与时间秩序中呈现。 | 接近目录式档案，而非营销 Hero；作品直接承担首次沟通。 | Archive／News／About／Appendix；Search、Filters、Image／Text 服务同一档案。 | 实测 Courier 系列 14px；H1 也是 14px／400，以位置和秩序而非放大建立层级。 |
| **Are.na** | “保存—组织—连接内容”与反个性化推荐共同构成产品身份。 | 以 Are.na is 定义开始，再用 Capture／Arrange／Search／Connect／Network 解释完整工作流。 | 首页按产品步骤展开；帮助文档另行解释 Channel、权限与元数据。 | 实测黑底白字、较小标题；用不同比例的真实内容样本展示材料，而非统一营销插画。 |
| **The Creative Independent** | Spiral、snail trail 与长期创意指导相互解释，品牌隐喻就是档案观。 | 当前首页是直接、密集的日期与访谈标题流；提供 Random 与 Everything 等重入方式。 | Explore、People、Everything、Interviews、Essays、Guides、Focuses、Approaches、Tips、Wisdom、Zines 等。 | 实测白底黑字、Courier 16px；首页不依赖大标题 Hero，完整桌面图片节奏有限。 |
| **Farnam Street** | “更好判断／思考”与心智模型形成稳定概念品牌，跨文章、播客、书籍与课程重复。 | 首先呈现每周、5 分钟 Newsletter，再进入播客、书籍和会员，明显偏转化入口。 | Articles、Mental Models、Podcast、Books、Newsletter、About；Start Here 承担首次导向。 | 实测 Minion Pro 20px 正文，H1 约 28px；以文字承诺和按钮为主，不靠复杂图形。 |
| **Stratechery** | 单一作者、稳定概念 taxonomy、年度回顾与伦理披露共同建立识别度。 | 当前首页以 2026 年度回顾重新组织全年内容，并链接此前 13 年回顾；显示 Stripe 呈现关系。 | By Ben Thompson、About、Email／RSS；Explore 下有 Concepts、Companies、Topics 与 Search。 | 实测 Freight Sans Pro／Arial 18px 正文，年度回顾标题约 32px；以文字与链接目录为主。 |
| **ARK Invest** | 年度旗舰、技术主题与公开研究流程构成机构研究品牌。 | 文本提取突出 Top-Down／Bottom-Up 研究流程；Big Ideas 是独立专题体验。 | 完整当前导航 NV；Research 索引返回 403。 | Big Ideas 可确认专题图片、摘要与作者组合；实际颜色、字体、留白 NV。 |
| **Oaktree／Howard Marks** | 机构平台与 Howard Marks 长期备忘录并存；官方合集把作品积累转为思想资产。 | 当前先呈现 Brookfield 语境下的机构使命，再进入 Strategies、Insights、Press；备忘录提供 Read／Listen。 | About、Strategies、Insights、Investors 等；Insights 分 Memos、Market Commentary、Education、Press。 | 文本层级可确认；完整视觉样式 NV。 |
| **MacroMicro** | “让数字说话”、研究结合工程，以及指标卡／集合形成产品识别。 | 根页面只提取到版权与风险说明；实际研究以 Trader’s Insight 页面为观察对象。 | Stocks、Forex、Commodities、Bonds、Popular 与 Fundamental Index 四象限；完整全局导航 NV。 | 浏览器遇到 Cloudflare 验证；真实产品画布视觉 NV。 |
| **Our World in Data** | 重大问题的数据与解释、开放复用和证据透明度共同形成品牌。 | 使命、热门主题、搜索、新文章、Classics、更新和 Data Insights 并存，不只展示最新流。 | Topics、Data、Latest、Resources、About；主题页内分研究、图表、相关主题、国家与引用。 | 实测 Lato、白底与蓝色文字体系；图表 alt 描述内容、来源与许可，层级服务证据阅读。 |
| **TradingView** | NV；本轮不以第三方测评补齐。 | 官网访问网络失败／浏览器连接重置。 | NV。 | NV。 |

---

## 02 · 矩阵 B：内容与阅读

| 样本 | 内容组织 | 作者表达 | 阅读体验 | 信息可发现性 |
|---|---|---|---|---|
| **TradingLabb 当前基线** | 命题、观察、地图、Ledger、日志、文集与 8 份报告真实存在；首页和 Research 收录链不一致，3 份索引版本落后正文。 | Manifesto 承载 HSN 入口；无独立 About。Thesis 修订与 Ledger 已能表达观点变化。 | 报告支持页内锚点，已有部分分层阅读；完整 30 SEC／5 MIN／DEEP DIVE 历史规格并未全部落地。 | 有页面与筛选，但 Map ↔ Thesis 丢失具体节点上下文；未知路由回落 Home 会掩盖错误入口。 |
| **A24** | 作品可延伸为 Films、AAA24、Cherry Lane、剧本、书籍与收藏版本。 | 本轮重点是品牌与作品，不是单一作者表达；完整创作者索引未研究。 | 观众可从影片、活动、会员或物件进入；完整文章阅读不是样本核心。 | 跨入口关系值得参考；完整搜索与筛选 NV。 |
| **Readymag** | Examples 负责作品，Almanac 负责设计知识，Design Stories 负责人物与历史，完整项目负责证据。 | Almanac 由编辑团队与专业人士制作；Design Stories 以人物专题形成作者／对象脉络。 | 从策展示例到教学再到完整作品，形成由浅入深的学习路径。 | 类别按钮、编辑专题、编号系列与真实项目链接共同发现内容。 |
| **Experimental Jetset** | 月份、年份、项目名和媒介类型是主结构，媒介含 book、essay、poster、installation 等。 | 作品及其说明本身体现方法，About 不是唯一表达场所。 | Image／Text 支持不同扫读方式；长目录对首次导向较弱。 | Search、Filters 与 Text 视图利于明确查找；档案从 1996 延续至当前。 |
| **Are.na** | Channel 可包含 Blocks 和其他 Channels；同一 Block 可进入多个语境并保留连接轨迹。 | 用户通过收藏、标题、描述与来源表达理解，而不是只发布独立文章。 | 可从材料到集合、从集合到连接继续阅读；开放内容质量与语境需用户判断。 | Search、Channel、连接与学习轨迹共同发现；强调主动网络而非算法推荐。 |
| **The Creative Independent** | Interviews、Essays、Guides、Tips、People、Library、Zines 与周年精选并存。 | 创意工作者以访谈和经验分享为主体；编辑通过 Focuses、Approaches 与精选建立语境。 | 日期流适合跟进，Library／精选适合重读，Random 提供非线性入口。 | 时间、人物、类型、主题、随机与周年综合多路径进入旧内容。 |
| **Farnam Street** | 心智模型按学科组织；概念跨文章、邮件、播客、书籍与课程复用。 | 作者方法和核心承诺非常明确；媒体、书籍与播客也承担信任建立。 | Start Here 降低冷启动；5 分钟 Newsletter 是浅入口，书籍和文章承接深读。 | Start Here、热门内容、概念分类、Newsletter Archive 与媒介入口并行。 |
| **Stratechery** | Concepts、Companies、Topics、日期档案和年度回顾共同组织持续写作。 | Ben Thompson 的作者身份、公开纠错与 Ethics Statement 是信任结构核心。 | 免费文章、付费更新、访谈与年度综合对应不同深度；更新频率不构成 TradingLabb 建议。 | A–Z taxonomy、Search、年度回顾和主题链接让旧文可被重新发现。 |
| **ARK Invest** | Big Ideas 总报告拆成有摘要和作者的专题章节，并与 Investment Opportunity Report 区分任务。 | 每章明确作者，研究流程公开；总品牌仍由机构与研究团队共同承载。 | 可从单章进入再回总报告，避免必须顺序读完长 PDF；实际章节导航 NV。 | 专题页本身提供模块化入口；完整 Research 搜索与筛选 NV。 |
| **Oaktree／Howard Marks** | 备忘录、市场评论、教育与 Press 分类；官方合集再按长期作品建立完整卷宗。 | Howard Marks 的作者身份与 1990–2025 备忘录构成核心；导言总结反复出现的原则。 | Read／Listen 服务不同场景；原始时间序列与主题合集并存。 | 首页最新 Insights、Memos 分类与官方合集提供不同入口；完整筛选 NV。 |
| **MacroMicro** | 指标卡按资产、主题集合与相关集合组织；日期、数值和用途说明贴近卡片。 | 更偏研究产品与机构表达，单一作者不是核心；About 强调研究与工程协作。 | 卡片可快速扫读，集合适用于持续观察；会员层级影响部分内容可见性。 | 资产分类、Popular、Fundamental Index 四象限、Collections 与 Related Collections。 |
| **Our World in Data** | 主题页整合解释、Research & Writing、Charts、Related Topics；数据页继续组织口径和来源。 | 主题与文章署名明确；机构使命、编辑独立、资金和引用政策公开。 | 短 Data Insights、长文章、主题解释与交互数据层层深入；经典与更新并列。 | 搜索建议、Popular Pages、Topics、Classics、Latest、相关主题与全部图表共同发现。 |
| **TradingView** | NV。 | NV。 | NV。 | NV。 |

---

## 03 · 矩阵 C：互动与长期复利

| 样本 | 交互 | 内容档案 | 长期价值：什么会复利 |
|---|---|---|---|
| **TradingLabb 当前基线** | 地图探索、观察弹层、修订时间线等真实存在；Map SVG 节点键盘不可达，部分弹层与移动菜单键盘行为不完整。 | 9 个命题条目、93 条观察、11 篇文集、17 条 Ledger、Map 15 节点／20 边；公开入口和版本一致性仍有缺口。 | 判断、证据、关系与修订可形成复利；前提是共享真源、稳定链接和可见上下文。 |
| **A24** | 完整动画与 hover NV；可确认电影、会员、剧院和商品之间的跨入口关系。 | 影片与相关物件、活动构成长期作品世界；完整历史档案未审计。 | 作品相关物件、空间与社群关系增加作品寿命；不适合直接转成商业功能清单。 |
| **Readymag** | 类别筛选、作品链接；完整建站交互不属于本研究。 | 编号化 Design Stories、Almanac 与 Examples 形成不同层次的档案。 | 示例、教学和完整作品互相增值；旧案例可成为长期学习材料。 |
| **Experimental Jetset** | Search、Filters、Image／Text；同一档案切换视图。 | 从 1996 延续至当前，时间与媒介元数据稳定。 | 一致元数据让作品跨年代仍可比较；弱层级排版本身成为长期识别。 |
| **Are.na** | 保存、组织、搜索、连接；Block 可显示所在其他 Channels，形成 learning trail。 | 递归 Channel、权限、来源、描述与 alt-text 共同保存语境。 | 同一材料每进入一个有价值的新语境，关系资产就增加，而非复制内容副本。 |
| **The Creative Independent** | People、Random、Library、精选与 PDF 等重入机制。 | 长期访谈、人物与十周年精选；官网自述规模不是独立审计。 | 旧访谈经人物、主题、精选与周年综合反复获得意义；回访同一问题形成品牌资产。 |
| **Farnam Street** | Start Here、Subscribe、Listen、Order、Learn more 等不同参与动作。 | Mental Models、文章、Newsletter Archive、Podcast 与 Books 构成跨媒介概念库。 | 同一概念在新文章与不同媒介中重复被使用，概念网络与入口价值增加。 |
| **Stratechery** | Search、主题探索、Email／RSS、年度回顾内大量回链。 | Concepts／Companies／Topics、日期入口与 13 年年度回顾；日期页可见范围不等于全站范围。 | 稳定概念、旧文回链、年度综合和公开纠错持续增加作者可信度。 |
| **ARK Invest** | 专题模块入口可确认；完整交互与 Research 索引 NV。 | 第 10 年 Big Ideas 与专题章节形成年度系列；历史完整性未审计。 | 年度命题可复用为专题、作者作品与后续研究；前提是保留版本而非覆盖预测。 |
| **Oaktree／Howard Marks** | Read／Listen；首页 View All 与 Memos 等入口；完整筛选 NV。 | 官方《The Complete Collection》汇总 1990–2025 公开备忘录，保留时间和目录。 | 原始备忘录积累为可归纳的思想体系；合集增加旧文价值，时间序列保留证据。 |
| **MacroMicro** | 图表卡、集合与相关集合可确认；完整账户功能与交互未测试。 | 指标按主题和资产持续更新；完整历史版本能力未研究。 | 同一指标被更多集合和研究引用时，观察入口与上下文增加；实时数据维护也是持续成本。 |
| **Our World in Data** | 图表选择、下载、嵌入、CSV／JSON；嵌入可随选择变化，并有更新／冻结版本。 | 主题页、经典内容、数据页、逐来源、加工说明、更新和引用形成可维护档案。 | 数据更新、来源说明、解释、引用和冻结版本共同提高可复用性与可信度。 |
| **TradingView** | NV。 | NV。 | 不作当前判断；补测前不参与设计论证。 |

---

## 04 · 什么会随时间增加价值

本表把“长期价值”具体到资产，而不是笼统写“内容沉淀”。

| 样本 | 会复利的资产 | 复利发生的动作 | 对 TradingLabb 的可用转译 |
|---|---|---|---|
| **TradingLabb 当前基线** | 命题、观察、关系、报告、Ledger | 新证据进入旧命题，判断被修订，旧内容被重新连接 | 优先保证版本一致、关系上下文和公开修订可见；不是先增加内容实体 |
| **A24** | 作品及其文化语境 | 同一作品进入放映、剧本、物件与活动 | 同一研究问题由不同现有内容类型承接，但不增加商业周边 |
| **Readymag** | 案例、知识、人物史 | 案例被教学引用，教学再回到完整作品 | 方法与真实报告互链，精选入口说明为何值得读 |
| **Experimental Jetset** | 长期作品档案 | 以统一时间／媒介元数据持续追加 | 稳定条目的元数据和视图比重新包装每个时期更重要 |
| **Are.na** | 内容之间的关系与学习轨迹 | 同一 Block 被连接到新的有意义 Channel | 一条观察进入多个命题时保留出处、关系理由与反向路径 |
| **The Creative Independent** | 访谈与创作者经验 | 人物、主题、精选、周年出版重新激活旧作 | 阶段性重读旧命题和旧文集，保留原始版本 |
| **Farnam Street** | 可重复使用的概念 | 概念跨文章、邮件、播客、书籍与课程出现 | 让 Method／Framework 与真实研究案例双向引用，避免空理论 |
| **Stratechery** | 概念体系与作者信任 | 新文章复用旧概念，年度回顾综合，错误被公开修正 | 用阶段综合与 Ledger 表达判断演变，并披露相关利益边界 |
| **ARK Invest** | 年度主题与专题研究 | 总报告拆为章节，章节由作者与后续研究承接 | 报告章节可独立链接、署名、修订；当时预测与当前更新分开 |
| **Oaktree／Howard Marks** | 长期备忘录与反复出现的原则 | 时间序列积累后被合集重新编辑 | 旧 Essay／Thesis 可形成主题精选，但不得覆盖历史原文 |
| **MacroMicro** | 指标及其集合语境 | 指标被更新、加入集合并与其他集合关联 | 仅为真实持续观察的图表建立日期、口径、用途与命题关系 |
| **Our World in Data** | 数据、解释、来源与版本 | 数据被维护，方法被说明，结果被引用或冻结 | 最小转译是证据与版本可核验，不是先建 API 或下载平台 |
| **TradingView** | NV | NV | 补测前不提炼机制 |

---

## 05 · 不值得复制什么

| 样本 | 不应直接复制 | 原因 |
|---|---|---|
| **TradingLabb 当前基线** | 把既有编号卡、网格或地图样式机械扩展到更多页面 | 当前问题包含入口、上下文与元数据一致性，不是视觉组件数量不足 |
| **A24** | 会员、票务、商店、收藏版本；或未经核验的“电影感大图” | 属于其业务与媒介；本轮首屏视觉证据有限 |
| **Readymag** | 建站工具、模板库和协作功能；把研究卡做成纯作品封面 | 研究会需要结论、状态、来源和版本，不只是视觉策展 |
| **Experimental Jetset** | 单一长目录、14px 等宽字体与弱层级作为通用规范 | 首次导向、移动阅读和可访问性需要独立验证 |
| **Are.na** | 社区、公开协作、复杂权限与无限递归结构 | 产品治理和维护成本高；当前只需改善既有关系语境 |
| **The Creative Independent** | 每日访谈、庞大人物库、Random 或周年出版的形式本身 | 依赖真实内容规模与编辑产能；随机入口不是发现问题的完整答案 |
| **Farnam Street** | 泛化人生智慧、媒体墙、课程会员和强订阅漏斗 | 会稀释具体产业判断，并改变公开研究站的语气 |
| **Stratechery** | 日更、订阅制、赞助外观或超出内容量的 taxonomy | 更新承诺和商业关系需要真实运营与披露；分类过多反而增加维护成本 |
| **ARK Invest** | 宏大预测、强行动口号、投资产品转化和过度章节化 | 可能压过不确定性与反证；章节应对应真实问题 |
| **Oaktree／Howard Marks** | 机构策略导航、投资者入口、规模叙事；用长 PDF 代替网页关系 | 个人研究站不需要机构产品架构；合集应增强而非替代可链接档案 |
| **MacroMicro** | 实时行情密度、促销、会员锁标、个性化监控和 AI 入口 | 会把慢研究推向监测与转化；需要持续数据和账户体系 |
| **Our World in Data** | 全球数据库、完整 Grapher、API、空泛的更新日期字段 | 当前最小价值是可信引用；无真实维护能力的元数据会制造假可信度 |
| **TradingView** | 任何所谓当前首页、导航或交互细节 | 本轮未验证，不能将第三方描述或历史报告当作当前事实 |

---

## 06 · 补充样本的专用转译

补充样本不加入 12 个核心样本的完整横表，以避免把不同证据深度混为一谈。

| 补充样本 | 最值得研究的机制 | 可转译到 TradingLabb | 明确不复制 | 证据回指 |
|---|---|---|---|---|
| **立正** | 个人经历、代表写作、访谈、项目与可回链原文的问答共同构成个人世界 | 从问题回到原判断；让作品而非履历证明作者可信度 | 课程、社区、会员、企业合作与公开问答运营 | `02` §04.1；`https://lizheng.ai/` |
| **Ashton** | 一个 was／is 身份标题 + 四项精选作品 + All work | 少量代表性研究与完整档案分层；品牌动作保持单一 | 超长身份标题、多语言入口和作品集语气 | `02` §04.2；`https://ashton.is/` |
| **The Pudding** | 单篇视觉形式可定制，档案编号、月份和短标题保持稳定 | 常规条目轻量化，少数重点报告定制；档案元数据统一 | 每篇都高成本互动、以奖项代替证据 | `02` §04.3；`https://pudding.cool/archives/` |
| **Nippon Design Center** | “提取本质”统一跨媒介项目；领域与媒介交叉筛选 | 准确、留白、材料感服从研究层级；同一对象可有多维入口 | 小字号、庞大分类和没有上下文的空白 | `02` §04.4；`https://www.ndc.co.jp/en/works/` |

---

## 07 · 按问题查样本，而不是选“冠军”

| TradingLabb 要回答的问题 | 首选对照机制 | 不应误读为 |
|---|---|---|
| 首次访问者从哪里开始 | Farnam Street Start Here；Readymag 策展；Our World in Data Classics | 直接复制订阅 Hero 或模板分类 |
| 当前判断与旧研究如何同时出现 | Stratechery 年度回顾；Oaktree 合集；TCI 周年精选 | 首页改成无限最新流，或每年必须制作大型报告 |
| 地图节点如何回到具体命题 | Are.na 的连接与学习轨迹 | 复制社区、Block 实体或更多网络图 |
| 方法与真实研究如何互证 | Farnam Street 概念复用；Readymag 教学到完整作品 | 新增脱离案例的理论内容 |
| 报告版本与证据如何可信 | Our World in Data 来源／加工／更新／冻结版本；Stratechery 公开纠错 | 在没有维护能力时增加大量元数据字段 |
| 图表何时值得互动 | Our World in Data 的证据探索；MacroMicro 的持续指标；The Pudding 的定制叙事 | 所有报告都加交互图或实时仪表板 |
| 品牌如何克制但有记忆点 | Experimental Jetset 的档案规则；TCI 的编辑隐喻；Ashton 的单一标题表现 | 复制 Courier、深色背景、身份标题或大图风格 |
| 长内容如何渐进阅读 | ARK 章节；Oaktree Read／Listen；OWID Data Insights 到主题页 | 把长文切碎成互不关联的摘要 |
| 旧内容如何继续产生价值 | Oaktree 合集；Stratechery 年度综合；TCI Library；Are.na 多语境连接 | 以覆盖旧版本或重新上传副本实现“更新” |

---

## 08 · 证据覆盖与回指

| 样本 | 本矩阵依赖的证据 | 主要限制 | 研究正文位置 |
|---|---|---|---|
| **TradingLabb** | PHASE 1 当前代码、内容数据与本地运行时走查 | 本阶段未重新运行测试、未新增视觉截图 | `01_CURRENT_STATE_AUDIT.md`；`02` §01.5 |
| **A24** | 首页、Films、官方商店；DOM 图片替代文本与字体清单 | 首页资源未完整加载，完整导航与视觉 NV | `02` §03.1 |
| **Readymag** | Examples、Almanac、Design Stories；Examples DOM 与 computed style | 未完整评估建站工具与桌面构图 | `02` §03.2 |
| **Experimental Jetset** | 首页、Archive；实际字体与层级 | 长目录的完整移动与键盘行为未测试 | `02` §03.3 |
| **Are.na** | 首页、Channel 文档、Block 元数据指南 | 未登录测试权限；roadmap 不当已上线功能 | `02` §03.4 |
| **The Creative Independent** | 首页、About、十周年页；实际排版 | 完整桌面图片节奏有限；规模为官网自述 | `02` §03.5 |
| **Farnam Street** | 首页、Start Here、Mental Models；实际排版 | 未测试会员、课程与转化效果 | `02` §03.6 |
| **Stratechery** | 当前首页、About、Topics、Archives Date；实际排版 | 日期页可见年份不等于全站档案范围 | `02` §03.7 |
| **ARK Invest** | 首页研究流程、Big Ideas 2026 | Research 403；完整导航、筛选与视觉 NV | `02` §03.8 |
| **Oaktree／Howard Marks** | 首页、About、官方 1990–2025 合集 | Insights 文本列表不完整；完整视觉 NV | `02` §03.9 |
| **MacroMicro** | About、Trader’s Insight、集合页文本 | Cloudflare 阻断真实画布；账户功能未测试 | `02` §03.10 |
| **Our World in Data** | 首页、FAQ、Energy、Life Expectancy 数据页；实际排版 | 未测试所有下载与 API；官网数量非独立计数 | `02` §03.11 |
| **TradingView** | 仅记录访问失败 | 当前内容、视觉、导航和交互均 NV | `02` §03.12 |
| **立正** | 首页官网与浏览器 DOM／computed style | 未测试问答正确性、账户与社区功能 | `02` §04.1 |
| **Ashton** | 首页官网与浏览器 DOM／computed style | 未评价全部项目；无获奖标签证据 | `02` §04.2 |
| **The Pudding** | About、Archive；实际排版与官网奖项表 | 未逐篇测试视觉论文 | `02` §04.3 |
| **Nippon Design Center** | 首页、About、Projects；实际排版 | 未逐项目审计；小字号实测不等于可访问性结论 | `02` §04.4 |

---

## 09 · 矩阵结论与使用边界

1. **没有一个样本应被整体复制。** A24 的品牌世界、Are.na 的关系结构、OWID 的证据链和 Oaktree 的长期合集分别解决不同问题。
2. **TradingLabb 当前最值得继续投资的是“判断—证据—关系—修订”的连续性。** 这与 PHASE 1 发现的入口漂移、版本不一致和节点上下文丢失直接相关。
3. **视觉系统应在 IA 与内容真源之后形成。** 否则 Courier、深色、大图或滚动互动只会掩盖结构问题。
4. **后续若引用矩阵中的单元格，必须同时带回限制。** 尤其不能把 ARK 的 403、MacroMicro 的验证页、A24 的未完整加载和 TradingView 的访问失败省略成“已全面审计”。
5. **本矩阵不提供优先级评分或施工清单。** 下一阶段需在 HSN 审核后，先研究信息架构与各入口任务。

**矩阵状态：DRAFT · HUMAN REVIEW。仅供 PHASE 2 审核与 PHASE 3 研究引用。**
