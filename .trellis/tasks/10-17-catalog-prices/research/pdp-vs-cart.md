# PDP/list vs cart price paths (code only)

## Catalog (missing prices)

- Fetch: `listProducts` / product retrieve with `STORE_PRODUCT_FIELDS` including `*variants.calculated_price` and `region_id`.
- Display: `getProductPrice` → `getPricesForVariant`.
- Guard (bug): `calculatedAmount == null || originalAmount == null || !currencyCode || !priceListType`.
- `priceListType` is `variant.calculated_price.calculated_price.price_list_type`.
- Seed prices (`catalogPrices` in `apps/backend/src/scripts/catalog-data.ts`) are `{ amount, currency_code }` only. No price list. Medusa then returns `price_list_type: null`.
- UI: `ProductPrice` skeleton when helper returns null; `ProductPreview` `{cheapestPrice && <PreviewPrice />}`.

## Cart/checkout (prices visible)

- `LineItemPrice` / `LineItemUnitPrice` use `item.total` and `item.original_total`.
- `CartTotals` uses `item_subtotal`, `total`, cart `currency_code`.
- None of these read `price_list_type`.

## Happy Tail control

Same helper, same preview/PDP components, same catalog fields. Not a CSS or age-gate difference (pet has no age gate). Age gate on Xandria only toggles `age-gate-open` / `age-verified` on `<html>`; it does not strip prices from the payload.

## Git

`6f03a09` added the `!priceListType` requirement while replacing a local `VariantWithPrice` intersection type.
