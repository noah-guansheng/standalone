# Implement

1. Patch `apps/storefront/src/lib/util/get-product-price.ts`.
2. Same patch in `apps/storefront-pet/src/lib/util/get-product-price.ts`.
3. Document the pitfall in `.trellis/spec/frontend/quality-guidelines.md`.
4. Node assertion against a default-region payload (`price_list_type: null`).
5. Lint both storefront workspaces.

Rollback: revert the two helpers.
