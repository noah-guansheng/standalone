# 实施计划 — 情趣用品独立站 MVP

## 实施顺序（每步可独立验证）

### Step 1：脚手架与工程基础
- [x] `create-medusa-app` 初始化 monorepo（apps/backend + apps/storefront）
- [x] 配置 npm workspaces + turbo、ESLint/Prettier、TypeScript 严格模式
- [x] 本地跑通：Postgres + Redis（Docker）→ 后端 migrate/seed → Admin 可登录 → 前台 Starter 可访问
- **验证**：`npm run dev` 三端可访问；Admin 能建商品（已完成，trellis-check 复核通过）

### Step 2：支付通道适配层
- [x] 实现 `mock` payment provider（继承 AbstractPaymentProvider，模拟授权/捕获/webhook）
- [x] 定义通道适配器接口规范（为 Asiabill/CCBill 预留）
- [x] 在 region 配置 mock provider；打通 cart → checkout → 支付 → 订单完成全流程
- **验证**：模拟下单全链路成功，订单状态正确迁移；webhook 路由验签框架就位
- **回滚点**：本步只新增 provider，不动 Starter 核心结账逻辑

### Step 3：前台视觉与页面（wellness 设计系统）
- [x] 设计 tokens：色板（低饱和暖色系）、字体（衬线标题 + 无衬线正文）、间距、圆角
- [x] Age Gate 组件 + cookie 持久化
- [x] 首页：hero（品牌主张 + 隐私承诺）、精选分类、畅销商品、信任区块（低调包装/账单名/退换）
- [x] 商品列表页：分类导航、筛选（分类/材质/价格）、排序
- [x] 商品详情页：图集、变体选择、材质/规格表、隐私卖点、相关产品
- [x] 购物车抽屉 + 结账流程样式定制（guest checkout）
- [x] 账户页：登录/注册/订单历史/收藏夹
- [x] 静态页：隐私政策、配送、退换、FAQ、关于（wellness 品牌叙事）
- [x] 页脚/头部：导航、信任标识、合规声明（18+）
- **验证**：全站无控制台报错；Lighthouse performance ≥ 90；移动端适配

### Step 4：SEO 与多市场框架
- [x] `[countryCode]` 路由 + 文案字典化（en-US；设计稿曾写 `[locale]`）
- [x] sitemap.xml / robots.txt / JSON-LD（Product/Breadcrumb/Organization）
- [x] meta/OG 模板；canonical
- **验证**：sitemap 包含全部商品/分类；结构化数据通过 Rich Results 测试

### Step 5：商品数据与履约标记
- [x] seed 脚本：~50 SKU 占位商品（分类树、变体、材质属性、占位图）
- [x] fulfillment_mode metadata（own_stock / dropship）+ Admin 展示
- **验证**：前台筛选/详情页正确展示；后台可区分履约方式

### Step 6：邮件通知
- [x] 接入 Resend（或同类）；order.placed / fulfillment 事件 → 确认/发货邮件
- [x] 邮件模板（品牌化、含订单摘要与物流信息占位）
- **验证**：测试下单收到两封邮件

### Step 7：部署
- [x] Railway：定制 Dockerfile（monorepo 根为 build context）+ Postgres/Redis 插件说明 + migrate-on-start
- [x] Vercel：storefront `vercel.json` + `.env.template`（实际键为 `NEXT_PUBLIC_MEDUSA_*`）
- [x] CORS / publishable key / Admin 仅走后端 `/app`（文档与 env 模板）
- [x] 本地生产冒烟：Docker 镜像 + Store API guest checkout + `pp_mock`，`payment_status=captured`
- **验证**：公网 AC8 未完成（`npx vercel whoami` Logged out；`npx @railway/cli whoami` Unauthorized，未做交互登录）。本地生产路径已完成，见 `research/deploy.md`

## 质量门槛（每步完成后）
- `npm run lint` + `npm run build`（前后端）通过
- 新增代码遵循 .trellis/spec 中 frontend/backend 规范（若有）
- 每步结束跑一次 trellis-check

## 风险文件 / 回滚点
- `medusa-config.ts`：provider 注册错误会导致后端启动失败 → 改动前先备份确认
- Starter 结账组件（`src/modules/checkout/`）：重构时保留原逻辑分支，便于回退

## 启动前检查
- Node ≥ 20（实际采用 npm workspaces + turbo，见根 package.json）
- Docker 可用（本地 Postgres/Redis）
- 已读 prd.md / design.md / research/ 两份调研
