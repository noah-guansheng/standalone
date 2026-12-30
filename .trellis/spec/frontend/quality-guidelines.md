# Quality Guidelines

Frontend standards specific to this storefront.

## Overview

Lint: `next lint` via `npm run lint --workspace=@dtc/storefront` (or `@dtc/storefront-pet`) or root `turbo lint`. TypeScript `strict: true`. There is no storefront Jest suite in-repo; checkout is verified with the backend smoke script and a browser path (Xandria: age gate -> cart -> guest checkout -> `pp_mock`; The Happy Tail: no age gate, same mock pay).

## Forbidden Patterns

- User-visible em-dash (`—`) or en-dash (`–`). Hyphen or rewrite the sentence.
- Hardcoded UI copy in components (except brand constants from `@lib/brand` and a few format tokens like `YYYY`).
- Requiring Stripe to place an order. Adult catalog cannot rely on Stripe; MVP pay is `pp_mock`.
- `unoptimized` on `next/image` for product/hero images (optimization is on for AC5).
- Dark mode palettes or `class="dark"` product theme.
- pnpm / yarn as the install tool.
- Admin UI on Vercel or a storefront `/admin` route.
- Env name `MEDUSA_BACKEND_URL` for the Next SDK (ignored).
- Explicit sexual copy or imagery (wellness tone only).
- `"use server"` files exporting a non-async const (Next throws `Only async functions are allowed to be exported`). Put handles like `rowan-picks` in `brand.ts`, not `lib/data/*.ts`.
- Treating `variants.calculated_price.calculated_price.price_list_type` as required before rendering a catalog price. Default region prices return `calculated_amount` + `currency_code` with `price_list_type: null`. `getPricesForVariant` must format those; only `=== "sale"` uses the list type. Cart/checkout still show line-item amounts if catalog helpers return null, which hides the bug.
- Treating cart/order money totals as plain numbers. The Store API returns them as BigNumber objects (`{ numeric_, raw_, bignumber_ }`), not numbers: passing one raw to `Intl.NumberFormat` formats as NaN ("€NaN"), and `?? 0` does not catch it (the object is truthy). Always normalize with `lib/util/money` `toNumber` before formatting, comparing, or doing arithmetic; `convertToLocale` already normalizes. Found live 2026-12-30: every checkout total showed €NaN until `toNumber` was added.
- Requesting `*products` (or `products`) on Store category/collection fetches in `apps/storefront`. That expand is not sales-channel scoped and returns drafts plus ops metadata (`dropship_supplier`, `bigbuy_sku`, `fulfillment_mode`) into RSC/HTML. Load products via `GET /store/products` (`listProducts`) and sanitize with `lib/util/public-catalog.ts`.
- Passing Store product/category/collection/cart/order payloads into a page without `toPublicProduct` / `toPublicCategory` / `toPublicCollection` / `withPublicLineItemProducts`. Product `metadata` is an internal bag; only `seo_title` and `seo_description` are public.

## Required Patterns

- Dictionaries + `getT` / `useT`.
- **Xandria only:** age gate before browsing (cookie 12 months, DOB collected). The Happy Tail (`apps/storefront-pet`) must not mount an age gate or mention age check in the cookie banner.
- Cookie consent banner (essential cookies only; acknowledge, not a full CMP). Distinct cookie names per brand (`xandria-cookie-consent` vs `happytail-cookie-consent`).
- Billing descriptor from that app's `BILLING_DESCRIPTOR` (`XNDR*WELLNESS` / `THT*PETCARE`).
- Guest checkout + mock gateway confirm (`handleMockConfirmPayment` -> `initiatePaymentSession` + `placeOrder`). NOWPayments is an additional channel (`pp_nowpayments_adult` / `_pet`); checkout must still complete on mock when crypto keys are unset.
- `paymentInfoMap.pp_mock` title key `mockGateway`. `pp_nowpayments*` title key `crypto`.
- Light stone/ink + **one** accent per app: Xandria `#8E5B6B`, The Happy Tail `#3F6B4F`. Do not mix them.

## Testing Requirements

- `npm run lint` and `npm run build --workspace=@dtc/storefront`.
- After catalog seed: browse `/store` (catalog GETs are `no-store`; do not require deleting `.next` for newly published products).
- Production-like: `scripts/local-prod-smoke.mjs` (PowerShell `$env:MEDUSA_BACKEND_URL`, `$env:PUBLISHABLE_KEY`) expects captured payment.
- Browser: Age gate -> browse -> add to cart -> guest checkout -> **pp_mock** -> confirmation. Do not block this path on Stripe keys.

`check-env-variables.js` exits the Next process if `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` is missing.

## Code Review Checklist

- [ ] New strings in `src/lib/i18n/messages/` and wired through `en-US.ts`
- [ ] No em-dash in dictionaries
- [ ] Wellness tone; billing name unchanged unless ops rename the brand
- [ ] Checkout still works with only `pp_mock` and no `NEXT_PUBLIC_STRIPE_KEY`
- [ ] Images use `next/image` and allowed hosts (`*.alicdn.com` on Xandria and The Happy Tail for 1688 thumbnails)
- [ ] Country code routing, not a new `[locale]` segment
- [ ] Catalog GETs stay `no-store`; do not reintroduce `force-cache` on products/categories/collections
- [ ] PDP/list prices still render when `price_list_type` is null (do not require a Medusa price list to show an amount)
- [ ] Xandria category/collection loaders do not request `*products`; public-catalog mappers still strip nested products, `status`, and non-SEO metadata before RSC
