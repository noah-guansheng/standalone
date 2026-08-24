# 技术设计 — 情趣用品独立站（Medusa v2 + Next.js）

## 1. 架构总览

```
用户浏览器
   │  (HTTPS, 全球 CDN)
   ▼
Vercel ── Next.js 前台 (apps/storefront)
   │  Store API (REST/HTTP)
   ▼
Railway ── Medusa v2 后端 (apps/backend)
   │        ├─ Store API（前台数据接口）
   │        ├─ Admin 后台（/app，运营用）
   │        ├─ Workflow Worker（订单/邮件等异步流程）
   │        └─ Payment Provider 插件层（自研）
   ├─ PostgreSQL（交易数据）
   └─ Redis（workflow 引擎 / 事件总线 / 缓存）
   ▼
外部服务：支付通道（Asiabill/钱海/CCBill…）、邮件服务（Resend）、图片存储
```

## 2. 代码结构（monorepo，`create-medusa-app` 生成骨架）

```
standalone/
├─ apps/
│  ├─ backend/                  # Medusa 应用
│  │  ├─ src/
│  │  │  ├─ modules/            # 自定义模块
│  │  │  │  └─ payment/
│  │  │  │     └─ providers/
│  │  │  │        ├─ mock/      # 开发用模拟通道（基于 Manual Provider 思路）
│  │  │  │        ├─ asiabill/  # 主通道适配器（上线前接入）
│  │  │  │        └─ ccbill/    # 备用通道适配器（上线前接入）
│  │  │  ├─ workflows/          # 订单邮件、发货通知等
│  │  │  ├─ subscribers/        # 事件订阅（order.placed 等）
│  │  │  └─ api/                # 自定义路由（如支付 webhook）
│  │  └─ medusa-config.ts
│  └─ storefront/               # Next.js 前台（基于官方 Starter 重构）
│     └─ src/
│        ├─ app/[locale]/       # locale 路由段（MVP 只有 en-US，结构先就位）
│        ├─ components/
│        │  ├─ layout/          # Header/Footer/AgeGate
│        │  ├─ product/         # 商品卡、图集、详情区块
│        │  ├─ cart/  checkout/ account/
│        │  └─ seo/             # JSON-LD 结构化数据组件
│        ├─ lib/                # Medusa SDK 封装、region/locale 映射
│        └─ styles/             # 设计系统 tokens（wellness 风）
└─ package.json (npm workspaces + turbo)
```

## 3. 关键设计决策

### 3.1 支付：通道适配器层

- 每个通道实现 Medusa 的 `AbstractPaymentProvider`（`initiatePayment / authorizePayment / capturePayment / refundPayment / getPaymentStatus / webhook`）。
- 通道注册在 `medusa-config.ts` 的 Payment Module providers 数组；**启用哪些通道由 Admin 的 region 配置决定**，切换通道零代码改动。
- MVP 阶段：`mock` provider 打通全流程；真实通道在商务开户后按同一接口实现（各自独立 provider，互为备份路由）。
- Webhook：每通道一个路由 `/hooks/payment/<provider>`，验签后驱动 workflow 完成订单状态迁移。

### 3.2 多市场框架（框架先行，内容单语言）

- Next.js：`app/[locale]/` 路由段 + next-intl（或等价方案）；MVP 仅 `en-US`。
- Medusa：单 region（US, USD）起步；region/currency/tax rate 结构保留多市场扩展能力。
- 文案全部走 i18n 字典文件，不硬编码英文字符串到组件里（为后续翻译铺路）。

### 3.3 年龄门槛（Age Gate）

- 前台中间件/布局层：未确认 18+ 前全站覆盖层，收集出生日期；确认后写入长期 cookie（12 个月）。
- 不依赖第三方服务；若后续目标市场（英国 OSA 等）要求深度验证，再在网关层插入 Yoti 等服务商。

### 3.4 SEO（本类目核心获客渠道）

- 全静态/ISR 渲染商品与分类页；`sitemap.xml`、`robots.txt`（允许抓取，成人站惯例不做 noindex 整站）、Open Graph。
- JSON-LD：`Product`（含价格、库存、聚合评分占位）、`BreadcrumbList`、`Organization`。
- 商品 URL 结构：`/products/{handle}`、`/collections/{handle}`，语义化、可被联盟链接。
- 内容尺度控制：页面文案以 wellness 措辞，图片以产品图为主（同时满足支付审核）。

### 3.5 商品与履约

- 商品模型用 Medusa 标准 product/variant；**履约方式用 metadata 标记**：`fulfillment_mode: own_stock | dropship`。
- 自营库存：Medusa 库存模块管理；代发商品：库存设为供应商可发（大库存或 backorder 允许），订单导出/路由到供应商（MVP 用 Admin 手动处理 + 订单标记，自动化对接收后续任务）。
- 占位商品数据：seed 脚本生成 ~50 SKU（分类、变体、材质属性），素材用占位图。

### 3.6 邮件

- Resend（或同类）作为邮件服务；workflow 订阅 `order.placed / order.fulfillment` 事件发送确认/发货邮件。
- 发件域名单独子域（如 `mail.`），避免影响主域信誉。

### 3.7 隐私与信任（转化要素，也是类目刚需）

- 全站页脚 + 商品页展示：低调包装、低调账单名（billing descriptor 显示中性名称）、隐私政策、退换政策。
- 结账页明确账单名将显示为什么。

## 4. 安全与合规

- 密钥管理：所有 secrets 走平台 env（Railway/Vercel），不入库。
- Admin 后台：不公开暴露到前台域；强密码 + 后续可加 IP 白名单。
- 支付回调验签；订单金额以服务端为准，前端不可篡改。
- GDPR 基础：cookie 同意提示（欧盟访客）、隐私政策页、数据导出/删除入口（Admin 手动流程即可，MVP 不做自动化）。
- 不采集超出必要的个人信息；结账支持 guest checkout（降低敏感类目心理门槛，提高转化）。

## 5. 部署

| 组件 | 平台 | 说明 |
|---|---|---|
| storefront | Vercel | `MEDUSA_BACKEND_URL` + publishable key |
| backend + admin + worker | Railway | fork 官方模板，定制 Dockerfile |
| PostgreSQL | Railway 托管 | 每次部署自动 `medusa db:migrate` |
| Redis | Railway 托管（或 Upstash） | `REDIS_URL` 需 `?family=0`（Railway） |
| 图片 | Medusa 本地存储起步，后迁移 S3/R2 | MVP 先用 Railway 存储桶 |

CORS：`STORE_CORS`/`AUTH_CORS` 配置 Vercel 前台域名。

## 6. 主要取舍与风险

| 取舍 | 决定 | 原因 |
|---|---|---|
| 官方 Starter 重构 vs 前台从零写 | 重构 Starter | 购物车/结账/账户逻辑成熟，视觉层替换即可，省 2-3 周 |
| 自建搜索 vs MeiliSearch | MVP 用 Medusa 内置列表+筛选 | 50 SKU 规模不需要独立搜索引擎 |
| 真实支付 vs mock | mock 先行 | 商务开户周期长，不阻塞开发 |
| 风险 | 缓解 |
|---|---|
| 成人通道开户被拒/周期长 | 双通道策略 + mock 不阻塞开发 |
| Medusa 版本升级 breaking change | 锁定版本，升级走独立任务 |
| 内容尺度误判影响审核 | 设计语言统一走 wellness 措辞，上线前做一次合规自查 |
