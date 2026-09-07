# Implementation plan

Execute in this order. Do not skip validation on a step.

## 1. Backend support libs and routes

- [ ] `src/lib/support-chat/complete-chat.ts` + prompts + unit tests (fallback, validation, no key)
- [ ] `src/lib/support-messages/parse-support-message.ts` + unit tests
- [ ] Email template `support-request` + `EMAIL_TEMPLATES` + template unit test
- [ ] `POST /store/support/chat` and `POST /store/support/messages`
- [ ] Env keys in both backend env templates
- [ ] Log prefixes `[support-chat]` / `[support-message]`; no email in logs

## 2. Backend 1688 ingest

- [ ] `src/lib/product-listing/map-dropship-listing.ts` + duplicate-handle helper + unit tests
- [ ] `POST /admin/products/dropship-listings`
- [ ] `docs/1688-listing-api.md` (auth, payload, draft rule, 1688 upstream APIs, CSV alternative)

## 3. Velora storefront pages and widget

- [ ] i18n: `pages.contact`, `pages.termsOfUse`, `layout.supportChat`, footer terms
- [ ] `/contact`, `/customer-service` redirect, `/terms-of-use`
- [ ] Fix register, footer, order help, order-complete hrefs
- [ ] Widget in `[countryCode]/layout.tsx`
- [ ] `lib/data/support.ts` SDK POSTs (`cache: "no-store"`)
- [ ] sitemap: `contact`, `terms-of-use`
- [ ] ProseLayout "contact support" links to `/contact`

## 4. Rowan storefront (same routes, pet copy)

- [ ] Mirror step 3 in `apps/storefront-pet`
- [ ] `next.config.js` allow `*.alicdn.com` if missing (1688 thumbs)

## 5. Verify

- [ ] Backend: `$env:TEST_TYPE='unit'; $env:NODE_OPTIONS='--experimental-vm-modules'; npx jest --silent --runInBand --forceExit` from `apps/backend`
- [ ] `npm run lint --workspace=@dtc/backend`
- [ ] `npm run lint --workspace=@dtc/storefront`
- [ ] `npm run lint --workspace=@dtc/storefront-pet`
- [ ] Browser if servers are up: `/contact`, `/terms-of-use`, `/customer-service` redirect, widget open/send, register terms link. If servers are down, say so.

## Rollback

New files only plus href/i18n edits. Revert the task directory plus the listed apps files. No migration scripts.
