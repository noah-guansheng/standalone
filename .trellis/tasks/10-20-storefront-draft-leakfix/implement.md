# Implement: restore Xandria public-catalog leakfix

## Order

1. Add `apps/storefront/src/lib/util/public-catalog.ts` from the Oct 6 overlay.
2. `categories.ts`: drop `*products` from list/detail fields; map `toPublicCategory`.
3. `collections.ts`: restore overlay (explicit fields without `*products`, adult-channel filter, `toPublicCollection`); strip `*products` if a caller still passes it.
4. `collections/[handle]/page.tsx`: `generateStaticParams` must not request `fields: "*products"`.
5. `products.ts` / `wishlist.ts`: `map(toPublicProduct)` only. Do not add overlay retry logic.
6. `cart.ts` `retrieveCart` and `orders.ts` retrieve/list: `withPublicLineItemProducts`.
7. Unit tests for the mapper (`tsx --test`, same pattern as Journal GFM).
8. Spec: record the "never `*products` on category/collection" contract so a later deploy cannot drop the overlay again.

## Validation

- `tsx --test src/lib/util/public-catalog.test.ts` in `@dtc/storefront`
- `npm run lint --workspace=@dtc/storefront`
- Confirm `git diff` has no `apps/storefront-pet` or `apps/backend` code changes
- Grep `apps/storefront` for `*products` on category/collection fetches: should be gone

## Rollback

Revert the commit/PR. Do not Vercel deploy from this task.
