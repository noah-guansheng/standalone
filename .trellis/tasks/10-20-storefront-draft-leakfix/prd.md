# Restore Xandria storefront draft-product leak fix

## Goal

Stop `apps/storefront` (Xandria / shopxandria.com) from embedding draft products and ops metadata in RSC/HTML page payloads. Restore the Oct 6 storefront leakfix on current `main` without touching HT or the backend.

## Requirements

- R1. Category and collection Store fetches must not request nested `*products`. Nav, footer, home, category, collection, and store routes currently serialize those nested arrays into RSC, and the Store API returns drafts plus `dropship_supplier` / `bigbuy_sku` / `fulfillment_mode` when `*products` is expanded.
- R2. Before any product, category, collection, cart, or order payload is returned to the page, strip non-public fields via `toPublic*` helpers (`status`, nested `products`, category/collection `metadata`, product metadata except `seo_title` / `seo_description`).
- R3. Keep current `main` storefront behavior that is unrelated to the leak (catalog prices, Journal GFM, promo CDN, Node 24). Do not reintroduce Oct 6 extras that are not on `main` (for example `/gb` redirects, product-fetch retry loops, comfort-gels i18n, middleware/next.config changes) unless required for sanitization.
- R4. Diff is `apps/storefront` plus Trellis docs/task files only. Do not change `apps/storefront-pet` or `apps/backend`.
- R5. Do not deploy Vercel. Do not publish products. Do not change payment or domains.

## Acceptance Criteria

- [ ] AC1. `listCategories` / `getCategoryByHandle` omit `*products` and return `toPublicCategory` results.
- [ ] AC2. Collection loaders omit nested `*products` (including `generateStaticParams`) and return `toPublicCollection` results after adult-channel filtering.
- [ ] AC3. `listProducts`, wishlist, cart, and order helpers run `toPublicProduct` / `withPublicLineItemProducts` so published-product ops metadata cannot appear in RSC.
- [ ] AC4. Unit tests cover the whitelist: drafts/status and supplier SKU keys are stripped; SEO metadata keys remain.
- [ ] AC5. PR against `main` is storefront-only (plus Trellis spec/task notes). PR body names the files and the leak path. No Vercel deploy from this task.

## Out of scope

HT storefront, backend Store API sanitizer, payment, domain, publishing draft products, middleware/`next.config` unless a leakfix blocker appears.

## Notes

Live 2026-10-20: home / care / comfort-gels / store each embed ~31 `status:"draft"` markers. PDPs for those drafts already 404. Backend `GET /store/product-categories?fields=*products` still returns drafts; the storefront must not ask for that expand.
