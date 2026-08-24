# 调研：Medusa v2 + Next.js 技术栈现状（2026-08-21）

来源：docs.medusajs.com、railway.com 部署模板、社区实践（elvato 等）。

## 1. 项目脚手架

- **Medusa v2.14.0 起**：`create-medusa-app` 安装的是 **monorepo**：
  - `apps/backend` — Medusa 应用（Store API + Admin API + Admin 后台 `/app` + workflow worker）
  - `apps/storefront` — 官方 Next.js Starter 前台（含购物车、结账、账户等基础框架）
  - 独立的 `nextjs-starter-medusa` 仓库已 **deprecated**，不要再单独克隆。
- 官方 Starter 默认带 Stripe 集成示例；我们的成人通道需要替换/新增 provider。

## 2. 支付模块架构（关键）

- Medusa 支付三要素：**payment collection**（对应一次 cart/订单的全部支付操作）→ **payment session**（某个 provider 对金额的授权会话）→ **provider**。
- 自定义通道（Asiabill、钱海、CCBill 等没有官方 provider）：继承 **`AbstractPaymentProvider`** 实现 `initiatePayment / authorizePayment / capturePayment / refundPayment / webhook` 等方法，然后在 `medusa-config.ts` 的 Payment Module `providers` 数组注册。
- 前台流程：按 region 列出可用 provider → 用户选择 → `sdk.store.payment.initiatePaymentSession(cart, { provider_id })` → provider UI/跳转 → webhook 回调完成授权/捕获。
- **Manual System Payment Provider**：Medusa 内置，不接第三方即可标记订单已付——**开发/测试阶段用这个打通全流程**，与 PRD 的"模拟通道"策略一致。
- Stripe 通道对本项目 **不可用**（成人内容禁售），官方示例仅作参考代码模式。

## 3. 部署要求（生产）

- Medusa v2 强制依赖：**PostgreSQL**（交易数据）+ **Redis**（workflow 引擎、事件总线、缓存），两者都必须。
- Railway 有成熟模板：Medusa + 托管 Postgres + Redis，私有网络、secrets 自动生成、CORS 预配置、每次部署自动 `medusa db:migrate`；后端成本约 $10–15/月。
- Vercel 前台环境变量：`MEDUSA_BACKEND_URL`、`NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`（publishable key 在 Admin Settings 创建）。
- 后端 CORS：`STORE_CORS` / `AUTH_CORS` 必须包含 Vercel 前台域名。
- Admin 后台：可走后端域名 `/app`，也可用 Vercel 前置路由到 Railway origin（elvato 模式）。

## 4. 对本项目的落地方式

1. `create-medusa-app` 初始化 monorepo（Node 20+/22）。
2. 前台：基于官方 Starter 重构视觉与页面（保留其购物车/结账/账户逻辑骨架）。
3. 支付：实现 `MockProvider`（开发）+ 抽象通道适配器层，为 Asiabill/钱海/CCBill 各写 provider；通过 region 配置决定启用哪些。
4. 部署：Railway 模板 fork → 定制 Dockerfile；Vercel 部署 storefront；CI/CD 走 git push 自动部署。
5. Redis 备选：若 Railway Redis 贵，可用 Upstash（serverless Redis，有 Vercel 集成）。
