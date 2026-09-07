# 1688 → Velora / Rowan 铺货对接说明书（喂给对接 AI）

把下面「从这里开始复制」到文末整段交给对接 AI。把 `{{BASE_URL}}` 和 `{{DROPSHIP_INGEST_TOKEN}}` 换成真实值。不要把 token 提交进 git。

---

## 从这里开始复制

你要对接的是一个**独立商城铺货 API**，不是 1688 开放平台本身。

目标：从 1688 拉商品 → 改写成英文上架文案 → `POST` 到本商城 → 商品以 **draft（草稿）** 进入目录。同一 `offer_id` 在草稿阶段可再 POST 一次做 SEO（改 handle / 标题 / 描述）。运营在后台人工发布。你**不要**登录 Admin，**不要**用用户名密码换 JWT，**不要**调用本商城的下单/发品/改库存接口。

### 0. 凭据（调用方填入）

```
BASE_URL = {{BASE_URL}}
# 本地默认 http://localhost:9000
# 生产为 Medusa 后端 origin，例如 https://api.example.com  （不要加尾斜杠）

DROPSHIP_INGEST_TOKEN = {{DROPSHIP_INGEST_TOKEN}}
# 长度 ≥ 32 的十六进制密钥。只用于本铺货接口。
```

1688 侧自己的 `appKey` / `appSecret` / 调用令牌由调用方另配。本商城**不会**替你调 1688。

### 1. 唯一写入接口

```
POST {{BASE_URL}}/hooks/dropship-listings
Content-Type: application/json
Authorization: Bearer {{DROPSHIP_INGEST_TOKEN}}
```

同一路径也接受 `PATCH`（与 POST 相同，用于改草稿）。

备选（部分 ERP 只支持自定义 Header）：

```
X-Dropship-Token: {{DROPSHIP_INGEST_TOKEN}}
```

禁止：

- `GET` / `DELETE` 本路径（只有 POST 和 PATCH）
- 一次请求塞多个商品（一次 POST = 一个 offer）
- 把 publishable key、Admin JWT、cookie 当这个 token 用
- 调用 `/admin/products` 去改 `status: published`
- 调用 1688 `alibaba.cross.order.create`（本任务不做采购下单）

成功后商品固定为：

- `status = draft`
- `metadata.fulfillment_mode = dropship`
- `metadata.source = 1688`
- 变体 `manage_inventory = false`（不跟本仓库存）

### 2. 两个销售渠道（必须选对，禁止混铺）

| 站点 | 受众 | `sales_channel_name`（原样字符串） |
|------|------|-------------------------------------|
| Velora | 成人 wellness | `Default Sales Channel` |
| Rowan | 宠物 | `Pet Storefront` |

规则：

- 成人体感/情趣/成人护理类 → 只铺 Velora
- 宠物食品/用品 → 只铺 Rowan
- 拿不准 → **跳过**，不要两个渠道都铺，不要猜
- 不要传 `sales_channel_id`，除非调用方明确给了 id

### 3. 请求 JSON（严格）

`price` / `weight` 必须是 JSON **number**，不能是 `"12.5"` 字符串。

```json
{
  "offer_id": "709527371507",
  "title": "Quiet massage stone",
  "handle": "quiet-massage-stone",
  "subtitle": "Quiet bedside companion",
  "description": "Body-safe, quiet motor. English copy only.",
  "seo_title": "Quiet massage stone | Velora",
  "seo_description": "Body-safe silicone. Discreet packaging.",
  "origin_url": "https://detail.1688.com/offer/709527371507.html",
  "thumbnail": "https://cbu01.alicdn.com/img/example.jpg",
  "images": [
    "https://cbu01.alicdn.com/img/example.jpg"
  ],
  "origin_country": "CN",
  "material": "Body-safe silicone",
  "weight": 180,
  "currency_code": "eur",
  "option_title": "Size",
  "sales_channel_name": "Default Sales Channel",
  "variants": [
    {
      "title": "60ml",
      "sku": "5237128856584",
      "option_value": "60ml",
      "price": 12.5
    }
  ]
}
```

#### 字段约束

| 字段 | 必填 | 类型 | 上限 | 说明 |
|------|------|------|------|------|
| `offer_id` | 是 | string | 80 | 1688 offerId / productID，原样字符串 |
| `title` | 是 | string | 256 | **英文**店面标题，禁止把中文原文直接铺到 Velora |
| `handle` | 否 | string | 72 | SEO 路径。缺省 `import-{offer_id}`。SEO 优化时务必传英文短横线 slug |
| `subtitle` | 否 | string | 256 | PDP 标题下的英文短句 |
| `description` | 否 | string | 8000 | 英文描述，可含简单 HTML |
| `seo_title` | 否 | string | 70 | 覆盖网页 title |
| `seo_description` | 否 | string | 320 | 覆盖网页 meta description |
| `origin_url` | 否 | string | 500 | 1688 详情页 URL |
| `thumbnail` | 否 | string | 500 | 主图 URL，允许 `*.alicdn.com` |
| `images` | 否 | string[] | 最多取前 12 个非空 URL | **尽量多传**；只传 1 张图时画廊很空 |
| `origin_country` | 否 | string | 8 | 建议 `"CN"` |
| `material` | 否 | string | 80 | 规格表材质。有则传英文 |
| `weight` | 否 | number | — | 克（g）。有则传 |
| `length` / `width` / `height` | 否 | number | — | 规格表尺寸，三个都传才会显示 |
| `currency_code` | 否 | string | 8 | **用 `"eur"`**（默认也是 eur）。后端会把同一金额再写一份 usd |
| `option_title` | 否 | string | 40 | 规格名，默认 `"Title"`。有尺码/容量就用 `"Size"` / `"Capacity"` |
| `sales_channel_name` | 否 | string | 80 | 见第 2 节；缺省 = Velora |
| `variants` | 是 | object[] | 1–50 | 至少一个 |
| `variants[].price` | 是 | number ≥ 0 | — | **欧元主单位**（丹麦店面），例如 `12.5` 表示 €12.50，不是分 |
| `variants[].title` | 否 | string | 80 | 缺省用 option_value |
| `variants[].option_value` | 否 | string | 80 | 规格值；都缺则 `"Default"` |
| `variants[].sku` | 否 | string | 64 | 1688 SKU id 可放这里 |

同一 `option_title` 下，各 variant 的 `option_value` 应互不相同。

### 4. 1688 → 本 API 字段映射

先调 1688（开放平台 `https://gw.api.1688.com/router/rest`，需企业开发者 + 跨境寻源通或等价商品包）：

1. 搜索：`alibaba.cross.product.search` / `alibaba.product.search` → 得到 offerId
2. 详情：`alibaba.cross.productInfo` / `alibaba.cross.product.detail.get`
3. （可选）价格库存刷新：`alibaba.cross.product.price.stock.get`
4. 再 `POST` 本商城。不要只拿搜索摘要铺货。

| 1688 常见字段 | 本 API |
|---------------|--------|
| offerId / productID | `offer_id` |
| subject | 译改后写入 `title`，不要原文 |
| description / 详情 HTML | 译改后写入 `description` |
| 主图 / imageList | `thumbnail` + `images` |
| skuInfos[].price / consignPrice（人民币） | 换成**欧元**后再写入 `variants[].price` |
| skuInfos[].specAttrs / value | `option_title` + `option_value` / `title` |
| skuInfos[].skuId / specId | `variants[].sku` |
| 详情页链接 | `origin_url` = `https://detail.1688.com/offer/{offerId}.html` |
| 重量（kg 则 ×1000） | `weight`（克） |

价格换算（必须做，禁止把人民币数字当欧元传）：

```
eur_price = round(cny_price / FX_CNY_PER_EUR * (1 + MARKUP), 2)
```

默认建议（可被调用方覆盖）：

- `FX_CNY_PER_EUR = 7.8`
- `MARKUP = 1.0`（即卖价 = 成本欧元 × 2）
- 结果必须 `> 0`；算出来是 0 或 NaN 则跳过该 SKU；若所有 SKU 都无效则跳过整品

### 5. 文案规则

Velora（成人）：英文、克制、合规店面用语。不要把中文广告词、工厂型号堆进 title。

Rowan（宠物）：英文宠物用品语气。不要铺成人用品到 Rowan。

title 写人话商品名（名词短语），不要 SEO 关键词堆砌。description 用短段落说明材质/用途/注意事项。SEO 第二遍再传 `handle`、`seo_title`、`seo_description`、`subtitle`、`material`。

### 6. 幂等与错误处理

本商城用 `offer_id`（`external_id` + `import-{offer_id}` handle）识别同一商品。

- 第一次 POST：创建草稿，`201`，`updated: false`
- 同一 `offer_id` 且仍是 **draft**：更新文案/价格/图片/SEO，`200`，`updated: true`。**这是 SEO 优化的正确做法**
- 同一 `offer_id` 已 **published**：失败 `not_allowed`，不要重试创建；跳过

HTTP 形态（Medusa）：

- 成功创建：`201`，body：

```json
{
  "product": {
    "id": "prod_01...",
    "handle": "quiet-massage-stone",
    "status": "draft",
    "offer_id": "709527371507",
    "updated": false
  }
}
```

- 失败：通常 `400`，body 含 `type` + `message`：

| `type` | 含义 | 你该做什么 |
|--------|------|------------|
| `not_allowed` | token 缺失/错误，或服务端未配置；或该 offer 已上架 | 停批或跳过已上架 offer |
| `invalid_data` 且 message 含 `already used` | handle 被别的商品占用 | 换一个 `handle` 后重试该条 |
| `invalid_data` 其它 | 字段不合格 | 修 payload 后可重试该条 |
| `not_found` | 销售渠道名写错 | 核对第 2 节字符串，禁止自创渠道名 |

网络超时：同一 offer 最多再试 2 次，指数退避。收到 `200` + `updated: true` 视为成功。

不要并发狂打；串行或最多 2 并发。

### 7. 验收（对接完成的定义）

1. 不带 token POST → 非 201
2. 错误 token POST → 非 201
3. 正确 token + 合法 JSON → `201` 且 `product.status === "draft"`
4. 再 POST 同一 `offer_id`（仍 draft）→ `200` 且 `product.updated === true`
5. Velora 商品 `sales_channel_name` 为 `Default Sales Channel`
6. Rowan 商品为 `Pet Storefront`
7. `variants[].price` 为数字欧元，不是人民币原文

参考 curl：

```bash
curl -sS -X POST "$BASE_URL/hooks/dropship-listings" \
  -H "Authorization: Bearer $DROPSHIP_INGEST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"offer_id":"709527371507","title":"Quiet massage stone","sales_channel_name":"Default Sales Channel","variants":[{"title":"Default","price":12.5}]}'
```

### 8. 实现顺序

1. 封装 `createDraftListing(payload)`：只打 `/hooks/dropship-listings`
2. 封装 `fetch1688Detail(offerId)`
3. 封装 `map1688ToListing(detail, channel)`：译改 + 汇率 + 渠道
4. 对选中的 offer 列表串行调用；记录 `created | updated_draft | skipped_published | failed`
5. 不要做发布、不要做采购下单、不要做库存同步
6. SEO 优化：对已创建的草稿再 POST 一次，带英文 `handle` / `seo_title` / `material` / 更多 `images`

先用一个真实 offer 跑通第 7 节，再批量。

---

## 复制到这里结束
