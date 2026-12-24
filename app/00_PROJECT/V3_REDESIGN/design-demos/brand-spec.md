# TradingLabb · Brand Spec

> 状态：DRAFT · HUMAN REVIEW  
> 核验日期：2026-12-22  
> 适用范围：PHASE 4 三方向视觉系统样张  
> 资产完整度：公开标志 SVG 母版完整；本轮不新增透明底改版，不重画标志。

## 1. 名称与签名关系

- 正式 canonical 品牌名：**TradingLabb**。实码来源：`app/src/data/domains/site.ts` 的 `SITE.name`。
- 作者：**HSN**。实码来源：同一文件中的 `SITE.author`。
- 页眉作者签名：**22px「川·标点」＋小写等宽 `trading-lab`＋`by HSN`**。实码来源：`app/src/components/Layout.tsx`。
- `TradingLabb` 与页眉 `trading-lab` lockup 已在实码中正式解耦。不得把二者改写成同一字面，也不得把作者签名当成正式品牌名的替代拼写。

## 2. 核心资产

### 2.1 作者签名组合标志

- 原始母版：`HSN品牌素材/组合标志/组合-纸底.svg`、`组合-墨底.svg`。
- 样张副本：`assets/brand-lockup-paper.svg`、`assets/brand-lockup-ink.svg`。
- 母版规格：460×132 SVG；包含「川·标点」、`trading-lab` 与 `BY HSN`。
- 用途：关于作者、页尾落款、品牌说明；页眉仍以 Layout 实码的独立结构为准。
- 工作尺寸提案：组合标志宽度不小于 230px；更小场景拆用符号与文字，不压缩整个组合。

### 2.2 川·标点

- 原始母版：`HSN品牌素材/符号-川·标点/川·标点-墨底.svg`、`川·标点-纸底.svg`。
- 样张副本：`assets/river-mark-ink.svg`、`assets/river-mark-paper.svg`。
- 母版规格：120×120 SVG；曲线 `M60 24 C 84 44 36 76 60 96`，线宽 10、圆头；上下圆点为 `(60,24)`、`(60,96)`，半径 5。
- 用途：公开品牌识别、导航签名、章节起点；禁止添加流水、粒子或循环动画。
- 工作尺寸提案：页眉沿用现有 22px；独立展示使用 48–120px。

### 2.3 HSN 小篆印章

- 原始母版：`HSN品牌素材/印章-小篆HSN/印章-朱砂底.svg`、`印章-纸底.svg`。
- 样张副本：`assets/hsn-seal-cinnabar.svg`、`assets/hsn-seal-paper.svg`。
- 母版规格：120×120 SVG；真实填充路径与 `app/src/components/Brand.tsx` 的 `GLYPH_D` 一致。
- 用途：作者落款、决断标记、专题封面收尾；不承担正文装饰，不重复盖印。
- 工作尺寸提案：数字界面不小于 32px；更小尺寸须重新做可读性验证。

### 2.4 隐藏入口边界

`HiddenEntryLogo.tsx` 中的 72px「川·标点」及 700ms 内三次点击行为属于隐藏区入口机制，不构成另一套公开 Logo，也不作为视觉资产来源。

## 3. 当前真实色板

| 角色 | 名称 | 色值 | 来源 |
|---|---|---:|---|
| 主背景 | paper | `#FAFAF9` | `app/src/index.css` |
| 主文字 | ink | `#0A0A0A` | 同上 |
| 次文字 | ink-2 | `#404040` | 同上 |
| 装饰／图表灰 | ink-3 | `#757573` | 同上；不得默认用于低对比正文 |
| 分隔线 | line | `#E5E5E2` | 同上 |
| 印章／状态 | cinnabar | `#C0392B` | 同上 |
| 深水蓝 | water | `#3D5A6C` | 同上 |
| 深水蓝暗部 | water-deep | `#16242D` | 同上 |
| 水雾浅底 | water-mist | `#EDF1F3` | 同上 |
| 暖灰纸 | ivory | `#F3F0E9` | 同上 |

样张只沿用以上颜色。最终 Token、语义命名与对比度须在方向选定后重新计算并写入 `05_VISUAL_IDENTITY_SYSTEM.md`。

## 4. 字体现状与授权核验

### 当前实码

- 中文：Noto Serif SC、Noto Sans SC。
- 等宽：IBM Plex Mono。
- 毛笔题字：本地 `public/fonts/mashanzheng-subset.ttf`。
- MaShanZheng 子集已由 PHASE 1 用 fontTools 核实含「观、复、记、证、无、易、律、文、衡、枢、法、研」12 字；样张只使用其中实有字符。

### 官方来源与许可

| 字体 | 官方来源 | 核验结论 |
|---|---|---|
| Noto Serif SC / Noto Sans SC | https://github.com/notofonts/noto-cjk | SIL OFL 1.1；Noto CJK 官方仓库含 Serif LICENSE |
| Source Serif 4 | https://github.com/adobe-fonts/source-serif/blob/release/LICENSE.md | SIL OFL 1.1 |
| Source Sans 3 | https://github.com/adobe-fonts/source-sans/blob/release/LICENSE.md | SIL OFL 1.1 |
| IBM Plex Mono | https://github.com/IBM/plex/blob/master/LICENSE.txt | SIL OFL 1.1 |
| MaShanZheng | https://github.com/googlefonts/mashanzheng/blob/master/OFL.txt | SIL OFL 1.1 |
| LXGW NeoXiHei / 霞鹜新晰黑 | https://github.com/lxgw/LxgwNeoXiHei | **IPA Font License 1.0，不是 OFL**；网页嵌入与再分发须另审条款 |

以上为字体软件许可核验，不等于免除随字体副本保留版权与许可文本的义务。最终自托管、子集化与重命名策略须在实施前按各许可复核。

## 5. 使用边界

- 禁止旋转、倾斜、拉伸、裁切、重排或改变 SVG 路径。
- 禁止在三种既有色调之外自行给标志换色；禁止描边、阴影、发光与立体化。
- 标志周围工作留白建议不小于符号边长的 1/4；此值为样张提案，待审定。
- 朱砂只用于品牌落款、交互状态及每页至多一个决断标记；既有数据警示语义例外保留。
- 不做整页深色铺底、大面积渐变、荧光、多彩 UI、首屏动画、玻璃拟态、3D 或 SaaS Dashboard 化。
- 阴阳仪属于已批准的认知符号例外；本轮不创造第三个阴阳图形。

## 6. 气质关键词

纸白、墨黑、克制、书卷气、清晰秩序、个人落款、活着的档案。
