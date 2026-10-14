# Fix Xandria list/Featured vs PDP card prices

## Goal

Shoppers on Xandria (`apps/storefront`) see the same selling price on a product list card, Featured/bestsellers card, and the PDP buy box for that product handle.

## Background

Ops reported live mismatches (list/Featured vs PDP) for `aura-pebble`, `kindred-remote`, `gift-sleeve`, `storage-case`, and `two-of-us-ring`. Adjacent-swap was the working hypothesis.

Live re-check (shopxandria.com, 2026-10-14, age-verified HTML + RSC flight, titles zipped to prices in document order):

| handle | store card | Featured card | PDP buy box (`product-price`) |
|--------|------------|---------------|-------------------------------|
| aura-pebble | €89 | €89 | €89 (both color variants 89) |
| kindred-remote | €119 | €119 | €119 (both color variants 119) |
| gift-sleeve | €21 | n/a | €21 |
| storage-case | €35 | n/a | €35 |
| two-of-us-ring | €45 | n/a | €45 (S and M both 45) |

The amounts in the finding's "PDP" column are other products' card prices on the same PDP document (related rail + streamed `PreviewPrice` slots). They are not the buy-box price.

Two real defects in this repo can still make list/Featured disagree with the PDP, or drop prices entirely:

1. `getPricesForVariant` requires a truthy `calculated_price.calculated_price.price_list_type`. Live Medusa default prices send `price_list_type: null`. Official Medusa starter does not require it.
2. List/Featured cards render `cheapestPrice` (min `calculated_amount`). The PDP buy box renders the first purchasable variant. Those can differ once a product has mixed variant prices or mixed stock.

Happy Tail live spot-checks matched. `apps/storefront-pet` is out of scope even though it still contains a copy of defect (1).

## Requirements

- R1. List, Featured, and related-product cards use the same default selling price as the PDP buy box for that product (default = first purchasable variant with a calculated amount; else cheapest priced variant).
- R2. `getPricesForVariant` must format a default Medusa price when `price_list_type` is null, as long as `calculated_amount` and `currency_code` exist.
- R3. Card price nodes must bind to the product handle in the rendered markup (`data-product-handle` + existing `data-testid="price"`) so list/PDP scrapes cannot zip a neighbor's amount onto the wrong title.
- R4. Do not change Medusa catalog prices, product status, HOLD gallery frames, visual/CDN work, or `apps/storefront-pet`.
- R5. Do not rewrite `review_status` into product metadata.

## Acceptance Criteria

- [ ] AC1. For a product with mixed variant amounts, the card shows the first purchasable variant's formatted price, matching the PDP default selection.
- [ ] AC2. A variant with `price_list_type: null` still produces a formatted price.
- [ ] AC3. Card price markup includes `data-product-handle` equal to that product's handle.
- [ ] AC4. No edits under `apps/storefront-pet`, `apps/backend` catalog/seed, or HOLD image paths.
- [ ] AC5. `npm run lint --workspace=@dtc/storefront` passes.

## Out of scope

- Deploying Vercel.
- Changing backend prices or re-seeding.
- Pet storefront, even if it still has the `price_list_type` guard.
- Related-rail merchandising logic (which products appear), except that those cards use the same price helper.
