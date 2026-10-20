# Oct 6 overlay vs current main (2026-10-20)

## Production evidence

`FINDING.md` (2026-10-20): shopxandria.com home / care / comfort-gels / store each embed 31 `status:"draft"` markers plus `dropship_supplier` / `bigbuy_sku` / `fulfillment_mode` in RSC. PDPs for those drafts 404. Store `GET /store/products?handle=<draft>` returns `[]`. Store `GET /store/product-categories?handle=comfort-gels&fields=*products` returns 10 drafts.

Oct 6 storefront deploy `dpl_E7z7gZkJ…` readback: 0 draft markers. Later deploys from `main` (no `public-catalog`) regressed it.

## Current main leak sites (verified in tree)

| File | Leak |
|------|------|
| `apps/storefront/src/lib/data/categories.ts` | `CATEGORY_LIST_FIELDS` and `CATEGORY_DETAIL_FIELDS` include `*products` |
| `apps/storefront/src/lib/data/collections.ts` | `getCollectionByHandle` uses `fields: "*products"` |
| `apps/storefront/src/app/[countryCode]/(main)/collections/[handle]/page.tsx` | `listCollections({ fields: "*products" })` |
| `apps/storefront/src/lib/data/catalog-cache.ts` | `STORE_PRODUCT_FIELDS` includes `+metadata` (published SKUs still leak ops keys unless mapped) |

`listCategories()` is used by nav, footer, home, sitemap, and category templates, so every chrome page serializes nested category products.

Category/collection templates only need nested `products?.length` for skeleton fallback (defaults to 8). Grids load via `listProducts`.

## Overlay files to restore (behavior only)

Known-good overlay: `public-catalog.ts`, `categories.ts`, `collections.ts`, `products.ts` (`toPublicProduct` only), `cart.ts`, `orders.ts`, `wishlist.ts`.

Skip from overlay unless already on main: product fetch retries, `/gb` redirects, middleware/`next.config`, comfort-gels i18n, HT overlay, backend sanitizer.

## Keep from current main

Pricing (`price_list_type: null`), Journal GFM (`journal-markdown.ts` + tests), promo CDN, Node 24 / Next 15.5.
