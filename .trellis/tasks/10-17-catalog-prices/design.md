# Design: catalog prices without a price list

## Behavior gap

PDP/list call `getProductPrice` → `getPricesForVariant`, which returns null unless `price_list_type` is truthy. Default region prices (seed `catalogPrices`) have amount + currency and `price_list_type` null. `ProductPrice` then shows a pulse skeleton; `ProductPreview` omits the price node.

Cart/checkout never use that helper. `LineItemPrice` / `LineItemUnitPrice` format `item.total` / `item.original_total` with `convertToLocale`, so amounts appear only after add-to-cart.

## Where it lives

`apps/storefront/src/lib/util/get-product-price.ts` (and the pet copy). Introduced in `6f03a09` while loosening types: the old guard was only `calculated_amount`.

Happy Tail (`apps/storefront-pet`) is not a different component tree. Same helper, same `STORE_PRODUCT_FIELDS` (`*variants.calculated_price`), same seed price shape (EUR/USD amounts, no price list). If pet catalog happens to have Admin price lists, its `price_list_type` would be set and prices would show; Xandria default prices would not. The helper should treat default region prices as valid in both apps.

## Change

Require `calculated_amount != null` and `currency_code`. Do not require `price_list_type` or `original_amount`. Fall back original to calculated. Pass list type through (`""` when null) so `=== "sale"` stays false.

## Not doing

Backend, keys, CSS, age gate, shared package.
