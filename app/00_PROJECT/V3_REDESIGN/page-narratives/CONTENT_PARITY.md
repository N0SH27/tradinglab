# 原站内容 → 页面叙事原型：完整性映射

> 范围：八页静态叙事原型。只读投影来自 `assets/content-snapshot.json`，由 `audit/export-content.mjs` 从正式站现有数据与 `Home.tsx` / `Report8.tsx` 只读导出；不修改正式数据、Schema、页面或路由。
>
> 校验状态：**通过**。八页字段白名单、数量、关键链接与页面交互均已自动复核；1304 个字段检查无缺失，属性错误为 0。通过仅指原型内容覆盖与技术检查，不等于正式站已接入。

## 数量基线（本次只读导出）

- HOME：6 张研究卡；5 条首页最新变化；93 条观察；34 个未来验证锚点；梅花由全量 17 条 Ledger 派生，当前为 `sparse`。
- WORLD：15 个节点；20 条真实关系；1 组 MAP_ERA；1 个关联文集入口。
- RESEARCH：RC-008 共 8 个章节，含 2 张表、1 组 4 项 watch、1 组 4 项 mind；原报告元信息、4 位作者、原始发布页、PDF 与编辑导读声明。
- THESIS：`compute` 含 3 条阳面、5 条阴面、3 条假设、1 条证伪、28 条证据、4 条复审任务；合并去重后的修订时间线为 4 条。命题注册表共 9 项，其中 8 项 active、1 项 closed。
- SYSTEM：七层、4 种市场状态、4 个生命周期阶段、3 项衰减提示、3 层盘面信号、4 类触发器、4 条 If–Then、3 层执行对象、3 个时间尺度、5 种时间状态、8 条仓位纪律、4 项系统适配、11 条执行复盘、3 组演进、4 字心法；同时保留 essentials、three、casino、资本结构及所有注记。
- JOURNAL：29 个日期，108 个 items；2026.12.13 零变化记录保留；Revision 投影按每命题最新一条非零变化生成。
- LEDGER：17 条 Revision，保留实际存在的 `id/date/thesisId/previous/current/reason/evidence/note`。
- WUWEI：3 项止损门槛、6 段止损真相、14 项情绪管理、4 段生活系统原文。

## 逐页落点

| 原型 | 原页面 / 数据集合 | 原型落点与呈现方式 | 链接、元信息与边界 | 状态 |
|---|---|---|---|---|
| HOME | `Home.tsx`、`SITE`、6 张 `RESEARCH_CARDS`、`OBSERVATIONS`、`WATCH_DATES`、Ledger 派生 | 首屏宣言 → 六张研究卡（正反文案）→ 三态 Lens → 动态五个月观察日历与日期弹层 → 每命题最新变化 → WUWEI → END | 研究卡保留原 `#/research/report-N` 路由引用；梅花沿用 `derivePlumState(LEDGER)`；计数来自 THESES / OBSERVATIONS | 通过 |
| WORLD | `IndustryMap.tsx`、`INDUSTRY_MAP`、`MAP_EDGES`、`MAP_ERA`、`MAP_ESSAY` | 15 节点空间图 → 当前节点完整档案（基础观察可见，追加日志原生展开）→ 全节点索引 → 时代标尺 → 回溯路径 | 节点全部字段、关联命题与文集保留；使用说明和「如何写一个产业命题」入口保留；原站路由明确标记 | 通过 |
| RESEARCH | `Report8.tsx`、`ReportPage.tsx` | RC-008 八章依次进入页面主轴；表格可横向阅读；watch / mind 使用现有研究排版，不增加卡片装饰 | 完整作者、原题、出版方、修订信息、编辑导读声明、原始发布页、PDF 和原返回入口 | 通过 |
| THESIS | `ThesisDetail.tsx?id=compute`、`Thesis.tsx`、THESES / LEDGER / NEXT_REVIEW | 当前信念 → 核心矛盾 → 阴阳两面 → 假设与证伪 → 4 项复审 → 合并去重修订史 → 28 条证据与反方 → 地图连接 → 完整命题注册表 | Current Belief / Last Revised / Polarity 均按原算法派生；Ledger 与 legacy revisions 按日期去重；closed 命题单独归档 | 通过 |
| SYSTEM | `System.tsx` 及 `domains/system.ts` 全部导出结构 | 状态授权 → 七层与机器存在理由 → 生命周期 → 盘面信号 → 触发与 If–Then → 执行 / 时间 / 仓位 → 系统适配 → 复盘 → 演进 → 四字心法 | 原页面介绍、参数边界、赌场比喻、闭环注记、SITE.motto 与两个延伸阅读入口保留 | 通过 |
| JOURNAL | `Journal.tsx`、JOURNAL、LEDGER 投影 | Revision 投影 → 年 / 季度索引 → 29 个日期全部展开为时间主轴；单日 items 用原生 details 收束；零变化记录单独停顿 → 原 quote → 动态干支落款 | 每条 item 的 type / target / note / thesisId 保留；confirm 不投影为变化，但原始 Ledger 不删改 | 通过 |
| LEDGER | `domains/ledger.ts` 的编辑性投影 | 最新修订详情 → 17 条完整时间账；改变与 confirm 同级记录；普通箭头 `→` 不改 | 本页不是原站独立路由；仅聚合原站 Thesis / Journal / ThesisDetail 已使用的事实层；保留 id、证据、note 与原命题路由 | 通过 |
| WUWEI | `Wuwei.tsx`、STOP_LOSS / EMOTION / LIFE_OS | 止损三件事 → 六段真相 → 14 项情绪管理 → 四段生活系统；以递减密度与留白收束，不删句 | 原 PageHead intro、各组 title / en / intro 全部保留 | 通过 |

## 链接约定

- 原始外部 URL 可直接访问，并使用 `target="_blank" rel="noreferrer"`。
- 原站 hash 路由保留在 `data-original-route`，用于内容审计；静态原型内的演示跳转使用现有八页地址，避免伪装成已经接入正式站。
- 若某原站功能在原型中没有等价页面，不伪造新路由；在页脚和映射中说明其为原站路由引用。

## 验证入口

1. `node audit/export-content.mjs`：重新生成只读快照并输出数量。
2. `node audit/validate-content.cjs`：按字段白名单检查 DOM、数量、关键链接与独有文案。
3. `node audit/validate-prototypes.cjs`：六档宽度、链接、图片、控制台、锚点和交互回归。
4. `python audit/make-contact-sheets.py`：长页与多断面视觉复核。

## 本轮验证结果

- 内容检查：1304 个字段、29 个日志日期、108 个日志 items、17 条 Ledger、15 个 WORLD 节点与 20 条关系全部通过；缺失字段与属性错误均为 0。
- HOME 日历：按当前日期生成 154 格、51 个活跃日期；逐个打开活跃日期，窗口内 39 条观察记录与全部 34 个验证锚点均吻合。93 条观察是完整数据源基线，原型只呈现动态时间窗口，完整数据仍保存在只读快照中，不伪造历史日期出现在当前窗口。
- 布局与资源：六档宽度共 48 次检查，整页横向溢出、坏图、控制台错误、页面错误、HTTP 错误、请求失败、失效锚点、占位链接与未知按钮均为 0。
- 链接：读取 255 个链接，其中 52 个 `#/…` 正式站路由仅作原始路由登记，不冒充已接入的静态页面。
- 交互：HOME 日期弹层的打开、关闭、Escape 与焦点返回通过；WORLD 15 节点、SYSTEM 四状态、JOURNAL 原生卷宗和八页共享菜单均通过。
- 机器结果：`audit/content-validation/results.json` 与 `audit/prototype-validation/results.json`；视觉复核覆盖八页桌面、手机完整截图和 45 帧重点长页滚动序列。
