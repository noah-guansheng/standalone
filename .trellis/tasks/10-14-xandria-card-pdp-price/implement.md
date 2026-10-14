# Implement: Xandria default catalog price

1. Rewrite `get-product-price.ts`: drop the `price_list_type` presence guard; add `getDefaultPricedVariant` + `defaultPrice`.
2. Point product-preview cards at `defaultPrice`; make `PreviewPrice` sync and pass `product.handle`.
3. Point PDP `ProductPrice` empty-selection path at `defaultPrice`.
4. Point wishlist card amount at `defaultPrice` (same helper, still Xandria-only file).
5. Add a small Node test script next to the helper if it can run without a new Jest suite; otherwise rely on lint + type-check.
6. Lint `@dtc/storefront`. Do not deploy.

Rollback: revert the four storefront files. No data migration.
