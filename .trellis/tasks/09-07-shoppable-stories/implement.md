# Implement: shoppable journal stories

## Order

1. **Validation helpers** in `apps/backend/src/lib/journal/`: embed allowlist, adult/pet channel rule, publish gate. Unit tests first (`*.unit.spec.ts`).
2. **Story module** `apps/backend/src/modules/story/` (model, service, `index.ts`). Register in `medusa-config.ts`.
3. **Links** `apps/backend/src/links/story-product.ts` and `story-sales-channel.ts`. Run migrate.
4. **Admin + Store HTTP** under `src/api/admin/journal-stories` and `src/api/store/journal-stories`. Scope store list/retrieve with `publishable_key_context.sales_channel_ids` (same as orders/support).
5. **File provider**: local default; S3 when env is present. Document in `.env.template` and `.env.production.template`. Reject production local-disk video if S3 unset (fail closed on publish, not on boot).
6. **Admin UI** `src/admin/routes/journal-stories` using `adminFetch` + `@medusajs/ui`.
7. **JSON-LD helpers** in both storefronts' `src/lib/seo/json-ld.ts`.
8. **Storefront Xandria**: `lib/data/journal.ts`, journal pages, templates, nav/footer/mobile, PDP rail, sitemap, i18n.
9. **Storefront pet**: same files. No age-gate copy. Embed player allowed.
10. **Directory-structure / spec notes** only if a new convention sticks (custom data module path). Defer to Phase 3.3.

Do not start storefront work until Store GET returns channel-scoped published stories.

## Validation

From repo root / workspaces:

```
npm run lint --workspace=@dtc/backend
npm run lint --workspace=@dtc/storefront
npm run lint --workspace=@dtc/storefront-pet
```

Backend unit tests (PowerShell):

```
cd apps/backend
$env:TEST_TYPE="unit"
npx jest src/lib/journal --config jest.config.js
```

Typecheck / build after storefront pages exist:

```
npm run build --workspace=@dtc/storefront
npm run build --workspace=@dtc/storefront-pet
```

Browser (after local backend + both Next apps):

- Admin: create adult article + adult video (file), pet article + pet YouTube embed. Confirm adult embed is rejected.
- Xandria `/dk/journal` and a handle: no iframe, products clickable, view-source has Article JSON-LD.
- Happy Tail `/dk/journal/[handle]`: YouTube iframe allowed.
- Each PDP that is linked shows the story card.
- `/sitemap.xml` on Xandria includes `/dk/journal` and the published handle.
- Confirm pet stories never appear on Xandria and the reverse.

## Risky files

- `apps/backend/medusa-config.ts` — first data-module registration; do not disturb Redis/payment/notification blocks.
- `apps/backend/src/api/middlewares.ts` — only add matchers if auth/body parse is required; store routes should use default publishable-key auth.
- Both `sitemap.ts` and both nav/footer/i18n files — easy to update one storefront and forget the other.
- `next.config.js` image hosts — do not hardcode undeployed S3 hostnames.

## Rollback

- Unpublish all stories in Admin.
- Revert storefront routes and nav links if a release must hide the channel.
- Leave the module tables in place; dropping them is not a hotfix.

## Ready for `task.py start`

- [x] `prd.md` converged, no blocking questions
- [x] `design.md` and `implement.md` written
- [x] `implement.jsonl` / `check.jsonl` curated
- [ ] User approved this planning summary (required before start)
