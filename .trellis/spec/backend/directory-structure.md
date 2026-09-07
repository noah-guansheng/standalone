# Directory Structure

How `@dtc/backend` source is laid out. Follow Medusa v2 conventions already used in this app.

## Overview

Business logic for this store lives in a small set of custom folders. Core commerce (cart, order, product, region) is Medusa. Custom code is payment adapters, email, seed scripts, and webhook routes.

Do not add a second app or a `packages/` library for these concerns. Keep providers next to the existing mock/Resend implementations.

## Directory Layout

```
apps/backend/
├── medusa-config.ts          # Redis modules, payment + notification providers
├── Dockerfile                # Production image; build from monorepo root
├── .env.template             # Local CORS, REDIS_URL=localhost:6380
├── .env.production.template  # EC2 keys; REPLACE_ME_* CORS (fail-closed)
├── jest.config.js            # TEST_TYPE selects unit vs integration
├── src/
│   ├── api/
│   │   ├── middlewares.ts               # CSV sanitize; GET /store/orders claim + channel scope
│   │   ├── hooks/payment/
│   │   │   ├── [provider]/route.ts      # POST /hooks/payment/:provider
│   │   │   └── mock/simulate/route.ts   # Mock-only webhook helper
│   │   ├── hooks/dropship-listings/     # POST ingest token listing (1688 tools)
│   │   ├── store/journal-stories/       # GET list + :handle (pk_ channel scope)
│   │   ├── store/custom/route.ts        # Starter stub GET 200
│   │   ├── admin/journal-stories/       # Admin CRUD + publish/unpublish
│   │   ├── admin/store-settings/        # GET/PUT operator config overlay
│   │   └── admin/custom/route.ts        # Starter stub GET 200
│   ├── lib/
│   │   ├── product-import/              # Admin CSV sanitizer (1688 / wholesale dumps)
│   │   ├── product-listing/             # 1688 JSON one-click listing mapper
│   │   ├── store-settings/              # Runtime overlay for Admin-saved operator config
│   │   ├── support-chat/                # Store AI chat (OpenAI-compatible + fallback)
│   │   ├── support-messages/            # Contact form payload parse
│   │   ├── journal/                     # Embed allowlist, publish gates, story-ops
│   │   └── pet-order-claim/             # Rowan guest-order attach (not adult)
│   ├── modules/
│   │   ├── payment/providers/
│   │   │   ├── _adapter/                # ChannelAdapter + status-map
│   │   │   ├── mock/                    # identifier "mock" -> pp_mock
│   │   │   └── nowpayments/             # identifier "nowpayments" -> pp_nowpayments_adult|_pet
│   │   ├── notification/
│   │   │   ├── providers/resend/        # identifier "resend"
│   │   │   ├── templates/               # HTML/text renderers
│   │   │   └── order-email.ts           # Query fields -> template payload
│   │   ├── story/                       # Journal story data module
│   │   ├── store-settings/              # Operator config; Admin /app/store-settings
│   │   └── auth/verification/otp/       # 6-digit email OTP (id "otp")
│   ├── subscribers/
│   │   ├── order-placed.ts
│   │   ├── order-placed-claim-pet-orders.ts
│   │   ├── customer-created-claim-pet-orders.ts
│   │   ├── order-fulfillment-created.ts
│   │   └── auth-verification-requested.ts  # email OTP outbox / Resend
│   ├── scripts/
│   │   ├── catalog-data.ts
│   │   ├── product-catalog-seed.ts      # npm run seed:products (Velora / default channel)
│   │   ├── pet-catalog-data.ts
│   │   ├── pet-catalog-seed.ts          # npm run seed:products-pet (Pet Storefront channel)
│   │   └── check-s3.ts                  # npm run check:s3 (IAM Put + CloudFront GET)
│   ├── migration-scripts/
│   │   ├── initial-data-seed.ts         # Regions, sales channel, demo clothing
│   │   ├── attach-payment-providers.ts  # Links pp_mock to regions
│   │   └── attach-nowpayments-providers.ts  # Links pp_nowpayments_* when registered
│   ├── loaders/
│   │   └── store-settings.ts            # Hydrate Admin overlay on boot
│   ├── admin/                           # Admin widget/i18n hooks; product-batch UI route
│   │   ├── lib/admin-fetch.ts           # Session fetch helper for Admin UI routes
│   │   ├── lib/product-batch.ts         # Collect listing ids; POST /admin/products/batch
│   │   ├── routes/product-batch/page.tsx  # Bulk publish / unpublish / delete
│   │   ├── routes/store-settings/page.tsx # Operator URLs, NOWPayments, Resend, ...
│   │   ├── routes/journal-stories/        # Admin Journal list + edit
│   │   └── widgets/
│   │       ├── product-list-publish-drafts.tsx  # Products list: publish 1688 drafts
│   │       └── product-1688-draft-seo.tsx       # Product details: SEO note on 1688 drafts
│   ├── jobs/                            # Empty starter
│   ├── links/                           # story-product, story-sales-channel
│   └── workflows/                       # send-support-request (contact form email)
└── integration-tests/
```

Workspace ignore: root `package.json` excludes `apps/backend/.medusa/**` from npm workspaces. Do not treat `.medusa/server` as a second package.

## Module Organization

| Kind | Where | How to extend |
|------|--------|----------------|
| Payment channel | `src/modules/payment/providers/<id>/` | Copy `mock/`. Adapter in `adapter.ts`, Medusa glue in `index.ts`. Register in `medusa-config.ts`. NOWPayments uses extra `id` for adult vs pet. |
| Shared payment types | `src/modules/payment/providers/_adapter/` | `types.ts` + `status-map.ts`. Adapters must not import `@medusajs/*`. |
| Email provider | `src/modules/notification/providers/resend/` | One identifier: `resend`. Do not add a second email provider for MVP. |
| Email templates | `src/modules/notification/templates/` | Add a name to `EMAIL_TEMPLATES` and a renderer. |
| Auth verification | `src/modules/auth/verification/otp/` | Custom `otp` provider next to Medusa's default `token` provider. Register under `auth.verification.providers` in `medusa-config.ts`. Identifier `otp`. |
| Journal stories | `src/modules/story/` | First custom data module. Links in `src/links/story-*.ts`. Gates in `src/lib/journal/`. See [Journal Stories](./journal-stories.md). |
| Operator settings | `src/modules/store-settings/` | Admin `/app/store-settings`. Runtime overlay `src/lib/store-settings/runtime.ts`. Env is fallback. JWT/CORS stay in server env. |
| Event handlers | `src/subscribers/` | Export default handler + `config.event`. Always wrap body in try/catch. |
| Data seed (once per filename) | `src/migration-scripts/` | Runs via `medusa db:migrate` / `npm run seed`. Tracked by **basename**; changing an existing script does not re-run it. |
| Repeatable catalog seed | `src/scripts/product-catalog-seed.ts` | `npm run seed:products` (`medusa exec`). Idempotent. Adult / default sales channel. |
| Pet catalog seed | `src/scripts/pet-catalog-seed.ts` | `npm run seed:products-pet`. Pet Storefront sales channel + publishable key. |
| HTTP | `src/api/<store\|admin\|hooks>/.../route.ts`, `src/api/middlewares.ts` | File-based routes. Project routes override core on the same path. Admin product import CSV is sanitized on `POST /admin/products/imports`. `POST /hooks/dropship-listings` creates draft 1688 listings with `DROPSHIP_INGEST_TOKEN` (no Admin login). `POST /admin/products/dropship-listings` is the same create path with Admin JWT. `POST /store/support/chat` and `POST /store/support/messages` are storefront help. `GET /store/orders` runs `prepareStoreOrderList` (pet guest claim + publishable-key channel filter). `GET /store/journal-stories` and `/store/journal-stories/:handle` are publishable-key scoped journal reads. Admin Journal UI is `/app/journal-stories`. |

Reference: `src/modules/payment/providers/_adapter/README.md`.

## Naming Conventions

- Payment provider `static identifier` is **without** `pp_`. Medusa registers `pp_<identifier>` (`mock` -> `pp_mock`). Extra `id` becomes `pp_nowpayments_adult`.
- Webhook URL uses the identifier without prefix: `POST /hooks/payment/mock`, `POST /hooks/payment/nowpayments_adult`.
- Log prefixes: `[payment:<channel>]`, `[email]`, `[notification:resend]`, `[product-import]`, `[pet-order-claim]`, `[journal]`.
- Seed script filenames are kebab-case; `attach-payment-providers.ts` is the mock region-link script; `attach-nowpayments-providers.ts` attaches crypto channels.

## Examples

- Well-structured payment split: `mock/adapter.ts` (gateway) vs `mock/index.ts` (`AbstractPaymentProvider`).
- Subscriber that must not fail checkout: `src/subscribers/order-placed.ts`.
- Pet guest order claim: `src/lib/pet-order-claim/` plus `customer-created-claim-pet-orders.ts` / `order-placed-claim-pet-orders.ts`.
- Catalog metadata: `toWorkflowProduct` in `src/scripts/product-catalog-seed.ts`.
