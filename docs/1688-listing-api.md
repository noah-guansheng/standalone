# 1688 one-click listing API

This document is the contract for listing 1688-sourced products onto this catalog (Velora adult channel and/or Rowan pet channel).

This backend does **not** call 1688 for you. A 铺货 tool (or a script you run) must:

1. Pull product data from 1688.
2. Map fields into the JSON below.
3. `POST` (or `PATCH`) that JSON to this store with the **dropship ingest token**.
4. Leave products in **draft**. Send the same `offer_id` again to update copy/SEO. An operator publishes them in Admin (`/app` or **Products → Batch manage**).

CSV dumps still work: Admin `POST /admin/products/imports` is sanitized for 1688/Excel GBK files. Prefer this JSON API when you already have structured offer data.

To feed a third-party / 铺货 AI the full integration prompt, copy `docs/1688-listing-ai-brief.md` (the block under “从这里开始复制”).

## Auth (give this to 1688 / 铺货 tool)

Do **not** log in as Admin for automatic listing. Use a long-lived ingest token that can only create draft listings.

| Item | Value |
|------|--------|
| Base URL | Medusa backend origin (local `http://localhost:9000`) |
| Path | `POST` or `PATCH` `/hooks/dropship-listings` |
| Auth | Header `Authorization: Bearer <DROPSHIP_INGEST_TOKEN>` |
| Alternate header | `X-Dropship-Token: <DROPSHIP_INGEST_TOKEN>` |
| Content-Type | `application/json` |

Set `DROPSHIP_INGEST_TOKEN` in `apps/backend/.env` (local) or the production env UI. Generate with:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Restart the backend after changing the env value. Rotate by replacing the env var and restarting; the old token stops working immediately.

If the env var is missing or shorter than 32 characters, the hook returns an error and creates nothing.

This token cannot publish products, read orders, or open `/app`. Operators still publish in Admin. Draft listings can be updated with the same token.

Optional: `POST /admin/products/dropship-listings` still accepts an Admin JWT (same session as `/app`) for manual tools. 1688 automation should use the hook + ingest token.

## Upstream: 1688 APIs you call first

Official platform: [open.1688.com](https://open.1688.com). Gateway: `https://gw.api.1688.com/router/rest`.

Enterprise developer + **跨境寻源通** (or the matching product API package) is required for cross-border listing. Personal developer keys cannot call order/cross APIs.

Typical pull sequence:

| Step | API | Use |
|------|-----|-----|
| Search / select | `alibaba.cross.product.search` or `alibaba.product.search` | Find offer ids |
| Detail | `alibaba.cross.productInfo` / `alibaba.cross.product.detail.get` | Title, SKUs, images, price, weight, HS hints |
| Price / stock (later) | `alibaba.cross.product.price.stock.get` | Refresh; not required for first listing |
| Batch | `alibaba.product.batch.get` | Up to ~100 offers |

Map 1688 fields roughly as:

| 1688 | This API |
|------|----------|
| offerId / productID | `offer_id` |
| subject / translated title | `title` (rewrite into English wellness or pet copy before send) |
| English URL slug | `handle` (optional SEO pass) |
| description / translated HTML | `description` |
| short English line | `subtitle` |
| material / specs | `material`, `weight`, `length`, `width`, `height` |
| image list | `thumbnail` + `images[]` (alicdn URLs are allowed on Velora; Rowan also allows `*.alicdn.com`) |
| SKU list, price | `variants[]` |
| spec name | `option_title` / `option_value` |
| product URL | `origin_url` |

Do **not** auto-publish. Adult and pet catalogs are isolated by sales channel. Send `sales_channel_name`: `"Default Sales Channel"` for Velora, `"Pet Storefront"` for Rowan.

Order placement (`alibaba.cross.order.create`) is **out of scope** here. Listing is catalog-only.

## Request body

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
  "images": ["https://cbu01.alicdn.com/img/example.jpg"],
  "origin_country": "CN",
  "material": "Body-safe silicone",
  "weight": 180,
  "length": 12,
  "width": 8,
  "height": 4,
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

| Field | Required | Notes |
|-------|----------|--------|
| `offer_id` | yes | 1688 offer id. Identity for create and draft update (`external_id`) |
| `title` | yes | Storefront title. Translate and rewrite; do not paste raw Chinese onto Velora |
| `handle` | no | SEO slug. Default `import-<offer_id>` |
| `subtitle` | no | Short English line under the title on the PDP |
| `seo_title` / `seo_description` | no | Storefront HTML title / meta description |
| `material` / `weight` / dimensions | no | Specs tab (`length`+`width`+`height` together) |
| `thumbnail` + `images[]` | no | Gallery. Send every useful alicdn URL (up to 12) |
| `variants` | yes | At least one. `price` is EUR major units (DK storefront) |
| `sales_channel_id` or `sales_channel_name` | no | Default: Default Sales Channel (Velora) |
| `currency_code` | no | Default `eur`. Same amount is also written for USD |
| `option_title` | no | Default `Title` |

Always stored on the product:

- `status`: `draft` (ingest never publishes)
- `external_id`: the offer id
- `metadata.fulfillment_mode`: `dropship`
- `metadata.source`: `1688`
- `metadata.offer_id`: the offer id
- variants: `manage_inventory: false`, `allow_backorder: true`
- variant prices: EUR and USD (same major-unit amount)

## Success

First create: `201`. Same `offer_id` while the product is still **draft**: `200` and the draft is updated (title, handle, copy, images, prices, SEO). `PATCH` is the same handler.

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

## Errors

| Case | Type |
|------|------|
| Missing or invalid ingest token | `NOT_ALLOWED` |
| Ingest token env not configured | `NOT_ALLOWED` |
| Missing title / offer_id / variants | `INVALID_DATA` |
| Custom `handle` already used by another product | `INVALID_DATA` |
| Same offer is already **published** | `NOT_ALLOWED` (ingest cannot change a live product) |
| Unknown sales channel | `NOT_FOUND` |
| Missing Admin JWT on the Admin path | Medusa 401 |

Re-listing a **draft** is an update. Re-listing a **published** offer is rejected; change copy in Admin or unpublish first.

## After listing

1. Review title, handle, images, and English copy in Admin (1688 drafts show an SEO note on the product page).
2. Or POST the same `offer_id` again with `handle` / `seo_title` / English `title`.
3. Attach categories / tags if needed.
4. Publish in bulk from Admin Products: the **Publish 1688 drafts** bar, or **Products → Batch manage** (`/app/product-batch`).

## curl example

```bash
curl -sS -X POST "$MEDUSA_BACKEND_URL/hooks/dropship-listings" \
  -H "Authorization: Bearer $DROPSHIP_INGEST_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"offer_id":"709527371507","title":"Quiet massage stone","sales_channel_name":"Default Sales Channel","variants":[{"title":"Default","price":12.5}]}'
```

PowerShell:

```powershell
$headers = @{
  Authorization = "Bearer $env:DROPSHIP_INGEST_TOKEN"
  "Content-Type" = "application/json"
}
$body = '{"offer_id":"709527371507","title":"Quiet massage stone","sales_channel_name":"Default Sales Channel","variants":[{"title":"Default","price":12.5}]}'
Invoke-RestMethod -Method Post -Uri "http://localhost:9000/hooks/dropship-listings" -Headers $headers -Body $body
```
