# State Management

Where state lives: server cache, cookies, URL, localStorage.

## Overview

There is no Redux, Zustand, or React Query layer. Server state is Medusa via the JS SDK with Next `force-cache` and tag revalidation. UI state is React `useState` plus a few cookies.

## State Categories

| Kind | Mechanism | Examples |
|------|-----------|----------|
| Server / catalog / cart | `lib/data/*` + `cache: "force-cache"` | Products, regions, collections, cart retrieve |
| Auth | Cookie `_medusa_jwt` (`lib/data/cookies.ts`) | Account dashboard |
| Pending email OTP | Cookie `_medusa_verify_jwt` (15 min, httpOnly) | Token from a login/register that returned `verification_required`; used to request/resend the 6-digit code |
| Cart id | Cookie via `getCartId` / `setCartId` | Guest and logged-in carts |
| Age gate | Cookie `velora-age-verified` (12 months) | Velora only (`AGE_GATE_COOKIE`). Rowan has no age-gate cookie. |
| Cookie consent | `velora-cookie-consent` / `rowan-cookie-consent` | GDPR banner; do not reuse names across brands |
| Wishlist | `localStorage` `velora:wishlist` / `rowan:wishlist` | `/wishlist` |
| Catalog channel | `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | One `pk_` per storefront. Categories/collections also filtered by `metadata.channel` |
| Checkout step | URL search `?step=` | `payment`, `review`, addresses |
| Locale | Derived from `[countryCode]` | `getLocaleForCountry` |

Guest checkout is required: cart + email + address + `pp_mock` without an account.

## When to Use Global State

Do not add a global store for cart or products. Use server actions and `revalidateTag`. The exception is wishlist (browser-only) and tiny UI toggles (`useToggleState`).

Age gate visibility is **not** React state on first paint: `app/layout.tsx` injects a script that sets `age-verified` / `age-gate-open` on `<html>` so SSR markup stays identical (no hydration mismatch).

Cookie banner is mounted only when the consent cookie is absent (server wrapper + client acknowledge).

## Server State

`src/lib/config.ts` wraps `@medusajs/js-sdk` with `NEXT_PUBLIC_MEDUSA_BACKEND_URL` and `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`. Fetches attach `x-medusa-locale` when possible.

List/retrieve helpers set `cache: "force-cache"`. **Stale catalog:** after `npm run seed:products` / `seed:products-pet` or any product/category mutation, remove `apps/storefront/.next` and/or `apps/storefront-pet/.next` before `next dev` / `next start`. Tag revalidation does not always bust a warm `.next` cache for those GETs.

`retrieveCart` returns `null` on error (does not throw). `getOrSetCart` throws if the region is missing.

## Common Mistakes

- Setting Vercel `MEDUSA_BACKEND_URL` and expecting the SDK to move. Use `NEXT_PUBLIC_MEDUSA_BACKEND_URL`.
- Assuming wishlist is per-account after login (it is not).
- Putting Stripe `Elements` around the whole checkout so missing `NEXT_PUBLIC_STRIPE_KEY` crashes a mock-only cart. `payment-wrapper/index.tsx` wraps Stripe only when the pending session is Stripe-like **and** `stripePromise` exists.
- Forgetting `countryCode` on product list calls (`listProducts` throws if both country and region id are missing).
