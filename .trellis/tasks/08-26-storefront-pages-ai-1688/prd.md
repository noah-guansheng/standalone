# Storefront pages, AI CS, 1688 listing

## Goal

Shoppers on Velora and Rowan can reach Contact, Terms of Use, and AI support without 404s. Operators can one-click list 1688-sourced products into Medusa through a documented Admin ingest API.

## Background

Two Next.js storefronts share one Medusa backend: Velora (`apps/storefront`, port 8000) and Rowan (`apps/storefront-pet`, port 8001). Catalog, cart, checkout, account, FAQ, shipping, returns, privacy, and about already exist. Several templates still link to routes that were never added.

1688 today is CSV-only (`sanitize-csv.ts` on `POST /admin/products/imports`). There is no JSON ingest and no 1688 OAuth in this repo.

## Confirmed facts

Broken or missing on both storefronts:

- `/customer-service` (account layout) 404
- `/contact` (order help) 404; footer Contact currently points at `/faq`
- Register `/content/privacy-policy` should be `/privacy-policy`
- Register `/content/terms-of-use` has no terms page
- Order complete `/account/orders/{id}` should be `/account/orders/details/{id}`
- Nav Search is a label that goes to `/store` (left as-is)
- No support inbox in `brand.ts`

`req.publishable_key_context.sales_channel_ids` already exists on Store API requests (`prepare-store-order-list.ts`).

## Key decisions

| # | Decision |
|---|---|
| D1 | One help hub at `/contact`. `/customer-service` redirects to it. |
| D2 | `/terms-of-use` is a separate static page. |
| D3 | Both Velora and Rowan get the same route set with brand-specific copy. |
| D4 | First-party AI widget (no Crisp/Tidio). `POST /store/support/chat` with OpenAI-compatible env. Missing key returns a canned FAQ-style reply. Channel prompt from the publishable key. |
| D5 | Contact form `POST /store/support/messages` emails `SUPPORT_INBOX_EMAIL` via the existing Resend/outbox provider. |
| D6 | 1688 document covers **our** Admin ingest API plus the 1688 APIs a 铺货 tool must call first. Implement `POST /admin/products/dropship-listings`. Do not call 1688 or auto-purchase. |
| D7 | Listed products are always `draft`, `fulfillment_mode: dropship`, handle `import-<offer_id>`. |

## Requirements

### R1 Pages and link repair (both storefronts)

- R1.1 `/contact` help hub: intro, hours, form, FAQ link, embedded chat entry.
- R1.2 `/customer-service` redirects to `/contact`.
- R1.3 `/terms-of-use` static prose page.
- R1.4 Register links: `/privacy-policy` and `/terms-of-use`.
- R1.5 Order complete "view details" uses `/account/orders/details/[id]`.
- R1.6 Footer Contact goes to `/contact`. Footer About includes Terms. Order help Returns goes to `/returns`.
- R1.7 Copy through `src/lib/i18n/messages/`. No em-dash. Velora wellness/restrained; Rowan family-safe.

### R2 AI customer service

- R2.1 Floating widget on all `[countryCode]` routes (including checkout), plus the contact page.
- R2.2 `POST /store/support/chat` with `{ messages: [{ role, content }] }`. Reply `{ reply }`.
- R2.3 Env: `OPENAI_API_KEY`, optional `OPENAI_BASE_URL`, `OPENAI_MODEL` (default `gpt-4o-mini`).
- R2.4 Adult prompt: privacy, discreet pack, body-safe, no explicit content. Pet prompt: feeding/packing, no adult copy.
- R2.5 Do not log customer email or raw chat text with PII. Log counts and channel only.

### R3 1688 listing

- R3.1 `POST /admin/products/dropship-listings` creates a draft product from a 1688-shaped JSON body.
- R3.2 Duplicate `offer_id` returns `INVALID_DATA` (no second product).
- R3.3 Written API document at `docs/1688-listing-api.md`.

## Out of scope

- 1688 OAuth, 跨境寻源通 live calls, auto-purchase after storefront checkout
- Product search page, reviews, blog, gift cards, cookie-only legal page
- Shared `packages/ui`
- Third-party chat vendors
- Real card payment / Asiabill

## Acceptance criteria

- [ ] AC1. Both storefronts: `/contact`, `/customer-service` (redirect), `/terms-of-use` resolve. Register privacy/terms and order-complete details use real routes.
- [ ] AC2. Footer Contact is `/contact`. Order help Returns is `/returns`.
- [ ] AC3. Shoppers can open the AI widget, send a message, and receive a reply (live model or canned fallback).
- [ ] AC4. Contact form accepts name, email, message and returns success without exposing inbox internals.
- [ ] AC5. `docs/1688-listing-api.md` documents auth, payload, draft/publish, sales-channel targeting, and 1688 upstream APIs.
- [ ] AC6. Admin ingest creates a draft dropship product; duplicate offer_id is rejected. Unit tests cover mapper + chat fallback + support email template.
- [ ] AC7. `npm run lint` for touched workspaces. Backend unit tests for new libs/templates pass.

## Risks

- Adult LLM answers can drift explicit: system prompt + refuse-list in the chat lib.
- Missing `OPENAI_API_KEY` must not 500 the widget.
- 1688 images on `*.alicdn.com` already allowed on Velora `next.config.js`; Rowan may need the same host if pet listings use those thumbs.
