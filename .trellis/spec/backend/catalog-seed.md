# Catalog Seed

Wellness catalog seed and how demo clothing is hidden.

## When this applies

Editing `src/scripts/catalog-data.ts`, `src/scripts/product-catalog-seed.ts`, product metadata, category visibility for the storefront, or Admin product CSV import (`src/lib/product-import/`).

## Commands

From `apps/backend`:

```
npm run seed:products
```

From repo root:

```
npm run backend:seed:products
```

This is `medusa exec ./src/scripts/product-catalog-seed.ts`. It is **not** part of `predeploy`. Fresh EC2 Postgres gets `initial-data-seed` (demo clothing + region) via migrate scripts; wellness SKUs appear only after `seed:products`.

`npm run seed` (`medusa db:migrate:scripts`) does **not** run the catalog exec script.

## Idempotency

- Skips product handles that already exist.
- Creates missing inventory levels only.
- Does not touch regions, payment providers, or admin users.

Requires a sales channel, shipping profile, and stock location from `initial-data-seed`. Missing any of those throws `MedusaError` `NOT_FOUND`.

## Fulfillment mode

Type `FulfillmentMode = "own_stock" | "dropship"` in `catalog-data.ts`.

Written to product `metadata`:

- `fulfillment_mode`: `own_stock` or `dropship`
- `dropship_supplier`: optional, when `product.supplier` is set

Stock in catalog data: own_stock uses finite counts (e.g. 80/90/120); dropship uses 999. Inventory levels use SKU map from `CATALOG_PRODUCTS`.

Admin can read metadata; there is no extra custom module.

## Demo clothing (do not hard-delete)

Medusa starter products/handles: `t-shirt`, `sweatshirt`, `sweatpants`, `shorts`. Categories: `shirts`, `sweatshirts`, `pants`, `merch`.

Previous test orders leave inventory reservations, so delete fails. `hideDemoCatalog`:

- Products: `status: draft`, `sales_channels: []` (Store API hides them).
- Categories: `is_active: false`, `is_internal: true`.

Copy in `catalog-data.ts` must stay sexual-wellness / self-care language (materials, quiet operation). No explicit sexual content (payment and ad review).

## Catalog shape

`CATALOG_PRODUCTS` / `CATALOG_CATEGORIES` in `catalog-data.ts`. Seed creates types, tags, nested categories, optional `bestsellers` collection (`BESTSELLERS_HANDLE`), images via `catalogImages`, EUR prices via `catalogPrices`.

Batch create size: 8 products per workflow run.

## Pet catalog (second storefront)

The Happy Tail (`apps/storefront-pet`, port **8001**, `thehappytail.shop`) uses the **same** Medusa process. Isolation is a second sales channel + publishable key, not a second backend.

| Piece | Adult (Xandria :8000) | Pet (The Happy Tail :8001) |
|-------|----------------------|-------------------|
| Seed | `npm run seed:products` | `npm run seed:products-pet` |
| Data | `catalog-data.ts` | `pet-catalog-data.ts` |
| Sales channel | `Default Sales Channel` | `Pet Storefront` |
| Publishable key title | `Default Publishable API Key` | `Pet Storefront` |
| Collection handle | `bestsellers` | `rowan-picks` (must not match `/bestseller/i`) |
| Category metadata | none (treated as adult) | `{ channel: "pet" }` |

Do not add pet SKUs to `catalog-data.ts`. Do not link pet products to the default channel. Pet category handles must not collide (`care-pets` not `care`). Guest orders on this channel are auto-attached after register; see [Pet Guest Orders](./pet-guest-orders.md).

Store `/store/product-categories` and `/store/collections` are **not** sales-channel scoped. Products **are**. Storefronts filter categories/collections in `src/lib/data/categories.ts` / `collections.ts`.

Root: `npm run backend:seed:products-pet`.

Local CORS must include `http://localhost:8001` on `STORE_CORS` and `AUTH_CORS`. Production template stays `REPLACE_ME_*`.

## Scenario: Dual storefront catalog isolation

### 1. Scope / Trigger

Two Next apps share one Medusa. A shared publishable key would leak adult SKUs onto the pet site (and the reverse). Category nav would mix names because the Store API lists all active categories.

### 2. Signatures

- `medusa exec ./src/scripts/pet-catalog-seed.ts` (`npm run seed:products-pet`)
- Store `GET /store/products` with `x-publishable-api-key` (channel-scoped)
- Store `GET /store/product-categories?fields=...,metadata` (not channel-scoped)
- `createSalesChannelsWorkflow` name `Pet Storefront`
- `createApiKeysWorkflow` title `Pet Storefront`, type `publishable`
- `linkSalesChannelsToApiKeyWorkflow` / `linkSalesChannelsToStockLocationWorkflow`

### 3. Contracts

- Pet products: `sales_channels: [{ id: petChannelId }]` only
- Pet categories/collections: `metadata.channel = "pet"`
- Velora `.env.local`: adult `pk_`
- Rowan `.env.local`: pet `pk_`, `NEXT_PUBLIC_BASE_URL=http://localhost:8001`
- Never commit `pk_` or `.env`

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| No sales channel / stock location / shipping profile | `MedusaError` `NOT_FOUND` |
| Re-run seed | Skip existing handles, channel name, key title; log existing key (no invented token) |
| Storefront uses the other site's `pk_` | Wrong catalog on that origin |
| Category filter omitted | Velora nav shows Dogs/Cats |

### 5. Good / Base / Bad Cases

- **Good**: Adult `pk_` lists `aura-pebble`; pet `pk_` lists `meadow-kibble`; Velora nav has no Dogs; Rowan nav has no Personal Massagers.
- **Base**: Idempotent second `seed:products-pet` creates 0 products.
- **Bad**: Both `.env.local` files share one `pk_`; or pet collection handle `bestsellers`.

### 6. Tests Required

- Curl both keys against `/store/products?fields=handle` and assert handle sets do not overlap.
- `npm run lint --workspace=@dtc/storefront-pet`
- Browser: `:8000/dk` age gate + adult titles; `:8001/dk` no age gate + pet titles. After seed, delete `apps/storefront/.next` and `apps/storefront-pet/.next` if lists look stale.

### 7. Wrong vs Correct

#### Wrong

```
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=<same pk on both apps>
# pet products also linked to Default Sales Channel
collection handle: bestsellers
```

#### Correct

```
# apps/storefront/.env.local
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_<adult>

# apps/storefront-pet/.env.local
NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_<pet>
NEXT_PUBLIC_BASE_URL=http://localhost:8001
```

## Admin CSV import (wholesale / 1688 dumps)

Medusa Admin `POST /admin/products/imports` validates with `CreateProduct`. 1688-style CSVs fail before products exist:

- Empty **Variant Title** → 500 `variants[0].title` expected string
- **Product Id** set to the Chinese handle → confirm 202 then `product_id` relationship error
- **Product Type Id** like `Adult Products` is not a `ptyp_` id
- Empty **Product Sales Channel 1** → import can succeed but Velora Store API hides the SKUs

`src/lib/product-import/sanitize-csv.ts` runs on that Admin route via `src/api/middlewares.ts`. It **decodes GBK/GB18030** (typical 1688 / Excel-on-Windows dumps) into UTF-8 before parsing, slugs handles to `import-<external-id>`, fills variant titles, clears fake ids, assigns **Default Sales Channel**, sets **Product Status to `draft`** on creates (CSV `published` is ignored so imports do not go live), and sets allow-backorder when manage-inventory is on (no inventory rows in those dumps). A real Medusa export (`prod_` / `variant_` / `aura-pebble`) is left as an update, including status. Re-import after a GBK decode fix: delete the garbled `import-*` rows first so handles do not collide. Bulk publish: Products list widget **Publish 1688 drafts**, or `/app/product-batch` (sidebar: Products → Batch manage) which can select all matching a filter, not only the current page.

Velora `next.config.js` allows `*.alicdn.com` so imported thumbnails render.

## Anti-patterns

- `deleteProducts` on demo handles after checkout tests.
- Leaving demo categories public so the storefront shows shirts next to wellness.
- Putting `fulfillment_mode` on the variant only; this project stores it on the product metadata.
- Running catalog seed as a substitute for `medusa db:migrate` on an empty database.
- Reusing one publishable key for Velora and Rowan.
- Naming the pet collection so `/bestseller/i` matches it (`rowan-picks` is the locked handle).
