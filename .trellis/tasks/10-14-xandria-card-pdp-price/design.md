# Design: Xandria default catalog price

## Behavior gap

Cards call `getProductPrice().cheapestPrice`. PDP `ProductActions` selects `firstPurchasableOptions` and `ProductPrice` renders that variant. Formatter `getPricesForVariant` also returns null when `price_list_type` is missing, which is the live default.

## Where it lives

- `apps/storefront/src/lib/util/get-product-price.ts` — format + pick
- `apps/storefront/src/modules/products/components/product-preview/index.tsx` — list / Featured / related cards
- `apps/storefront/src/modules/products/components/product-preview/price.tsx` — card amount node
- `apps/storefront/src/modules/products/components/product-price/index.tsx` — PDP buy box
- `apps/storefront/src/lib/util/product-availability.ts` — already defines purchasable (reuse)

## Contract

`getPricesForVariant(variant)`:

- Require `calculated_amount != null` and `currency_code`.
- `original_amount` falls back to `calculated_amount`.
- `price_type` is `price_list_type` or `"default"` (null is not a missing price).

`getDefaultPricedVariant(product)`:

1. Variants with a calculated amount.
2. First of those that `isVariantPurchasable` (same rule as PDP add-to-cart).
3. Else cheapest by `calculated_amount`.

`getProductPrice` still returns `cheapestPrice` (JSON-LD lowest offer) and `variantPrice`. Cards and the PDP empty-selection path use `defaultPrice` from `getDefaultPricedVariant`.

`PreviewPrice` is a sync component (no extra RSC stream slot) and sets `data-product-handle`.

## Not doing

- Per-card `listProducts({ id })` refetch (list already requests `*variants.calculated_price`).
- Backend price edits.
- `apps/storefront-pet` copy of the helper.
