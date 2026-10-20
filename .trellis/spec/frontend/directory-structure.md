# Directory Structure

How `@dtc/storefront` (Velora) is organized. `@dtc/storefront-pet` (Rowan) is a copy of this tree on port **8001**: same modules/lib layout, different `brand.ts`, dictionaries, Tailwind accent, and no age gate. Do not extract a shared `packages/ui` until a later task.

## Overview

Next.js App Router. Feature UI lives in `src/modules/<domain>/`. Data access lives in `src/lib/data/` as server actions. Dictionaries live in `src/lib/i18n/`.

Do not recreate a `src/components/` tree at the app root; the starter uses `modules/`.

## Directory Layout

```
apps/storefront/
├── next.config.js              # images.remotePatterns (picsum, S3, CloudFront, `*.alicdn.com`)
├── tailwind.config.js          # surface/ink/accent tokens
├── check-env-variables.js      # requires NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
├── .env.template
├── src/
│   ├── app/
│   │   ├── layout.tsx          # fonts, age-gate pre-paint script, OG
│   │   ├── sitemap.ts, robots.ts, opengraph-image.tsx
│   │   └── [countryCode]/
│   │       ├── layout.tsx      # I18nProvider, nav/footer for main
│   │       ├── (main)/         # store, product, cart, account, wishlist, CMS pages
│   │       └── (checkout)/     # checkout (no main chrome)
│   ├── middleware.ts           # countryCode + x-storefront-country
│   ├── lib/
│   │   ├── brand.ts
│   │   ├── config.ts           # Medusa JS SDK
│   │   ├── geo-country.ts      # IP / platform geo headers for middleware
│   │   ├── constants.tsx       # paymentInfoMap, isMockGateway, isNowpayments
│   │   ├── i18n/               # locales, getT, useT, messages/*
│   │   ├── data/               # "use server" Store API helpers
│   │   ├── hooks/              # useWishlist, useToggleState, useInView
│   │   ├── seo/
│   │   └── util/               # public-catalog (Xandria RSC whitelist), prices, markdown
│   ├── modules/                # domain UI (account, cart, checkout, home, layout, ...)
│   └── styles/globals.css
```

Important routes (all under `[countryCode]`):

| Path | Purpose |
|------|---------|
| `/` | Home |
| `/store`, `/products/[handle]`, `/categories/[...category]`, `/collections/[handle]` | Catalog |
| `/cart`, `/checkout` | Cart and guest checkout |
| `/wishlist` | localStorage wishlist |
| `/account` | Login + dashboard (orders, addresses, profile). Logged-out UI is a centered card (no empty nav column). Register/login of unverified customers collect a 6-digit email OTP (`email-code-step`). |
| `/order/[id]/confirmed` | Order confirmation |
| `/privacy-policy`, `/shipping`, `/returns`, `/faq`, `/about`, `/contact`, `/terms-of-use` | Policy / brand / help pages. `/customer-service` redirects to `/contact`. |
| `/journal`, `/journal/[handle]` | Shoppable journal stories. PDP also shows a related-journal rail. |

There is no storefront `/app` or `/admin`.

## Module Organization

- **templates**: page-level composition (`modules/products/templates`).
- **components**: feature pieces (`modules/checkout/components/payment`).
- **design-system**: brand primitives (`modules/common/components/design-system/*`) for marketing/layout. Checkout/account still use `modules/common/components/ui` `Button` in several flows; do not mix shape tokens (pill vs not) when adding **new** marketing CTAs.

New page: add `src/app/[countryCode]/(main)/.../page.tsx` plus module components. Add strings under `src/lib/i18n/messages/` and re-export via `en-US.ts`.

## Naming Conventions

- Files: `index.tsx` inside a kebab-case folder (`age-gate/`, `cookie-consent/`).
- Hooks: `use-*.ts(x)` under `src/lib/hooks`.
- Server data: verb-led (`listProducts`, `retrieveCart`, `placeOrder`).
- Country param: `countryCode` (middleware header `x-storefront-country`).

## Examples

- Age gate: `modules/layout/components/age-gate/`
- Wishlist: `lib/hooks/use-wishlist.ts` + `app/[countryCode]/(main)/wishlist/page.tsx`
- Mock pay: `modules/checkout/components/payment-container/mock-container.tsx`
- Crypto pay: `modules/checkout/components/payment-container/nowpayments-container.tsx`
