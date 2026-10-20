# State Management

Where state lives: server cache, cookies, URL, localStorage.

## Overview

There is no Redux, Zustand, or React Query layer. Catalog (products, categories, collections) is fetched from Medusa on each request (`no-store`). Cart and regions still use Next `force-cache` plus tag revalidation. UI state is React `useState` plus a few cookies.

## State Categories

| Kind | Mechanism | Examples |
|------|-----------|----------|
| Server / catalog | `lib/data/*` + `cache: "no-store"` for products, categories, collections, variants | Fresh on each request so Admin publish is visible |
| Server / cart / regions | `lib/data/*` + `cache: "force-cache"` and tag revalidation | Cart, regions, locales, payment |
| Auth | Cookie `_medusa_jwt` (`lib/data/cookies.ts`) | Account dashboard |
| Pending email OTP | Cookie `_medusa_verify_jwt` (15 min, httpOnly) | Token from a login/register that returned `verification_required`; used to request/resend the 6-digit code |
| Cart id | Cookie via `getCartId` / `setCartId` | Guest and logged-in carts |
| Age gate | Cookie `xandria-age-verified` (12 months) | Xandria only (`AGE_GATE_COOKIE`). The Happy Tail has no age-gate cookie. |
| Cookie consent | `xandria-cookie-consent` / `happytail-cookie-consent` | GDPR banner; do not reuse names across brands |
| Wishlist | `localStorage` `xandria:wishlist` / `happytail:wishlist` | `/wishlist` |
| Catalog channel | `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` | One `pk_` per storefront. Categories/collections also filtered by `metadata.channel` |
| Checkout step | URL search `?step=` | `payment`, `review`, addresses |
| Locale | Derived from `[countryCode]` | `getLocaleForCountry` |
| Geo country | Cookie `_medusa_geo_country` (30 days) plus platform IP-country headers | Middleware on `/` |

Guest checkout is required: cart + email + address + `pp_mock` without an account. On Rowan, pet-channel guest orders with the same email are attached after register (backend claim). Velora still needs the account transfer form for adult guest orders.

## When to Use Global State

Do not add a global store for cart or products. Use server actions and `revalidateTag`. The exception is wishlist (browser-only) and tiny UI toggles (`useToggleState`).

Age gate visibility is **not** React state on first paint: `app/layout.tsx` injects a script that sets `age-verified` / `age-gate-open` on `<html>` so SSR markup stays identical (no hydration mismatch).

Cookie banner is mounted only when the consent cookie is absent (server wrapper + client acknowledge).

## Server State

`src/lib/config.ts` wraps `@medusajs/js-sdk` with `NEXT_PUBLIC_MEDUSA_BACKEND_URL` and `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`. Fetches attach `x-medusa-locale` when possible.

List/retrieve helpers for **catalog** (products, categories, collections, variants, wishlist product ids) and **journal** (`lib/data/journal.ts`) use `cache: "no-store"` (`CATALOG_FETCH_CACHE` in `lib/data/catalog-cache.ts` for catalog). Product list/detail/wishlist fields are `STORE_PRODUCT_FIELDS` in the same file (`*images`, thumbnail, specs, metadata) so 1688 listings show gallery and specs. Admin publish/unpublish is visible on the next storefront load. Do not put those GETs on `force-cache`. Cart, regions, locales, payment, and fulfillment stay `force-cache` with tag revalidation.

Xandria category/collection GETs must not set `fields=*products`. Store `/store/product-categories` and `/store/collections` are not sales-channel scoped; that expand returns drafts with `status` and ops metadata, and `listCategories()` is used by nav/footer so the leak lands on every HTML page. Fetch published products with `listProducts` (`GET /store/products`). Before returning catalog/cart/order data to a page, run `lib/util/public-catalog.ts` (`toPublicProduct`, `toPublicCategory`, `toPublicCollection`, `withPublicLineItemProducts`). Channel filtering (`metadata.channel !== "pet"`) happens first; the mapper then drops `products`, category/collection `metadata`, product `status`, and non-SEO product metadata keys.

Store, home, product, collection, and category routes set `dynamic = "force-dynamic"` so production does not freeze a static HTML catalog.

`retrieveCart` returns `null` on error (does not throw). `getOrSetCart` throws if the region is missing.

## Common Mistakes

- Setting Vercel `MEDUSA_BACKEND_URL` and expecting the SDK to move. Use `NEXT_PUBLIC_MEDUSA_BACKEND_URL`.
- Assuming wishlist is per-account after login (it is not).
- Assuming Rowan account orders stay empty after a same-email guest checkout. Pet guest orders are claimed in the backend; adult guest orders are not.
- Putting Stripe `Elements` around the whole checkout so missing `NEXT_PUBLIC_STRIPE_KEY` crashes a mock-only cart. `payment-wrapper/index.tsx` wraps Stripe only when the pending session is Stripe-like **and** `stripePromise` exists.
- Forgetting `countryCode` on product list calls (`listProducts` throws if both country and region id are missing).
- Putting catalog product/category/collection GETs on `force-cache`. Admin publish will not show until `.next` is deleted.
- Caching Rowan `listOrders` with `force-cache`. That call must hit `GET /store/orders` so pet guest orders can be claimed in the same request (`cache: "no-store"` in `apps/storefront-pet` only).
- Re-adding `*products` to Xandria category/collection `fields` (Oct 6 leakfix; regresses as draft markers in `self.__next_f.push`). Nav and footer call `listCategories()`.
- Shipping Store product `metadata` into RSC. Only `seo_title` / `seo_description` are public; strip the rest in `toPublicProduct`.
