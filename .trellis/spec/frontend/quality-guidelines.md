# Quality Guidelines

Frontend standards specific to this storefront.

## Overview

Lint: `next lint` via `npm run lint --workspace=@dtc/storefront` (or `@dtc/storefront-pet`) or root `turbo lint`. TypeScript `strict: true`. There is no storefront Jest suite in-repo; checkout is verified with the backend smoke script and a browser path (Velora: age gate -> cart -> guest checkout -> `pp_mock`; Rowan: no age gate, same mock pay).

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

## Required Patterns

- Dictionaries + `getT` / `useT`.
- **Velora only:** age gate before browsing (cookie 12 months, DOB collected). Rowan (`apps/storefront-pet`) must not mount an age gate or mention age check in the cookie banner.
- Cookie consent banner (essential cookies only; acknowledge, not a full CMP). Distinct cookie names per brand (`velora-cookie-consent` vs `rowan-cookie-consent`).
- Billing descriptor from that app's `BILLING_DESCRIPTOR` (`VLRA*WELLNESS` / `RWN*PETCARE`).
- Guest checkout + mock gateway confirm (`handleMockConfirmPayment` -> `initiatePaymentSession` + `placeOrder`).
- `paymentInfoMap.pp_mock` title key `mockGateway`.
- Light stone/ink + **one** accent per app: Velora `#8E5B6B`, Rowan `#3F6B4F`. Do not mix them.

## Testing Requirements

- `npm run lint` and `npm run build --workspace=@dtc/storefront`.
- After catalog seed: delete `apps/storefront/.next`, then browse `/store`.
- Production-like: `scripts/local-prod-smoke.mjs` (PowerShell `$env:MEDUSA_BACKEND_URL`, `$env:PUBLISHABLE_KEY`) expects captured payment.
- Browser: Age gate -> browse -> add to cart -> guest checkout -> **pp_mock** -> confirmation. Do not block this path on Stripe keys.

`check-env-variables.js` exits the Next process if `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` is missing.

## Code Review Checklist

- [ ] New strings in `src/lib/i18n/messages/` and wired through `en-US.ts`
- [ ] No em-dash in dictionaries
- [ ] Wellness tone; billing name unchanged unless ops rename the brand
- [ ] Checkout still works with only `pp_mock` and no `NEXT_PUBLIC_STRIPE_KEY`
- [ ] Images use `next/image` and allowed hosts
- [ ] Country code routing, not a new `[locale]` segment
- [ ] Cache note if product queries changed
