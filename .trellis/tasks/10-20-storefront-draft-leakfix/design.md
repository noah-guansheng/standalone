# Design: Xandria public catalog sanitization

## Boundary

The leak is in Xandria RSC serialization, not in PDP routing. `listCategories()` is called from nav, footer, home, sitemap, and category pages. Current fields include `*products`. Store `/store/product-categories` is not sales-channel scoped and returns every linked product, including drafts, with `status` and ops metadata. Those objects are then embedded in `self.__next_f.push`.

Category and collection templates do **not** render nested `products` for the grid. They call `PaginatedProducts` -> `listProducts` / `GET /store/products`, which does not return drafts by handle. Nested `products` is only used as an optional skeleton count.

## Contract

1. **Do not expand nested products** on category/collection GETs. Default category fetch without `*products` has no `products` key.
2. **Whitelist after fetch.** `lib/util/public-catalog.ts` is the single mapper:
   - `toPublicProduct`: drop `status`; keep only `seo_title` / `seo_description` in `metadata`; recurse into `categories` / `collection`.
   - `toPublicCategory` / `toPublicCollection`: drop `products` and `metadata` (channel filter runs first).
   - `withPublicLineItemProducts`: sanitize `items[].product` on cart/order.
3. Product list fields stay `STORE_PRODUCT_FIELDS` (includes `+metadata` for SEO). Sanitization happens in the mapper, not by deleting `+metadata` from the query.

## Data flow

```
Store API category/collection (+ optional *products, drafts)
  -> channel filter (metadata.channel !== "pet")
  -> toPublicCategory / toPublicCollection (no products, no metadata)
  -> RSC

Store API /store/products (published only) / cart items / order items
  -> toPublicProduct / withPublicLineItemProducts
  -> RSC
```

## Compatibility

- Keep current `main` `products.ts` (no Oct 6 retry loop).
- Keep Journal GFM, pricing helpers, promo CDN.
- Pet storefront and backend sanitizer stay unchanged. Direct Store API clients can still request `*products` until a backend deploy is approved.

## Rollback

Revert the storefront PR. Leak returns because later `main` deploys already demonstrated that omitting this overlay reintroduces nested drafts.
