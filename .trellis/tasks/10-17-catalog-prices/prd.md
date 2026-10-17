# Show catalog prices without price lists

## Goal

Xandria (`apps/storefront`) must show product prices on PDP and store/list pages without add-to-cart or checkout. Diagnosis is from storefront code only (live production is blocked).

## Requirements

- R1. Format and render a variant's `calculated_amount` + `currency_code` on PDP even when Medusa `price_list_type` is null (default region price, not a price list).
- R2. Same for store/list/preview cards (cheapest variant).
- R3. Keep The Happy Tail helper a copy of the same rule so the duplicated storefront does not regress.
- R4. Sale strikethrough only when `price_list_type === "sale"`.
- R5. Do not change age gate, cart, checkout, payment, domains, or product publish state. No production crawl. No backend edits.

## Out of scope

Deploy, payment/domain changes, publishing products, extracting a shared price package.

## Acceptance Criteria

- [ ] AC1. `getPricesForVariant` returns a formatted price for a payload with `calculated_amount`, `currency_code`, and `price_list_type: null`.
- [ ] AC2. PDP (`ProductPrice`) and list (`ProductPreview`) no longer skip rendering when that helper succeeds.
- [ ] AC3. Cart/checkout still use line-item `total` via `convertToLocale` (unchanged).
- [ ] AC4. Age-gate files unchanged. Pet storefront helper stays in sync (same guard).
- [ ] AC5. Hypotheses discarded from code: CSS hide, age-gate gating of price, locale/currency fetch, sales-channel field list, component fork vs pet.

## Notes

Spot-check after deploy (this task is code + PR only):

- https://shopxandria.com/dk/products/aura-pebble
- https://shopxandria.com/dk/store
- Control: https://thehappytail.shop/dk/store
