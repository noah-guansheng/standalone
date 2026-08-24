# 情趣用品独立站

## Goal

从零搭建一个面向海外多市场的情趣用品（成人用品）DTC 电商独立站，以"高端 sexual wellness"品牌定位，覆盖商品展示、购物、下单、账户、邮件通知的完整 MVP 闭环。

## Background

- 仓库当前为空（仅 Trellis 脚手架 + AGENTS.md），无既有代码、技术栈约束或数据。
- 情趣用品为敏感类目：主流支付（Stripe/PayPal）禁售成人内容，Google/Meta 广告严格受限。获客依赖 SEO/联盟/EDM，收款依赖高风险通道或中国跨境收单，年龄验证为各市场合规底线。详见 `research/payment-and-platform-compliance.md`。
- 技术栈选型调研见 `research/medusa-nextjs-stack.md`。

## Key Decisions

| # | 决策 | 内容 |
|---|---|---|
| D1 | 目标市场 | 海外多市场（多语言/多币种潜力）；MVP 单语言单币种（见 D8） |
| D2 | 建站路线 | 开源自建：Medusa.js v2 后端 + Next.js 前台（monorepo，`create-medusa-app` 生成） |
| D3 | 品牌定位 | 高端 wellness 风（Lelo/Dame 式极简克制）；文案性健康叙事、不露骨 |
| D4 | MVP 范围 | 标准版：购物闭环 + 用户账户 + 邮件通知 + SEO 基建（详见 Requirements） |
| D5 | 收款主体 | 中国大陆主体跨境收单；主通道 Asiabill/钱海类，备选 CCBill/Epoch；支付层通道适配器架构，开发期用 mock provider |
| D6 | 商品运营 | 混合模式（爆款自囤 + 长尾代发）；商品带 `fulfillment_mode` 标记；首批 ~50 SKU（开发期占位数据） |
| D7 | 部署托管 | Vercel（前台）+ Railway（Medusa + PostgreSQL + Redis）；不用国内云 |
| D8 | 语言币种 | MVP：英语 + USD；i18n/多币种框架先行（`[locale]` 路由 + Medusa region），扩展成本仅剩翻译 |

## Requirements

### R1 站点基础与合规
- R1.1 全站 Age Gate：未确认 18+ 前覆盖全站；记录出生日期；确认后 cookie 记忆 12 个月。
- R1.2 全站文案与图片保持 wellness 尺度（无露骨性行为内容），满足支付通道与广告审核要求。
- R1.3 隐私承诺透出：低调包装、低调账单名（结账页明示 billing descriptor）、隐私/退换/配送政策页、FAQ。
- R1.4 GDPR 基础：cookie 同意提示、隐私政策页。

### R2 前台页面（Next.js，基于官方 Starter 重构）
- R2.1 首页：hero 品牌主张、精选分类、畅销商品、信任区块。
- R2.2 分类/商品列表：分类导航、筛选（分类/材质/价格）、排序、分页。
- R2.3 商品详情：图集、变体选择、规格/材质表、隐私卖点、相关产品。
- R2.4 购物车（抽屉式）与结账：guest checkout 可用；地址、运费、支付步骤。
- R2.5 账户：注册/登录、订单历史、收藏夹（wishlist）。
- R2.6 静态页：隐私政策、配送、退换、FAQ、品牌关于页。
- R2.7 wellness 设计系统：低饱和暖色 tokens、衬线标题 + 无衬线正文、移动端优先。

### R3 支付
- R3.1 支付通道适配器层：每个通道实现 Medusa `AbstractPaymentProvider`；通道启停由 Admin region 配置，切换不改业务代码。
- R3.2 MVP 提供 mock provider，可完整模拟授权/捕获/webhook。
- R3.3 支付 webhook 路由 + 验签框架；订单状态以服务端迁移为准。

### R4 商品与履约
- R4.1 seed 脚本生成 ~50 占位 SKU（分类树、变体、材质属性、占位图）。
- R4.2 商品 metadata `fulfillment_mode: own_stock | dropship`，Admin 可辨识；自营走库存模块，代发允许大库存/供应商标记。

### R5 订单与邮件
- R5.1 下单全流程：cart → checkout → 支付 → 订单确认页 + 邮件确认；发货事件触发发货邮件。
- R5.2 邮件服务（Resend 或同类），品牌化模板，发件走独立邮件子域。

### R6 SEO 与国际化框架
- R6.1 商品/分类页 ISR/静态渲染；sitemap.xml、robots.txt、canonical、OG 模板。
- R6.2 JSON-LD：Product（价格/库存）、BreadcrumbList、Organization。
- R6.3 `[locale]` 路由段 + 文案字典（MVP 仅 en-US），组件不硬编码文案。

### R7 部署
- R7.1 Railway：Medusa + PostgreSQL + Redis，部署自动 migrate。
- R7.2 Vercel：storefront + 环境变量（`MEDUSA_BACKEND_URL`、publishable key）。
- R7.3 CORS 配置前台域名；Admin 后台不暴露给前台访客。

## Acceptance Criteria

- [ ] AC1：本地三端（backend/storefront/admin）可启动；Admin 可登录并管理商品。
- [ ] AC2：访客从 Age Gate → 浏览 → 加购 → guest checkout → mock 支付 → 订单确认页，全链路成功且订单状态正确。
- [ ] AC3：注册/登录、订单历史、收藏夹可用。
- [ ] AC4：下单与发货各触发一封品牌化邮件（测试环境可验证）。
- [ ] AC5：商品/分类 URL 可被 sitemap 覆盖；JSON-LD 通过 Rich Results 测试；Lighthouse performance ≥ 90（首页，桌面）。
- [ ] AC6：全站文案走字典、无硬编码英文；切换 locale 配置即可扩展（不需改组件）。
- [ ] AC7：`npm run lint`、前后端 `build` 全部通过。
- [ ] AC8：生产（Railway + Vercel）完成一笔 mock 通道冒烟订单。
- [ ] AC9：前台无露骨内容；页脚含 18+ 与合规声明；cookie 同意提示存在。

## Out of Scope（上线后迭代）

- 商品评价、博客/内容营销、联盟营销系统、会员订阅、A/B 测试。
- 多语言翻译内容、多 region 税费精算（欧盟 VAT 自动化等）。
- 供应商系统自动对接（代发订单自动路由）。
- 深度年龄验证（Yoti 等第三方）。

## Deferred Items（不阻塞开发）

- 品牌名/域名：开发期用占位名，上线前由运营确定。
- 支付服务商商务开户（Asiabill/钱海费率合同）：上线前完成，开发期 mock。
