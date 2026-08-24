# 设计系统简报 — wellness 品牌前台（Step 3 执行依据）

状态：已定稿（主会话与用户确认品牌基调为"高端 wellness"后，依据 design-taste-frontend 技能推导）。

## Design Read

> Reading this as: premium-consumer DTC e-commerce storefront (sexual wellness) for design-conscious international consumers, with a calm / restrained / intimate language, leaning toward Tailwind v3 custom tokens + next/font + subtle Motion.

## 三刻度盘

- DESIGN_VARIANCE: 6（premium consumer，克制的不对称，不炫技）
- MOTION_INTENSITY: 4（入场 reveal、hover 反馈为主；无 scroll hijack）
- VISUAL_DENSITY: 3（大量留白，画廊感）

## 品牌占位

- 占位品牌名：**Velora**（上线前运营确定正式名称，届时全局替换文案常量即可）
- 一句话主张方向："Intimate wellness, thoughtfully made." 类叙事；文案克制、去羞耻、不露骨。

## 色板（锁定，禁止混用）

明确避开 AI 默认的 beige+brass+espresso 家族（技能 4.2 禁令）。采用 **中性暖白 + 炭色文字 + 单一低饱和玫瑰/李子色点缀**：

| token | 值（参考） | 用途 |
|---|---|---|
| `surface` | #FAFAF9（stone-50 系，非禁令米色） | 页面底色 |
| `surface-elevated` | #FFFFFF 系（避免纯 #fff，可用 #FEFEFD） | 卡片/浮层 |
| `ink` | #1C1917（stone-900，非纯黑） | 主文字 |
| `ink-soft` | #57534E（stone-600） | 次级文字 |
| `hairline` | #E7E5E4（stone-200） | 分隔线 |
| `accent` | #8E5B6B（低饱和玫瑰李，<80% 饱和） | 唯一强调色：CTA、链接、选中态 |
| `accent-ink` | #FDFBFB | CTA 文字 |

- 单一强调色全页锁定（COLOR CONSISTENCY LOCK）。
- **主题锁定：仅浅色模式**。依据：品牌决策（Lelo/Dame/Maude 等同类高端品牌均为单一浅色），技能允许品牌坚持单一模式。不做暗色模式。

## 字体（next/font，禁止 Google Fonts `<link>`）

- Display / 标题：**Outfit**（几何、干净、非 Inter 非衬线）
- 正文 / UI：**Manrope**
- 斜体含下延字母（y g j p q）时 leading ≥ 1.1 + pb-1 预留。

## 圆角体系（SHAPE CONSISTENCY LOCK）

- 按钮：full-pill（999px）
- 输入框：12px
- 卡片/图片容器：16px
- 三档规则全站一致，禁止混用。

## 图片策略

- MVP 开发期：`https://picsum.photos/seed/{descriptive-seed}/{w}/{h}` 占位（seed 用描述性英文，如 `velora-hero-calm`）；产品图来自 Medusa API（Step 5 seed 提供占位图）。
- 组件必须处理无图/加载态（skeleton 匹配最终布局形状）。
- 上线前需替换为真实产品摄影（已在 PRD Deferred 记录）。

## 图标

- 沿用项目已有的 `@medusajs/icons`（单一图标家族，不引入第二套）。

## 动效

- 入场：Motion `whileInView` reveal（opacity + y），stagger 0.06s
- hover：CTA `-translate-y-[1px]`/scale 触觉反馈；图片轻微 scale
- 必须尊重 `prefers-reduced-motion`（useReducedMotion 降级为静态）
- 禁止 `window.addEventListener('scroll')`、禁止无动机的动画

## 布局硬规则（摘自技能，逐条执行）

- Hero 首屏完整可见：标题 ≤2 行、副文案 ≤20 词、CTA 免滚动可见、顶部留白 ≤ pt-24、hero 文字元素 ≤4 个
- 桌面导航单行、高度 ≤80px
- 禁止：三连等宽卡片、em-dash（`—`/`–` 全禁，用连字符）、每区块都加 eyebrow（≤ ceil(区块数/3)）、split-header、zigzag 连续 3 次以上、图片上叠标签、装饰性圆点、scroll cue、版本号页脚、locale/时间条
- 同页布局家族不重复（≥4 种布局家族/8 区块）
- 按钮对比度 ≥4.5:1；表单标签/占位符过对比度；长列表用合适组件不用 divide-y 长表

## 页面主题锁定

整站浅色单一主题，区块内可用同色系深浅（如 stone-50 与白色交替），禁止反色区块。

## 验收挂钩

本简报直接支撑 prd.md R1.1/R1.2/R1.3、R2.1-R2.7、AC5/AC9；实施与检查子代理以本文件为视觉与内容尺度依据。
