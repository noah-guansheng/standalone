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
├── .env.production.template  # Railway keys; REPLACE_ME_* CORS (fail-closed)
├── jest.config.js            # TEST_TYPE selects unit vs integration
├── src/
│   ├── api/
│   │   ├── hooks/payment/
│   │   │   ├── [provider]/route.ts      # POST /hooks/payment/:provider
│   │   │   └── mock/simulate/route.ts   # Mock-only webhook helper
│   │   ├── store/custom/route.ts        # Starter stub GET 200
│   │   └── admin/custom/route.ts        # Starter stub GET 200
│   ├── modules/
│   │   ├── payment/providers/
│   │   │   ├── _adapter/                # ChannelAdapter + status-map
│   │   │   └── mock/                    # identifier "mock" -> pp_mock
│   │   ├── notification/
│   │   │   ├── providers/resend/        # identifier "resend"
│   │   │   ├── templates/               # HTML/text renderers
│   │   │   └── order-email.ts           # Query fields -> template payload
│   │   └── auth/verification/otp/       # 6-digit email OTP (id "otp")
│   ├── subscribers/
│   │   ├── order-placed.ts
│   │   ├── order-fulfillment-created.ts
│   │   └── auth-verification-requested.ts  # email OTP outbox / Resend
│   ├── scripts/
│   │   ├── catalog-data.ts
│   │   ├── product-catalog-seed.ts      # npm run seed:products (Velora / default channel)
│   │   ├── pet-catalog-data.ts
│   │   └── pet-catalog-seed.ts          # npm run seed:products-pet (Pet Storefront channel)
│   ├── migration-scripts/
│   │   ├── initial-data-seed.ts         # Regions, sales channel, demo clothing
│   │   └── attach-payment-providers.ts  # Links pp_mock to regions
│   ├── admin/                           # Admin widget/i18n hooks (mostly unused)
│   ├── jobs/                            # Empty starter
│   ├── links/                           # Empty starter
│   └── workflows/                       # Empty starter (use core-flows)
└── integration-tests/
```

Workspace ignore: root `package.json` excludes `apps/backend/.medusa/**` from npm workspaces. Do not treat `.medusa/server` as a second package.

## Module Organization

| Kind | Where | How to extend |
|------|--------|----------------|
| Payment channel | `src/modules/payment/providers/<id>/` | Copy `mock/`. Adapter in `adapter.ts`, Medusa glue in `index.ts`. Register in `medusa-config.ts`. |
| Shared payment types | `src/modules/payment/providers/_adapter/` | `types.ts` + `status-map.ts`. Adapters must not import `@medusajs/*`. |
| Email provider | `src/modules/notification/providers/resend/` | One identifier: `resend`. Do not add a second email provider for MVP. |
| Email templates | `src/modules/notification/templates/` | Add a name to `EMAIL_TEMPLATES` and a renderer. |
| Auth verification | `src/modules/auth/verification/otp/` | Custom `otp` provider next to Medusa's default `token` provider. Register under `auth.verification.providers` in `medusa-config.ts`. Identifier `otp`. |
| Event handlers | `src/subscribers/` | Export default handler + `config.event`. Always wrap body in try/catch. |
| Data seed (once per filename) | `src/migration-scripts/` | Runs via `medusa db:migrate` / `npm run seed`. Tracked by **basename**; changing an existing script does not re-run it. |
| Repeatable catalog seed | `src/scripts/product-catalog-seed.ts` | `npm run seed:products` (`medusa exec`). Idempotent. Adult / default sales channel. |
| Pet catalog seed | `src/scripts/pet-catalog-seed.ts` | `npm run seed:products-pet`. Pet Storefront sales channel + publishable key. |
| HTTP | `src/api/<store\|admin\|hooks>/.../route.ts` | File-based routes. Project routes override core on the same path. |

Reference: `src/modules/payment/providers/_adapter/README.md`.

## Naming Conventions

- Payment provider `static identifier` is **without** `pp_`. Medusa registers `pp_<identifier>` (`mock` -> `pp_mock`).
- Webhook URL uses the identifier without prefix: `POST /hooks/payment/mock`.
- Log prefixes: `[payment:<channel>]`, `[email]`, `[notification:resend]`.
- Seed script filenames are kebab-case; `attach-payment-providers.ts` is the region-link script.

## Examples

- Well-structured payment split: `mock/adapter.ts` (gateway) vs `mock/index.ts` (`AbstractPaymentProvider`).
- Subscriber that must not fail checkout: `src/subscribers/order-placed.ts`.
- Catalog metadata: `toWorkflowProduct` in `src/scripts/product-catalog-seed.ts`.
