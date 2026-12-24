# TradingLabb V3.0 · PHASE 3 信息架构研究

> **DRAFT · HUMAN REVIEW**  
> 研究日期／外部资料访问日期：2026-12-22  
> 上游输入：PHASE 1 当前状态审计、PHASE 2 全球竞品研究、V2 既有架构契约与本轮任务要求。  
> 阶段边界：只研究 Sitemap、导航、内容关系、入口、出口与探索路径；不进入 PHASE 4 的视觉系统、字体、色彩、页面设计或原型定稿。  
> 本轮执行：**零业务代码、零业务数据、零 Schema、零新实体、零新路由、零新页面、零 Commit、零 Push。**  
> 本文性质：供 HSN 审核的结构方案，不代表已经批准实施，也不代表已经完成用户测试或 WCAG 合规审计。

---

## 00 · 一页结论

### 0.1 核心诊断

TradingLabb 当前的问题不是“页面不够多”，而是**已有内容之间的语义和语境没有完整传递到用户入口与出口**：

1. **研究报告已有 8 份，却仍在“日志 JOURNAL”分组下。** 报告是长期研究成果，不是日志的时间流附属物；首页另维护 6 张报告卡，又形成第二套入口顺序与覆盖范围。
2. **Method／Framework／System 被放在“命题 THESIS”下。** 它们回答“如何研究、判断与行动”，与“我现在相信／怀疑什么”相关，但不是同一种内容。
3. **NOW 已保存部分 Observation → Map／Thesis 关系，却没有在观察弹层中形成出口。** 用户能看到“发生了什么”，却不能沿这条观察进入“发生在哪里”或“形成了什么判断”。
4. **Map ↔ Thesis 有真实关系，但链接丢失具体目的地。** Map 找到具体 `thesisId` 后仍统一去命题列表；ThesisDetail 找到关联节点后仍统一去地图首页。
5. **Revision 链路反而是当前最完整的差异化入口。** 首页 What Changed、Ledger、Journal 与 ThesisDetail 已能回答“什么判断发生了变化”，不应在重构中被削弱。
6. **Footer 的 ARCHIVE_TREE 只是静态文本。** 它表达了长期知识树，却没有承担实际的档案再进入功能。

### 0.2 推荐

**推荐方案 B：保留底层认知架构，重新组织用户入口。**

目标顶栏为七个直接入口／分组：

```text
当下 NOW → /
世界 WORLD → /map、/cycle、/dimensions
研究 RESEARCH → /research（研究报告）、/thesis（命题）
方法 METHOD → /method、/framework、/system
档案 ARCHIVE → /journal、/essays
无为 WUWEI → /wuwei
HSN → /manifesto（直接链接，取消单项下拉）
```

这不是把 Thesis 与 Research Report 合并。`RESEARCH` 是**用户任务分组**，子项必须明确区分“研究报告”与“命题”；二者仍是并行研究产出，不是固定父子关系。

### 0.3 为什么不直接选 A 或 C

- **A 太保守。** 它能修复双源入口和断链语境，却保留“Research 属于 Journal、Method 属于 Thesis”的首次理解成本。
- **C 有长期价值，但不宜一次性满负荷实施。** 编辑策展能帮助旧内容重新进入，却会增加选题、入选理由、顺序与维护责任；如果没有克制，它会变成另一套手工 taxonomy 和内容双源。
- **B 是当前最小而有效的结构变化。** 物理路由、内容实体、认知真相源全部不动，只改任务分组、入口和上下文连续性。
- **从 C 有边界地吸收三条原则：** 给首次读者一个明确起点；每个精选入口说明“为什么从这里开始”；定期让旧研究、旧命题与旧文章重新进入。不新增 Theme／Focus／Work 页面或注册表。

### 0.4 首次认识 TradingLabb 的建议顺序

这是一条**内容理解顺序，不是强制用户逐页经过的漏斗**：

```text
他正在观察什么
  → 这些变化处在什么产业与周期语境
  → 他完成了什么研究、形成了什么可证伪判断
  → 什么证据曾改变这些判断
  → 他用什么方法、框架与系统约束自己
  → 他如何理解不行动
  → 这些长期积累如何构成 HSN 的作者身份
```

对应现有载体：

```text
HOME / NOW
  → MAP / CYCLE / DIMENSIONS
  → RESEARCH REPORT / THESIS
  → JOURNAL / LEDGER / REVISION
  → METHOD / FRAMEWORK / SYSTEM
  → WUWEI
  → MANIFESTO + 全站纵向 BODY OF WORK
```

`BODY OF WORK` 是长期认知资产的解释层，不是这条链末端必须新增的网页。

---

## 01 · 基线、证据与判断纪律

### 1.1 当前基线

本文的“当前”以 2026-12-22 实码复核和 PHASE 1 已核验结果为准：13 个静态公开页面、Thesis 与 Essay 两类动态详情、8 个公开报告路由；9 个命题、93 条 Observation、11 篇 Essay、17 条 Ledger；Map 为 15 个节点、20 条边。

V2 文档用于继承认知契约，不用于替代当前实码。尤其是 V2-03 中“单命题页不存在”“Research 尚未上线”等描述已经过期，不能再次写成当前缺口。

### 1.2 证据等级

- **[C] Current code**：当前代码可直接确认的路由、字段、链接与渲染行为。
- **[P] PHASE evidence**：PHASE 1／2 已记录并在本轮沿用的实测事实。
- **[H] Historical contract**：V2 已锁定或经人工裁决的语义边界；不等于当前已经实现。
- **[W] Web authority**：本轮读取的 NN/g、W3C 官方资料，只支持方法与验证原则。
- **[J] Judgement**：本文对入口、分组与路径的设计判断，不是用户研究结果。
- **[NV] Not verified**：没有真实用户行为、分析数据或原型测试支撑的内容，不作效果承诺。

### 1.3 IA、导航与页面不是同一个概念

- **认知架构**：内容各自是什么、谁拥有真相、彼此如何形成纵向证据。
- **物理 Sitemap**：现有 URL／hash 路由与详情页层级。
- **逻辑 Sitemap**：用户按任务理解的内容分组。
- **导航**：这些分组在顶栏、移动菜单、页内与 Footer 中如何被到达。
- **编辑路径**：跨分组的推荐阅读顺序，不取代内容本身，也不改变真相源。

因此，方案 B 可以改变用户入口，而完全不改物理路由；方案 C 可以增加编辑阅读顺序，而不建立新内容实体。NN/g 也明确区分 IA 与导航，并将 tree testing 用于检查关键内容能否被找到。[Nielsen Norman Group](kimi-cite://web?url=https%3A%2F%2Fwww.nngroup.com%2Farticles%2Fia-study-guide%2F&text=Tree%20testing%20allows%20us%20to%20test%20a%20proposed%20information%20architecture%20to%20see%20if%20users%20can%20find%20key%20items. "citation")

### 1.4 本阶段明确不做

- 不新增 NOW、WORLD、LEDGER、FOCUS、RESEARCH、BODY OF WORK、DISTRIBUTION、ABOUT 或 404 页面。
- 不新增 Focus、Work、Theme、Proof、Distribution 等业务实体或 Schema。
- 不把 Canonical Theme 变成行业分类 UI。
- 不因为竞品具有搜索、筛选、社区、Newsletter、关注或分享机制，就为 TradingLabb 增加同类产品。
- 不要求每份 Research Report 都必须关联 Thesis；当前数据不支持这种全量假设。
- 不把 Map 节点状态变化或 Essay 版本变化混入 Research Ledger。
- 不用设想中的点击率、成功率或“提升百分比”证明任一方案。

---

## 02 · 当前物理 Sitemap 与导航树

### 2.1 当前公开 Sitemap [C]

```text
/
├── /manifesto
├── /system
├── /thesis
│   └── /thesis/:id
├── /essays
│   └── /essays/:id
├── /map
├── /cycle
├── /dimensions
├── /wuwei
├── /framework
├── /method
├── /journal
└── /research
    └── /research/report-1 … report-8
```

补充边界：

- 报告正文使用 `@锚点` 后缀定位章节；锚点不是新页面。
- 未知路径通过 `App.tsx` 的 `default` 分支返回首页，而不是显示独立的未找到状态。
- `useHashRoute` 原样返回 hash，并在路由切换时滚动到顶部。
- `#/after-hours` 属于隐藏区，不进入公开 IA，也不在本文重新设计。
- 当前没有独立的 NOW、WORLD、LEDGER、FOCUS、BODY OF WORK、DISTRIBUTION 或 ABOUT 路由。

实码位置：`app/src/App.tsx:37-65`、`app/src/hooks/useHashRoute.ts`。

### 2.2 当前顶栏导航树 [C]

```text
当下 NOW
└── /

世界 WORLD
├── /map
├── /cycle
└── /dimensions

命题 THESIS
├── /thesis
├── /method
├── /framework
└── /system

日志 JOURNAL
├── /journal
├── /essays
└── /research

无为 WUWEI
└── /wuwei

HSN
└── /manifesto
```

实码位置：`app/src/data/domains/site.ts:31-65`。

当前结构的特点：

- `NOW` 是首页的直接链接，不是独立栏目页。
- `WORLD`、`THESIS`、`JOURNAL` 是分组标签，不是可访问的独立聚合路由。
- `HSN` 只有一个子项，却仍形成分组层级。
- 桌面组通过点击展开下拉；移动菜单展开全部子项。
- Logo 与“当下 NOW”都可回首页。
- Footer 的 `ARCHIVE_TREE` 在 `Layout.tsx:175-218` 中全部为静态文本，不是内部链接。

### 2.3 页面层级

| 层级 | 当前对象 | 用户含义 | 结构问题 |
|---|---|---|---|
| L0 | 全站 Layout、顶栏、Footer | 全站定位与持续导航 | 顶栏可用；Footer 知识树不可点击 |
| L1 | Home | 当下观察、精选研究、判断变化的总入口 | 同时承担品牌、观察、研究与修订，路径优先级不够明确 |
| L2 | 各栏目聚合页 | Map、Thesis、Research、Journal 等 | 导航分组与内容语义并不总一致 |
| L3 | ThesisDetail、EssayDetail、ReportPage | 可深入阅读的具体对象 | Thesis／Report 的跨对象出口不对称 |
| L4 | 报告 `@锚点`、Map 当前节点、NOW 弹层 | 页内定位或临时状态 | 部分状态不能作为可靠、可分享的精确目的地 |

这里最重要的区分是：**导航层级不等于真相层级，详情层级也不等于业务父子关系。** 例如 Report 与 Thesis 可以出现在同一个 RESEARCH 任务组，但二者并不因此形成父子关系。

---

## 03 · 全页面入口—内容—出口审计

> “无页内出口”不等于用户无法离开；全站顶栏仍然存在。下表只记录正文与组件提供的上下文路径。

| 页面／视图 | 当前主要入口 | 核心内容职责 | 当前页内出口 | 主要断点 |
|---|---|---|---|---|
| Home `/` | Logo、NOW、直接访问 | NOW 日历、观察弹层、洞箫切片、研究精选、What Changed | 研究卡进报告；洞箫按关系进具体 Thesis 或 Map；What Changed 进具体 Thesis | 研究卡手工维护且仅 6 份；观察弹层没有关系链接 |
| Manifesto `/manifesto` | HSN 单项分组 | 作者宣言与身份 | 未发现正文内部 `href` | 作者认知主要依赖全站导航，缺少有语境的作品入口 |
| System `/system` | THESIS 分组、Framework 等关系链接 | 决策、行动／不行动与交易系统 | 可去相关 Essay、Wuwei | 被归入 Thesis，容易模糊“判断”与“系统” |
| Thesis `/thesis` | THESIS 分组、Map、首页洞箫、其他页内链接 | 命题注册表与状态总览 | 进入具体 `/thesis/:id` | 是 Map 多个具体关系的统一落点，用户需二次寻找 |
| ThesisDetail `/thesis/:id` | Thesis、What Changed、Journal、洞箫 | 单个可证伪判断、证据、反证、假设、失效条件、变化记录 | 可去 Map、Journal；Ledger 呈现判断变化 | 已找到关联节点却仍统一回 `/map`，丢失节点语境 |
| Essays `/essays` | JOURNAL 分组、相关文章关系 | 长文集合 | 进入具体 `/essays/:id` | 与 Research 同属 Journal，作品与修正史边界不清 |
| EssayDetail `/essays/:id` | Essays、Map／System 等已有关系 | 完整文章与延伸阅读 | `essay.related` 与其他文章可连接 Method、Map、Journal、Thesis、System、Manifesto、Wuwei 等 | 已有关系基础较好，不应误写成内容孤岛 |
| Map `/map` | WORLD 分组、ThesisDetail、洞箫 | 产业节点、边、阶段与关联命题 | 节点详情可去 Thesis；节点之间可切换 | 遍历到具体 `tid` 后仍统一链接 `#/thesis`；无节点参数目的地 |
| Cycle `/cycle` | WORLD 分组 | 周期与位置语境 | 可去 System | 从周期进入具体研究／命题的路径有限 |
| Dimensions `/dimensions` | WORLD 分组 | 多维度观察框架 | 未发现正文内部 `href` | 主要依赖全站导航离开 |
| Wuwei `/wuwei` | 顶栏直接入口、Framework／System 等 | 不行动的原则与判断边界 | 未发现正文内部 `href` | 直接可见性应保留；可向 System／相关 Essay 回补语境 |
| Framework `/framework` | THESIS 分组、Method 等 | 研究流程与思考工具 | 与 Method、System、Wuwei 及 Home、Journal 有真实互链 | 不是“方法体系完全断开”；问题是顶栏归属与入口解释 |
| Method `/method` | THESIS 分组、Framework、Essay 等 | 如何研究、形成与检验判断 | 可去 Home、Map、Thesis、Journal | 与 Framework 已有连接；需从 Thesis 的从属语义中释放 |
| Journal `/journal` | JOURNAL 分组、ThesisDetail、Method 等 | 叙事日志与 Ledger 派生视图 | Ledger 行与叙事 item 可进入具体 ThesisDetail | 是 Revision 的重要入口；同时容纳 Research 使组义混杂 |
| Research `/research` | JOURNAL 分组、首页报告卡 | 8 份报告的总索引 | 进入 `/research/report-1 … report-8` | 与首页双源维护；在“日志”下不易被首次用户发现 |
| ReportPage `/research/report-*` | Research、首页部分报告卡、直接 hash | 长期研究成果、章节与 `@锚点` 定位 | 明确内部出口主要回 Research | `ReportMeta` 没有 Thesis／Map 关系字段；不能假定存在全量关联 |
| NOW 观察弹层 | Home 日历日格 | 某日 Observation 与 WatchDate | 关闭弹层；没有对象级内部链接 | `mapNodeId`／`thesisId` 已存在于部分数据，但未被渲染成出口 |
| Footer ARCHIVE_TREE | 全站底部 | 静态表达知识归档结构 | 无链接 | 只能阅读树，不能用树重新进入旧内容 |

关键实码位置：

- 首页研究卡与 What Changed：`app/src/pages/Home.tsx:38-130`、`:541-582`。
- NOW 观察弹层：`app/src/pages/Home.tsx:469-539`。
- Research 独立清单：`app/src/pages/research/Research.tsx:7-62`。
- Map → Thesis：`app/src/pages/IndustryMap.tsx:229-247`。
- ThesisDetail → Map／Journal：`app/src/pages/ThesisDetail.tsx:105-109`、`:270-290`。
- 报告元信息与出口：`app/src/pages/research/ReportPage.tsx:51-66`、`:286-299`、`:357`。
- Essay 延伸关系：`app/src/pages/Essay.tsx:349-380`、`app/src/data/domains/essays.ts`。
- Method／Framework 关系：`app/src/data/domains/method.ts:13-20`、`framework.ts:8-18`、`:33-52`。

### 3.1 首页研究入口的实际覆盖

当前至少有两套公开研究入口：

```text
Research 页：Report 1、2、3、4、5、6、7、8
首页精选卡：Report 2、1、3、4、5、6
```

这意味着：

- Report 7、8 **并非全站不可达**，仍可从 Research 页进入；
- 但首页不能代表完整报告集合，且首页顺序与 Research 页分别维护；
- 问题不是简单“少两张卡”，而是同一内容入口的范围、顺序与更新责任没有单一约定。

### 3.2 NOW 弹层出口的最终确认

Observation 数据类型已有可选 `mapNodeId`、`thesisId`，见 `app/src/data/domains/now.ts:21-28`。但当前弹层只渲染：

- 待验证标签、备注及关联观察标题；
- 当日观察标题与摘要；
- 关闭操作。

它没有使用上述关系字段生成 Map 或 Thesis 链接。因此，“观察 → 地图／命题”的核心断点是**展示与导航未消费已有关系**，不是要求重建一套 Observation 数据。

### 3.3 不能误判为断开的已有关系

以下能力已经存在，应在后续方案中复用而非重做：

1. 首页 What Changed 从 Ledger 派生每个命题的最新变化，并进入具体 ThesisDetail。
2. 首页洞箫的 `primaryHomeOf`：有关联命题的 Map 节点会进入具体 ThesisDetail，没有命题的节点才进入 Map。
3. Journal 的 Ledger 行与叙事 item 均可进入具体 ThesisDetail。
4. Method 与 Framework 已有真实互链，Framework 还连接 System、Wuwei、Home、Journal。
5. EssayDetail 已有 `related` 与其他文章延伸关系。
6. Cycle 有 System 出口，System 有 Essay／Wuwei 出口。

因此，PHASE 3 的任务不是“给全站第一次建立关系”，而是**把已经存在的关系变成更准确、更连续、更容易理解的路径**。

---

## 04 · 当前关系图与主要探索路径

### 4.1 当前关系图

```text
                              ┌──────────────┐
                              │  MANIFESTO   │
                              └──────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│ HOME / NOW   │──────▶│ MAP          │──────▶│ THESIS LIST  │
│              │       │ 具体节点语境 │       │ 丢失具体命题 │
│ 观察弹层     │  ✕    └──────▲───────┘       └──────┬───────┘
│ 有字段，无出口│            │                     │ 手动再选
└──────┬───────┘            │                     ▼
       │                    │              ┌──────────────┐
       │ What Changed       └──────────────│ THESIS DETAIL│
       └──────────────────────────────────▶│ 找节点，回总图│
       │ 具体 Thesis                        └──────┬───────┘
       │                                          │
       ▼                                          ▼
┌──────────────┐                          ┌──────────────┐
│ JOURNAL      │◀─────────────────────────│ LEDGER 投影  │
│ 叙事 + 修订  │                          └──────────────┘
└──────────────┘

┌──────────────┐       ┌──────────────┐       ┌──────────────┐
│ HOME 精选 6  │──────▶│ REPORT 1…6   │       │ METHOD       │
└──────────────┘       └──────┬───────┘       │ FRAMEWORK    │
                              │               │ SYSTEM       │
┌──────────────┐              ▼               │ 已有互链     │
│ RESEARCH 8   │──────▶ 回 Research            └──────────────┘
└──────────────┘

ESSAYS ──▶ ESSAY DETAIL ──▶ related／其他文章（已存在）
CYCLE ──▶ SYSTEM ──▶ ESSAY / WUWEI（已存在）
```

这张图表示链接能否保留上下文，不表示认知上的父子关系。

### 4.2 当前主要探索路径

以下是实码可支持的典型路径，不是基于真实用户行为的统计结果。[C][J][NV]

#### 路径 1 · 首次理解

```text
Home
  → 自选研究卡／洞箫／What Changed
  → Report 或 ThesisDetail 或 Map
  → 主要依赖顶栏重新选择下一站
```

**问题：** 首页提供多个入口，却没有稳定解释“先观察、再研究、再判断、再看修正”的关系。用户能理解单篇内容，但不一定能理解全站是一套持续研究系统。

#### 路径 2 · 从世界观察到判断

```text
Home → NOW 日历 → 观察弹层 → 关闭
```

或：

```text
Home → 洞箫 → 具体 ThesisDetail（有命题节点）
             → Map（无命题节点）
```

**判断：** 洞箫已经部分承担关系导航，不能一概写成失效；真正明确缺失的是 NOW 日历弹层的对象级出口。

#### 路径 3 · 产业研究

```text
WORLD → Map → 选择节点 → 查看关联命题 → Thesis 列表
      → 再次选择命题 → ThesisDetail → Map 总图
```

**问题：** 两次丢失精确目的地。用户不是只多点击一次，而是需要重新建立“我刚才是从哪个节点、哪个判断来的”语境。

#### 路径 4 · 报告深读

```text
JOURNAL → Research → Report → 章节／@锚点 → Research
```

或：

```text
Home → 精选报告（仅 1…6 的重排子集）→ Report → Research
```

**问题：** 报告能深读，但横向进入 Map、Thesis、Method 的路径有限；由于当前报告没有这些关系字段，不能靠设计稿假定关系已经存在。

#### 路径 5 · 判断变化与回访

```text
Home → What Changed → 具体 ThesisDetail → Journal / Ledger
```

或：

```text
JOURNAL → Ledger／叙事条目 → 具体 ThesisDetail
```

**判断：** 这是当前最完整、最符合“Observe change. Update beliefs.”的路径，应成为所有方案的保留基准。

#### 路径 6 · 方法学习

```text
THESIS 分组 → Method ↔ Framework → System → Essay / Wuwei
```

**问题：** 关系本身存在，主要成本发生在入口命名：“为什么方法在命题里面？”而不是“方法页完全没有路”。

### 4.3 内容入口与出口的类型

| 类型 | 当前已有 | 当前缺失或不稳定 |
|---|---|---|
| 全局入口 | 顶栏、Logo、移动菜单 | Footer 树不能点击；未知路径静默回首页 |
| 编辑入口 | 首页研究精选、洞箫、What Changed | 研究精选与 Research 双源；缺少“为什么从这里开始”的统一说明 |
| 关系入口 | Thesis.nodes、MapNode.theses、Essay.related、Ledger.thesisId | Map／ThesisDetail 链接目的地不精确；Observation 关系未展示 |
| 深读入口 | Thesis／Essay 详情、8 份报告、报告章节锚点 | Report 与其他研究对象的关系覆盖有限 |
| 回访入口 | What Changed、Journal、Ledger | 旧报告与旧 Essay 的阶段性再进入较弱 |
| 内容出口 | 具体 Thesis、Map、Journal、Method 等已有链接 | NOW 弹层终止；Manifesto／Wuwei／Dimensions 依赖全局导航 |

---

## 05 · 主要断点与优先级

> 优先级是结构修复顺序，不代表已测量的用户损失。

| ID | 优先级 | 断点 | 证据与影响 | 推荐处置方向 |
|---|---|---|---|---|
| IA-01 | P0 | Research 属于 Journal，Method 属于 Thesis | 分组回答的问题与内容职责不同，首次理解成本高 | B：改为 RESEARCH／METHOD／ARCHIVE 任务组 |
| IA-02 | P0 | 首页与 Research 双源维护报告入口 | 首页 6 份、Research 8 份，范围与顺序可漂移 | A／B／C 均应收敛为同一现有清单来源 |
| IA-03 | P0 | Map → Thesis 丢失具体命题 | 已遍历 `tid`，却统一进入 `#/thesis` | 直接改用已有 `#/thesis/:id` |
| IA-04 | P0 | ThesisDetail → Map 丢失具体节点 | 已找到关联节点，却统一进入 `#/map` | 同一 Map 路由增加节点定位状态；方案见 §8.5 |
| IA-05 | P0 | NOW → Map／Thesis 没有出口 | 关系字段已存在，弹层只展示标题和摘要 | 仅在真实字段存在时渲染对应链接 |
| IA-06 | P1 | Report 主要回 Research | 深读后难以进入相关判断或方法；但关系并未完整建模 | 先提升 Research 可达性；真实关系逐项审核，不强制全覆盖 |
| IA-07 | P1 | Map 默认首节点与节点可达性 | 未选节点时回退首节点；节点 `<g>` 可点击，PHASE 1 实测无 role／tabIndex | 节点定位与键盘路径一起验证，不只做视觉修复 |
| IA-08 | P1 | Footer 知识树只是静态文本 | 有长期档案表达，没有再进入能力 | 复用现有路由转成链接；保持树义，不新增分类 |
| IA-09 | P2 | HSN 为单项下拉 | 多一层操作，作者身份入口弱 | HSN 直接链接 `/manifesto` |
| IA-10 | P2 | Manifesto／Wuwei／Dimensions 无正文内部出口 | 内容能被顶栏到达，但阅读后缺少上下文续读 | 只补真实、解释得通的关系，不追求每页链接数 |
| IA-11 | P2 | 未知路径静默渲染 Home | 用户可能把错误地址理解为首页正常状态 | 登记为后续路由状态任务；本阶段不新增 404 页面 |
| IA-12 | P2 | 旧内容的编辑再进入有限 | 内容增加后，单靠时间流与静态树难以形成长期作品感 | 吸收 C 的精选理由与阶段性回顾，不建 Theme UI |

### 5.1 一个不应被修复成“硬关系”的缺口

Report 与 Thesis 的关系应遵守以下规则：

```text
有真实证据关系 → 可以互相链接
没有真实关系   → 保持各自完整，不为了图形完整而硬连
关系尚未建模   → 明确标为后续内容／模型审核，不假装已经存在
```

“所有报告都必须关联命题”既不是当前事实，也不是本阶段需求。Report 与 Thesis 是并行研究产出；固定父子化反而会破坏认知体系。

---

## 06 · 不可改变的认知体系与语义

### 6.1 两层认知链不能互相覆盖

任务要求保留：

```text
WORLD → THESIS → METHOD → FRAMEWORK → SYSTEM
      → REVIEW → REVISION → BODY OF WORK
```

当前 Framework 实码表达的研究主链为：

```text
WORLD → INFORMATION → OBSERVATION → RESEARCH → BELIEF
      → DECISION → ACTION / INACTION → REVIEW → REVISION
```

两者不是同一抽象层：前者是 TradingLabb 的长期内容与认知体系，后者是 Framework 对研究过程的展开。本方案**不改写任何一条链**，而是通过入口与关系让它们可被理解：

| 认知概念 | 当前主要载体 | IA 中的正确位置 |
|---|---|---|
| WORLD | Map、Cycle、Dimensions、Observation | 世界与语境入口 |
| THESIS | Thesis、ThesisDetail | 可证伪判断，不是推荐榜单 |
| METHOD | Method | 如何研究、观察与检验 |
| FRAMEWORK | Framework | 研究流程与思考工具 |
| SYSTEM | System | 决策、行动／不行动的系统约束 |
| REVIEW | NEXT_REVIEW、Framework／Method 的复审语义 | 可观察的复审任务，不保存虚假评分 |
| REVISION | Ledger、ThesisDetail、Journal、What Changed | 判断变化记录与叙事投影 |
| BODY OF WORK | Thesis、Research Report、Essay、Map 及其纵向关系 | 长期认知资产的解释层，不新增页面 |

### 6.2 概念边界

| 概念 | 必须保留的定义 | 对三种方案的硬约束 |
|---|---|---|
| Thesis | HSN 对问题的可证伪判断，可含怀疑、反证、假设与失效条件 | 不改名成“看好”“推荐”或 Focus |
| Focus | HSN 当前研究注意力的声明／视图 | 不建实体、路由、数据文件或算法评分；不持有信念 |
| Research Report | 对行业、链条或公司的长期研究成果 | 与 Thesis 并行；不是普通 Work，也不自动成为 Body of Work 的注册对象 |
| Revision | 判断发生变化的记录 | Ledger 是唯一事实源；不等于普通内容编辑历史 |
| Ledger | conviction 变化的 append-only 事实源 | Journal／Home／ThesisDetail 可投影，不另建真相副本 |
| Journal | 叙事记录与 Ledger 派生视图 | 不把所有 Journal 条目都当成独立长期作品 |
| Body of Work | 作者身份随时间展开的纵向证据与长期认知资产 | Publication ≠ Work；不把全站发布物自动资产化 |
| Distribution | Canonical 内容的表达与外部送达，以及外部观察入口 | 永不直接改变 Belief；不做信念展示层或流量指标层 |
| Theme | 长期问题与聚类视角 | 不建立行业 taxonomy UI；Focus 不得反向注册成 Theme |
| Observation | 当时看到的事实与链条节点 | 单条 Observation 不自动成为独立 Work |
| Map | 可演化的产业认知与关系枢纽 | 节点状态历史是既有 Deferred Gap，不在本阶段伪造 Revision |

### 6.3 Focus 的合法入口方式

Focus 若在未来进入首页，只能是 HSN 亲笔的“我当前重点研究什么”，并满足：

- 用研究问题表达，不写“看好”“推荐”“配置”；
- 链接到至少一个真实 Thesis 或 Map 语境；
- 不由活跃对象数量自动计算；
- 不记录成独立业务事实，不与 Theme 混用；
- 没有真实落点时宁可不展示。

本阶段的 A／B／C 均**不需要新增 Focus 模块**才能成立。

### 6.4 Body of Work 与 Distribution 的 IA 位置

**Body of Work：**

```text
不是新栏目
不是“所有发布物”的列表
不是把 Ledger 复制成第二张作品表

而是：
Observation → Research → Thesis ↔ Evidence → Revision → Essay / Method
这条纵向关系在长期时间中形成的作者证据
```

**Distribution：**

```text
Canonical Work / Research Content
  → Representation
  → 外部平台

外部评论／反驳
  → External Observation
  → HSN 判断是否值得观察
  → Observation / Research Loop
  → 必要时才形成 Revision
```

因此，三种方案都不新增社交入口、平台指标、信念热榜或 Distribution 页面。外部反馈可以进入观察，但不能绕过研究回路改写判断。

---

## 07 · 方案 A：保留现有 IA，优化体验层

### 7.1 定义

不改顶栏分组、不改路由、不改内容实体，只修复入口覆盖、上下文链接、页内导览与可访问性。

### 7.2 Sitemap

物理与逻辑 Sitemap 均保持当前状态：

```text
NOW /
WORLD → MAP / CYCLE / DIMENSIONS
THESIS → THESIS / METHOD / FRAMEWORK / SYSTEM
JOURNAL → JOURNAL / ESSAYS / RESEARCH
WUWEI
HSN → MANIFESTO

详情：
THESIS → THESIS/:id
ESSAYS → ESSAYS/:id
RESEARCH → REPORT-1 … REPORT-8
```

### 7.3 导航结构

完全保留当前六组顶栏：

```text
当下 NOW
世界 WORLD
命题 THESIS
日志 JOURNAL
无为 WUWEI
HSN
```

体验层修复包括：

1. 首页研究卡复用 Research 的现有 8 份清单，不再另维护覆盖范围。
2. Map 的关联命题进入具体 ThesisDetail。
3. NOW 弹层按真实关系提供 Map／Thesis 出口。
4. ThesisDetail 回 Map 时恢复具体节点语境。
5. Footer 树项复用现有路由成为链接。
6. 保持桌面与移动导航顺序一致，并为节点、菜单与弹层补键盘验证。

### 7.4 用户路径

**首次访问：**

```text
Home → 阅读页内导览 → Thesis 或 Research → Journal
```

**研究深读：**

```text
JOURNAL → Research → Report → Research
```

**世界到判断：**

```text
WORLD → Map 节点 → 具体 Thesis → 具体 Map 节点
```

**回访修订：**

```text
Home → What Changed → ThesisDetail → Journal
```

### 7.5 优点

- 改动最少，现有读者的空间记忆不被打断。
- 能解决最明确的工程型断点：双源入口、错误目的地、弹层无出口。
- 不触碰认知体系、真相源或内容实体。
- 适合作为任何后续方案都必须完成的底层修复包。

### 7.6 缺点

- 首次用户仍需理解为什么“研究报告在日志里”。
- Method／Framework／System 与 Thesis 的任务差异仍被顶栏压平。
- HSN 单项下拉与 Footer 的表达成本只能缓解，不能改变分组逻辑。
- 内容增多后，Journal 组会继续承担“日志＋文章＋报告”的宽泛语义。
- 只能优化现有 IA 的可使用性，不能回答整体认知顺序是否清楚。

### 7.7 实施成本与影响

| 维度 | 评估 |
|---|---|
| 结构成本 | **低**：没有导航重组 |
| 代码成本 | **低—中**：入口、链接与弹层修复仍需真实前端工作 |
| 内容成本 | **低—中**：需要补页内导览和少量关系说明 |
| 维护成本 | **中**：宽泛分组保留，未来仍需不断解释 |
| 新路由／实体 | **0／0** |

**代码影响候选：** `Home.tsx`、`Research.tsx`、`IndustryMap.tsx`、`ThesisDetail.tsx`、`Layout.tsx`；如实施 Map 节点参数，还涉及 `App.tsx`／`useHashRoute.ts`。`site.ts` 无需改组。

**内容影响：** 不重写正文；需要统一研究入口说明，并为新增链接编写具体、可理解的链接文本。Report 关系仍按真实证据处理。

---

## 08 · 方案 B（推荐）：保留底层认知架构，重新组织用户入口

### 8.1 定义

物理 Sitemap、内容类型、业务数据与认知真相源全部不变；把顶栏从“概念从属”改成“用户任务”，同时完成 A 的关系修复。

### 8.2 目标 Sitemap

**物理 Sitemap 不变：**

```text
/
├── /manifesto
├── /system
├── /thesis
│   └── /thesis/:id
├── /essays
│   └── /essays/:id
├── /map
├── /cycle
├── /dimensions
├── /wuwei
├── /framework
├── /method
├── /journal
└── /research
    └── /research/report-1 … report-8
```

**用户逻辑 Sitemap 调整为：**

```text
当下 NOW
└── HOME：观察、精选研究、What Changed

世界 WORLD
├── MAP
├── CYCLE
└── DIMENSIONS

研究 RESEARCH
├── RESEARCH REPORTS（研究报告）
│   └── REPORT DETAIL
└── THESES（命题）
    └── THESIS DETAIL
        └── LEDGER / REVISION 投影

方法 METHOD
├── METHOD
├── FRAMEWORK
└── SYSTEM

档案 ARCHIVE
├── JOURNAL：叙事与 Ledger 视图
└── ESSAYS：长期文章与 related 关系
    └── ESSAY DETAIL

无为 WUWEI
HSN → MANIFESTO
```

`RESEARCH`、`METHOD`、`ARCHIVE` 是导航分组，不是新路由；`LEDGER / REVISION 投影` 不是新页面。

### 8.3 导航结构

| 顶栏 | 用户问题 | 子项与目的地 | 语义纪律 |
|---|---|---|---|
| 当下 NOW | 他现在看什么、什么变了？ | 直接到 `/` | 不新增 NOW 页 |
| 世界 WORLD | 变化发生在哪里？ | `/map`、`/cycle`、`/dimensions` | 保留当前稳定分组 |
| 研究 RESEARCH | 他研究出了什么、相信／怀疑什么？ | “研究报告”到 `/research`；“命题”到 `/thesis` | 分组不等于合并两类内容 |
| 方法 METHOD | 他如何研究与约束决策？ | `/method`、`/framework`、`/system` | 不再从属于 Thesis |
| 档案 ARCHIVE | 他写过什么、何时修正过？ | `/journal`、`/essays` | 档案不等于停更，也不等于所有内容自动成为 Work |
| 无为 WUWEI | 什么时候不行动？ | 直接到 `/wuwei` | 保留直接可见性 |
| HSN | 这个作者是谁？ | 直接到 `/manifesto` | 取消单项下拉，不新增 About |

为什么使用“档案 ARCHIVE”而不是“作品 WORK”：

- 避免把 Journal 的全部发布物自动称为长期 Work；
- 避免与 Body of Work 的上位组织概念混为一个页面；
- 允许 Journal 同时保存叙事与 Revision 投影；
- 允许 Essay 保持长期文章价值，而不另建作品注册表。

### 8.4 目标用户路径

#### 路径 1 · 首次访问：先理解，再深入

```text
NOW / HOME
  → 选择一条观察或洞箫语境
  → MAP 节点或具体 THESIS
  → RESEARCH REPORT / THESIS 的证据与失效条件
  → WHAT CHANGED / JOURNAL
  → METHOD / FRAMEWORK / SYSTEM
  → MANIFESTO / WUWEI（按兴趣）
```

首页只需解释下一步，不需要把所有内容做成一列长目录。

#### 路径 2 · 回访：先看判断变化

```text
NOW → WHAT CHANGED → 具体 THESIS DETAIL → JOURNAL / LEDGER
```

这条现有优势路径保持不变。

#### 路径 3 · 深度研究：保留产业与命题语境

```text
WORLD → MAP 节点
      → 具体 THESIS DETAIL
      → 返回同一个 MAP 节点
      → 有真实关系时才进入 REPORT / ESSAY
```

#### 路径 4 · 报告阅读：明确研究成果入口

```text
RESEARCH → 研究报告 → REPORT DETAIL → RESEARCH
```

若某份报告经内容审核确有相关 Thesis、Map 或 Method，可增加对应出口；没有关系时不硬连。

#### 路径 5 · 方法学习：从研究成果反查方法

```text
RESEARCH / THESIS
  → METHOD
  → FRAMEWORK
  → SYSTEM
  → WUWEI / 相关 ESSAY
```

这条路径利用已有互链，不宣称重新建设方法体系。

#### 路径 6 · 长期认识 HSN

```text
MANIFESTO
  → 具体 THESIS / ESSAY / MAP / REPORT
  → JOURNAL / REVISION
  → 理解 BODY OF WORK 是纵向证据，而非一份出版物清单
```

Manifesto 的具体作品出口应在内容阶段由 HSN 选择，不用算法生成“代表作”。

### 8.5 入口与出口修复契约

#### B-1 · 研究入口单一来源

- Research 页继续承接完整 8 份报告。
- 首页若展示“精选”，应复用同一现有清单并明确精选逻辑；不再手工维护另一份报告元数据。
- 若首页只展示部分报告，必须同时提供“查看全部研究”到 `/research`，且不得让用户误以为所见即全部。
- 本方案不规定首页必须展示 8 张卡；它规定**数据范围与内容真相不能双源**。

#### B-2 · NOW 关系出口

```text
Observation.mapNodeId 存在 → 查看它所在的 MAP 语境
Observation.thesisId 存在  → 查看它关联的具体 THESIS
两者都不存在             → 保持观察文本，不生成空链接
```

WatchDate 仍表示待验证任务，不被包装成已经发生的 Revision。

#### B-3 · Map → Thesis

将当前已经遍历到的具体 `tid` 用于现有 `#/thesis/:id`。这不需要新增路由或实体，是目的地准确性修复。

#### B-4 · ThesisDetail → Map

目标不是简单回 `/map`，而是回到关联节点。若采用：

```text
#/map?node=<mapNodeId>
```

必须明确：这只是**同一 `/map` 路由的参数化提案，不是新路由**。它需要后续实施任务修改 `App`／`useHashRoute` 的路由解析，以及 `IndustryMap`／`ThesisDetail` 的节点状态与链接生成，并验证：

- 无效 `node` 的降级行为；
- 默认首节点是否仍合适；
- 刷新、复制链接与前进／后退；
- 键盘进入节点与可见焦点；
- 不产生重复历史记录或意外滚动。

若后续有更简单的现有状态方案，可替换参数形式；本阶段不写码，也不把该 URL 当成已经可用。

#### B-5 · Footer 档案出口

保留“内容最终沉淀为一棵树”的表达，把树项映射到现有路由。Footer 不另建与顶栏冲突的新 taxonomy，也不加入 Focus、Theme、Work、Distribution。

#### B-6 · 导航一致性

桌面与移动保持相同分组、标签和相对顺序。W3C WCAG 2.2 SC 3.2.3 要求跨页面重复的导航机制保持相同相对顺序，除非变化由用户发起。[W3C](kimi-cite://web?url=https%3A%2F%2Fwww.w3.org%2FWAI%2FWCAG22%2FUnderstanding%2Fconsistent-navigation.html&text=Navigational%20mechanisms%20that%20are%20repeated%20on%20multiple%20web%20pages%20within%20a%20set%20of%20web%20pages%20occur%20in%20the%20same%20relative%20order%20each%20time%20they%20are%20repeated%2C%20unless%20a%20change%20is%20initiated%20by%20the%20user. "citation")

链接文本要说明具体目的地，不能只写重复的“了解更多”。W3C SC 2.4.4 要求链接目的能由链接文本或其程序化上下文确定。[W3C](kimi-cite://web?url=https%3A%2F%2Fwww.w3.org%2FWAI%2FWCAG22%2FUnderstanding%2Flink-purpose-in-context.html&text=The%20purpose%20of%20each%20link%20can%20be%20determined%20from%20the%20link%20text%20alone%20or%20from%20the%20link%20text%20together%20with%20its%20programmatically%20determined%20link%20context%2C%20except%20where%20the%20purpose%20of%20the%20link%20would%20be%20ambiguous%20to%20users%20in%20general. "citation")

### 8.6 优点

- 直接回答“第一次来该从哪里理解”的问题。
- 研究报告获得符合内容职责的入口，又不被误并入 Thesis。
- Method／Framework／System 形成可理解的方法任务组。
- Journal 与 Essays 保留长期档案价值，Revision 路径不受损。
- 所有物理路由、页面与业务实体保持原样，迁移风险可控。
- 可分两阶段施工：先导航与单源入口，再精确关系与节点状态。

### 8.7 缺点

- 七个顶栏入口比当前视觉密度更高，后续必须验证桌面 `lg` 附近的空间与移动菜单长度；本阶段不做视觉定稿。
- `RESEARCH` 同时容纳报告与命题，仍需清楚子标签，否则可能再次被读成同一种内容。
- `ARCHIVE` 可能被误读为“旧内容”，需要在组说明中明确它包含持续更新的判断史与长期文章。
- Map 节点定位需要真实路由状态工作，不是只改一个 `href`。
- 仅改入口仍不能自动建立 Report ↔ Thesis 的全量关系，也不应以此为目标。

### 8.8 实施成本与影响

| 维度 | 评估 |
|---|---|
| 结构成本 | **中**：六组变七项，三处组义调整 |
| 代码成本 | **中**：导航配置＋入口收敛＋关系修复＋Map 状态 |
| 内容成本 | **中**：分组说明、首页导览、具体链接文本与真实关系审核 |
| 维护成本 | **低—中**：减少研究入口双源，分组职责更稳定 |
| 新路由／实体 | **0／0**；Map 仅提议同一路由参数化 |

**代码影响候选：**

- 导航与全站出口：`site.ts`、`Layout.tsx`。
- 首页与研究入口：`Home.tsx`、`Research.tsx`。
- 关系路径：`IndustryMap.tsx`、`ThesisDetail.tsx`。
- Map 参数化若获批准：`App.tsx`、`useHashRoute.ts`。
- 报告出口仅在真实内容关系存在时调整 `ReportPage.tsx`；不预设新增字段。

**内容影响：**

- 不重写 Thesis、Report、Essay 正文。
- 新增的只是现有页面的组说明、导览与链接文本，不是新内容实体。
- Report 与 Thesis 的关联按证据逐项审核，不做全量硬连。
- Focus、Body of Work、Distribution 只保留本文语义，不生成新栏目。

---

## 09 · 方案 C：建立更强的编辑式内容架构

### 9.1 定义

在不破坏原有体系、不新增页面／路由／实体的前提下，以 B 的任务分组为基础，在 Home、Research、Thesis、Journal 与 Essays 等现有页面增加**横向编辑阅读路径**。

C 的核心不是再发明一套分类，而是让 HSN 明确告诉读者：

- 为什么这些内容被放在一起；
- 为什么此刻值得重读旧内容；
- 一条观察如何穿过研究、判断、修正和方法；
- 哪些内容是首次读者的入口，哪些适合深入阅读。

### 9.2 Sitemap

物理 Sitemap 仍与 §8.2 完全相同。增加的是现有页面内的编辑视图，不是树的新枝：

```text
现有物理内容树
│
├── 认知归属：WORLD / RESEARCH / METHOD / ARCHIVE / WUWEI / HSN
│
└── 横向编辑路径（只引用现有对象）
    ├── 从这里开始：MANIFESTO → METHOD → 具体 THESIS
    ├── 沿世界进入判断：MAP 节点 → 具体 THESIS → REVISION
    ├── 沿研究进入方法：REPORT → 相关 THESIS（如真实存在）→ METHOD
    └── 沿修正理解作者：WHAT CHANGED → JOURNAL → ESSAY / THESIS
```

这些路径是展示与阅读顺序，不是 Canonical Theme，不是 Focus 清单，也不是 Work Registry。

### 9.3 导航结构

全局导航沿用 B 的七项，避免同时改变两套结构：

```text
NOW / WORLD / RESEARCH / METHOD / ARCHIVE / WUWEI / HSN
```

编辑入口分布在现有页面内部：

| 现有页面 | 编辑职责 | 不做什么 |
|---|---|---|
| Home | 一个首次起点、一个当前研究入口、一个最新修正入口 | 不堆叠多套精选，不复制报告元数据 |
| Research | 解释报告之间的研究问题与阅读顺序 | 不把行业标签变成 Theme taxonomy |
| Thesis | 区分 active／closed／invalidated 的阅读价值 | 不把失效命题藏掉，也不变成推荐榜 |
| Journal | 把叙事、Revision 与相关长期文章重新连接 | 不复制 Ledger，不把日志都称为 Work |
| Essays | 用已有 related 关系形成深读路径 | 不为策展复制文章正文 |
| Manifesto | 由 HSN 选择能理解作者的真实对象 | 不用阅读量自动生成代表作 |

### 9.4 用户路径

**首次读者：**

```text
Home 的“从这里开始”
  → Manifesto / Method
  → 一个具体 Thesis
  → 它的一次真实 Revision
```

**产业读者：**

```text
Map 节点
  → 具体 Thesis
  → 相关 Report 或 Essay（仅真实关系）
  → Journal 中的前因后果
```

**方法读者：**

```text
Method → Framework → System → 相关 Essay → 具体 Thesis 实例
```

**长期回访者：**

```text
What Changed
  → 当前 Revision
  → 旧 Thesis / 旧 Essay / 旧 Report 的编辑再进入
```

### 9.5 编辑维护规则

每条编辑路径至少需要：

1. **入选理由**：为什么是这条路径，而不是任意相关链接。
2. **真实引用**：只指向已有对象与已有路由，不复制正文、状态或 conviction。
3. **关系诚实**：没有证据关系的 Report 与 Thesis 不因叙事需要而硬连。
4. **失效保留**：closed／invalidated Thesis 可作为原则与修正证据，不被编辑审美抹除。
5. **定期复核**：当对象失效、关系变化或入口漂移时，更新或撤下路径。
6. **单一责任**：每条路径有明确维护者 HSN；算法只整理，不决定什么值得被看见。

### 9.6 优点

- 最能解释“这些内容不是孤立文章”，并体现 HSN 的作者选择。
- 旧内容可通过阅读路径重新进入，而不是只依赖发布时间。
- 能把 PHASE 2 的合集、回顾、关系语境与渐进阅读原则转成自己的机制。
- 不新增实体也有发挥空间：编辑层只引用，不占有认知真相。

### 9.7 缺点

- 内容运营与复核成本最高；路径越多，维护责任越重。
- 手工清单容易再次形成入口双源、过期顺序与选择偏差。
- 如果缺少入选理由，编辑策展会退化为“更多卡片”。
- 如果把行业主题固化成永久分类，就会撞上 Theme／Focus 的既有边界。
- 同时实施 B＋C 会让导航、首页和内容维护一起变化，难以判断收益来自哪一层。

### 9.8 实施成本与影响

| 维度 | 评估 |
|---|---|
| 结构成本 | **中—高**：B 的分组变化＋横向编辑层 |
| 代码成本 | **中**：多个现有页面的编辑入口与关系呈现 |
| 内容成本 | **高**：路径设计、入选理由、复核与撤下机制 |
| 维护成本 | **高**：若没有严格数量限制，会持续膨胀 |
| 新路由／实体 | **0／0**；但不等于没有内容配置工作 |

**代码影响候选：** B 的全部候选文件，加上 `Thesis.tsx`、`Journal.tsx`、`Essays.tsx`、`Essay.tsx`、`Manifesto.tsx` 等现有页面的编辑入口。优先复用现有 `related` 与关系字段；策展引用不能成为第二份正文或状态真相源。

**内容影响：** 三种方案中最大。HSN 需要决定首批路径、入选与撤下理由，并持续复核。本文不建议现在一次性建立完整编辑体系，只建议把三条原则纳入 B 的后续内容规范。

---

## 10 · 三方案比较与最终推荐

### 10.1 比较矩阵

| 维度 | A · 体验优化 | B · 重组入口（推荐） | C · 编辑式架构 |
|---|---|---|---|
| 物理路由 | 不变 | 不变 | 不变 |
| 顶栏结构 | 保留当前六组 | 七项任务分组 | 沿用 B，页内增加编辑路径 |
| 首次理解 | 有改善，仍受旧组义限制 | 最清楚地分离研究、方法、档案 | 最强，但依赖持续策展质量 |
| Research 入口 | 仍在 Journal | 提升到 RESEARCH 组 | 同 B，并增加研究阅读顺序 |
| Thesis／Report 区分 | 保留 | 明确区分子项 | 可通过路径解释，但仍有硬连风险 |
| Map／Thesis 语境 | 修复 | 修复 | 修复并用于编辑路径 |
| 旧内容再进入 | 有限改善 | 依靠 Archive、Footer 与关系 | 最强 |
| 代码成本 | 低—中 | 中 | 中 |
| 内容成本 | 低—中 | 中 | 高 |
| 长期维护 | 中 | 低—中 | 高 |
| 双源风险 | 修复报告入口 | 修复报告入口 | 新增策展清单漂移风险，需约束 |
| 新页面／实体 | 0／0 | 0／0 | 0／0 |
| 当前适配度 | 可作为修复包 | **最适合当前** | 适合分阶段吸收，不宜一次铺满 |

### 10.2 推荐理由

1. **当前已具备重估 Research 入口的内容基础。** V2-28 曾约定至少 3 份真实报告后重开 IA 裁决；当前已有 8 份公开报告，继续把 Research 作为 Journal 附属入口已缺少内容理由。
2. **B 解决的是当前最主要的问题。** 它同时处理首次理解、研究可达性和上下文连续性，而不是只改外观或增加更多卡片。
3. **B 不破坏既有认知资产。** Thesis、Focus、Report、Revision、Body of Work 与 Distribution 的语义都不需要重写。
4. **B 保留回退能力。** 物理路由不变，导航与入口可独立审核；Map 参数化可后置，不阻塞导航决策。
5. **C 的价值可以渐进获得。** 先建立 B 的稳定分组，再通过少数真实编辑路径验证维护成本，比一次性建设完整编辑架构更安全。

### 10.3 推荐决议草案

> **建议 HSN 原则性选择 B，并将 A 的关键修复作为 B 的必要组成；将 C 限定为后续少量编辑路径，而非同步建设的新分类系统。**
>
> 本决议仍是 DRAFT，需经人工审核与后续结构验证后才能进入实施。

---

## 11 · 推荐 B 的分阶段范围

> 以下只是后续任务边界建议，不是本轮已经执行的 Roadmap 或代码修改。

### P0 · 先修语义与明显断点

| 工作 | 结果 | 明确不做 |
|---|---|---|
| 顶栏按 B 改组 | Research、Method、Archive 可被直接理解 | 不新增分组路由 |
| 报告入口收敛 | Research 为完整清单；首页复用并明确精选／全部关系 | 不复制报告元数据 |
| Map → 具体 Thesis | 保留具体命题目的地 | 不再统一去列表 |
| NOW 关系出口 | 消费已有 `mapNodeId`／`thesisId` | 不重建 Observation 数据 |
| HSN 直接链接 | Manifesto 少一层无必要操作 | 不新增 About |
| 导航标签与顺序 | 桌面、移动一致，链接目的明确 | 不以视觉隐藏问题 |

### P1 · 恢复上下文与档案再进入

| 工作 | 结果 | 前置审核 |
|---|---|---|
| ThesisDetail → 具体 Map 节点 | 保留产业语境 | 是否采用 `#/map?node=…`；路由与历史行为 |
| Map 节点键盘路径 | 节点可理解、可聚焦、可操作 | role、名称、焦点与默认节点行为 |
| Footer 树链接化 | 旧内容可从全站底部重新进入 | 保持与顶栏一致，不造第二 taxonomy |
| Report 真实关系 | 有证据才连接 Thesis／Map／Method | 内容审核与必要的模型任务；不强制全覆盖 |
| Manifesto／Wuwei 等续读 | 少量、有解释的真实出口 | 由 HSN 选择，不用算法生成代表作 |

### P2 · 有边界地验证 C

- 只选择一条首次路径与一条旧内容再进入路径。
- 每条都有 HSN 的入选理由与撤下条件。
- 验证维护成本后，再决定是否扩展。
- 不建立 Theme、Focus、Work 或 Distribution UI。

### 不在本轮范围

- 全站搜索、复杂筛选、标签云或行业 taxonomy。
- 新 NOW／Ledger／About／404 页面。
- 新 Focus／Work／Theme／Proof／Distribution 实体。
- 社交分享、关注、Newsletter、流量指标与外部反馈直连 Belief。
- 任何业务代码、数据、Schema、Commit 或 Push。

---

## 12 · 后续验证计划

### 12.1 先验证结构，再让视觉影响判断

NN/g 说明，tree testing 可在项目早期快速评估 IA 想法，而不必先设计布局、内容与交互。[Nielsen Norman Group](kimi-cite://web?url=https%3A%2F%2Fwww.nngroup.com%2Farticles%2Ftree-testing%2F&text=Tree%20testing%20can%20be%20used%20to%20rapidly%20test%20and%20iterate%20on%20ideas%20for%20information%20architecture%20at%20the%20beginning%20of%20a%20project%2C%20as%20it%20doesn%27t%20require%20designing%20layouts%2C%20content%2C%20or%20interactions. "citation")

因此，后续可用**当前树 vs B 树**执行同任务对比；C 主要涉及页内编辑语境，不能只靠裸树测试评价。

**本轮没有执行 tree testing、卡片分类、可用性测试或模拟用户测试。** 下列均为待执行任务，不是已有结果。

### 12.2 建议任务

| 任务 | 期望落点 | 主要观察 |
|---|---|---|
| 找到完整研究报告集合 | RESEARCH → 研究报告 | 是否误入 Journal／Thesis |
| 找到 HSN 当前的可证伪判断 | RESEARCH → 命题 | 是否把报告与命题混为一类 |
| 找到某判断的失效条件 | 具体 ThesisDetail | 是否理解 Thesis 不是推荐 |
| 找到最近什么判断发生变化 | NOW → What Changed 或 ARCHIVE → Journal | 是否理解 Revision 与时间流差异 |
| 找到如何研究与约束行动的方法 | METHOD → Method／Framework／System | 是否仍先在 Thesis 中寻找 |
| 从产业节点找到关联命题并返回原节点 | WORLD → Map → ThesisDetail → 原 Map 节点 | 语境是否丢失、需要几次重建 |
| 找到作者是谁及其长期作品证据 | HSN → Manifesto → 真实对象 | 是否把 Body of Work 误解为发布清单 |

记录首次选择、最终落点、是否直接到达、错误分支与参与者解释；不先设定一个漂亮但无依据的成功率门槛。若只做小样本定性测试，就不把结果统计化为全站成功率。

### 12.3 导航与焦点验证

W3C SC 2.4.3 要求，当顺序影响意义或操作时，可聚焦组件以保持意义与可操作性的顺序接收焦点。[W3C](kimi-cite://web?url=https%3A%2F%2Fwww.w3.org%2FWAI%2FWCAG22%2FUnderstanding%2Ffocus-order.html&text=If%20a%20web%20page%20can%20be%20navigated%20sequentially%20and%20the%20navigation%20sequences%20affect%20meaning%20or%20operation%2C%20focusable%20components%20receive%20focus%20in%20an%20order%20that%20preserves%20meaning%20and%20operability. "citation")

后续至少检查：

- 桌面与移动导航的相对顺序、标签和当前位置；
- 下拉／移动菜单的打开、关闭、Escape 与焦点返回；
- NOW 弹层打开后的焦点、关闭后的焦点返回，以及新增关系链接的顺序；
- Map 节点的可访问名称、键盘操作、可见焦点与选中状态；
- 具体链接文本能否说明 Thesis、Map 节点或 Report 目的地；
- 七项顶栏在 `lg` 附近与实际移动布局中的空间，不以视觉稿假定通过。

这些检查是后续验收建议，不表示本文已经做出 WCAG 合规结论。

### 12.4 内容与关系 QA

- Research 完整清单与首页精选不再出现元数据双源。
- 8 份报告均能从 Research 到达；首页若只精选，必须有清楚的全部入口。
- Observation 只有真实 `mapNodeId`／`thesisId` 才产生对应链接。
- Map 的每个关联命题链接进入正确 ThesisDetail。
- ThesisDetail 的 Map 返回链接恢复正确节点；无效节点有已审核的降级行为。
- 不为没有关系的 Report 强行生成 Thesis／Map 链接。
- Ledger 仍是 conviction 唯一事实源；Journal 与 Home 只投影。
- closed／invalidated Thesis 不被编辑入口隐藏。
- Focus 不被实现为算法、实体或推荐清单。
- Footer 不产生与顶栏冲突的新分类。

---

## 13 · HSN 审核点

| Gate | 需要裁决的问题 | 本文建议 |
|---|---|---|
| G-1 | 是否原则性选择 B？ | 是；A 的修复并入 B |
| G-2 | 顶栏是否采用 NOW／WORLD／RESEARCH／METHOD／ARCHIVE／WUWEI／HSN？ | 是，先验证标签，不做视觉定稿 |
| G-3 | RESEARCH 下是否明确使用“研究报告／命题”两个子标签？ | 是，避免语义合并 |
| G-4 | ARCHIVE 是否准确表达 Journal＋Essays？ | 原则同意；需确认“不停更、不全自动等于 Work”的组说明 |
| G-5 | HSN 是否改为直接 Manifesto 链接？ | 是，不新增 About |
| G-6 | 是否接受 Map 同路由节点参数化作为候选？ | 待技术验证；不是已批准 URL 契约 |
| G-7 | Footer 静态树是否转为现有路由链接？ | 是，保持树义与相对顺序 |
| G-8 | C 是否只先验证两条编辑路径？ | 是，不同步建设完整策展体系 |
| G-9 | 未知路径处理如何复用现有状态？ | 另行裁决；本阶段不新增 404 页面 |

只有在这些决策经过人工审核后，才应把任一结构转成原型或实施任务。

---

## 14 · 证据索引

### 14.1 当前实码

| 主题 | 文件与位置 |
|---|---|
| 路由、报告、未知路径回首页 | `app/src/App.tsx:37-65` |
| Hash 原样返回与切换滚动 | `app/src/hooks/useHashRoute.ts` |
| 当前导航 | `app/src/data/domains/site.ts:31-65` |
| Footer 静态 ARCHIVE_TREE | `app/src/components/Layout.tsx:175-218` |
| 首页手工研究卡 | `app/src/pages/Home.tsx:38-130` |
| NOW 五个月窗口 | `app/src/pages/Home.tsx:160-167` |
| NOW 弹层无对象出口 | `app/src/pages/Home.tsx:469-539` |
| What Changed 派生与具体 Thesis 链接 | `app/src/pages/Home.tsx:541-582` |
| Observation 关系字段 | `app/src/data/domains/now.ts:21-28` |
| 洞箫的真实首页目的地规则 | `app/src/components/seeSlice.ts:34-40` |
| Research 8 份清单 | `app/src/pages/research/Research.tsx:7-62` |
| Map → Thesis 统一列表 | `app/src/pages/IndustryMap.tsx:229-247` |
| Map 默认节点与节点 `<g>` | `app/src/pages/IndustryMap.tsx:303`、`:375-379` |
| ThesisDetail 关联节点与出口 | `app/src/pages/ThesisDetail.tsx:105-109`、`:270-290` |
| Thesis 字段与状态 | `app/src/data/domains/thesis.ts:2-24` |
| Ledger 唯一事实源与 append-only 语义 | `app/src/data/domains/ledger.ts:1-25` |
| NEXT_REVIEW | `app/src/data/domains/review.ts` |
| ReportMeta、锚点与出口 | `app/src/pages/research/ReportPage.tsx:51-66`、`:286-299`、`:357` |
| Essay related | `app/src/pages/Essay.tsx:349-380`、`app/src/data/domains/essays.ts` |
| Method 关系 | `app/src/data/domains/method.ts:13-20` |
| Framework 关系与主链 | `app/src/data/domains/framework.ts:8-18`、`:33-52` |

### 14.2 历史架构输入

| 文档 | 本文继承的内容 | 使用时排除的过期事实 |
|---|---|---|
| `app/00_PROJECT/V2/03_V2_INFORMATION_ARCHITECTURE.md` | Semantic Clarity > Conceptual Purity；路由不变；新栏目必须回答树的落点；档案树原则 | 当时“无单命题页”“无 Research”等旧状态 |
| `app/00_PROJECT/V2/14_V2_HSN_BODY_OF_WORK_ARCHITECTURE.md` | Publication ≠ Work；Layer ≠ Asset Type；纵向认知轨迹；Ledger 为 Proof 基础设施；Theme 不做 taxonomy | 当时的内容数量与未实现状态 |
| `app/00_PROJECT/V2/15_V2_HSN_DISTRIBUTION_ARCHITECTURE.md` | Distribution 是 Representation／外部观察面；ARCHIVE 永驻站内；指标不回流；反馈不得直连 Belief | 当时“零分发基础设施”不用于推断当前全部产品状态 |
| `app/00_PROJECT/V2/28_V2_RESEARCH_PRODUCT_ARCHITECTURE_AUDIT.md` | Thesis ≠ Focus ≠ Research Report；Focus 不建实体；Report 与 Thesis 并行；≥3 份报告后重估 IA | 当时“报告尚未上线”的 Step 0 状态；三旧选项不原样复用 |

### 14.3 外部方法来源

以下来源均于 **2026-12-22** 访问，只用于 IA 方法与验证纪律：

| 来源 | 官方 URL | 本文使用范围 |
|---|---|---|
| Nielsen Norman Group · Information Architecture: Study Guide | `https://www.nngroup.com/articles/ia-study-guide/` | IA 与导航的区分；tree testing 的可发现性用途 |
| Nielsen Norman Group · Tree Testing: Evaluate Menu Labels and Categories | `https://www.nngroup.com/articles/tree-testing/` | 在视觉与交互之前验证分类和标签；方法限制 |
| W3C · Understanding WCAG 2.2 SC 3.2.3 Consistent Navigation | `https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html` | 重复导航的相对顺序一致性 |
| W3C · Understanding WCAG 2.2 SC 2.4.4 Link Purpose (In Context) | `https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html` | 链接文本与上下文说明目的地 |
| W3C · Understanding WCAG 2.2 SC 2.4.3 Focus Order | `https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html` | 菜单、弹层、Map 节点的焦点顺序与可操作性验证 |

---

## 15 · 最终结论

TradingLabb 不需要通过增加页面来证明体系完整。当前真正需要做的是：

```text
保留认知真相
  → 重新组织入口
  → 让已有关系到达正确对象
  → 让 Revision 继续可见
  → 让旧内容能被有理由地重新进入
  → 用真实验证而非视觉偏好检验结构
```

**推荐 B；A 作为必要修复包，C 作为受控的后续编辑能力。**

本文件全部方案均为 **DRAFT · HUMAN REVIEW**。本轮未修改业务代码、业务数据或 Schema，未新增实体、路由或页面，未 Commit、未 Push。
