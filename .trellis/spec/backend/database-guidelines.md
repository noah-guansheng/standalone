# Database Guidelines

Postgres is the system of record. Custom code talks to it through Medusa Query and core workflows, not ad-hoc SQL.

## Overview

- Engine: PostgreSQL 16 locally (`docker-compose.yml`, user `medusa` / db `medusa`, port 5432).
- URL: `DATABASE_URL`. Production TLS: `medusa-config.ts` sets `rejectUnauthorized: false` when `NODE_ENV=production` unless `DATABASE_SSL=false` or `disable` (local prod compose uses `?ssl_mode=disable` and `DATABASE_SSL=false`).
- ORM: Medusa / MikroORM internals. This repo does **not** add custom entity files for payment or notification. Those are providers.
- Access pattern: `query.graph({ entity, fields, filters })` and `@medusajs/medusa/core-flows` workflows (`createProductsWorkflow`, `updateRegionsWorkflow`, ...).

## Query Patterns

Prefer explicit field lists. Email mapping defines `ORDER_EMAIL_FIELDS` and `FULFILLMENT_EMAIL_FIELDS` in `src/modules/notification/order-email.ts`. Webhook simulate loads `payment_session` with `id`, `provider_id`, `data`.

Batch workflow inputs (catalog seed uses `BATCH_SIZE = 8` for product create).

Do not query `order.subtotal` to mean "items only"; Medusa's subtotal includes shipping. See [Notifications](./notifications.md).

Inventory: demo clothing cannot be hard-deleted when reservations exist. Hide instead ([Catalog Seed](./catalog-seed.md)).

## Migrations

| Command | What it does |
|---------|----------------|
| `npm run predeploy` / `medusa db:migrate` | Schema migrate **and** pending `src/migration-scripts/*` |
| `npm run seed` | `medusa db:migrate:scripts` only |
| `npm run seed:products` | `medusa exec ./src/scripts/product-catalog-seed.ts` (not a migration script) |
| `npm run seed:products-pet` | `medusa exec ./src/scripts/pet-catalog-seed.ts` (Pet Storefront channel + key) |

Migration scripts are tracked by **filename**. Editing `attach-payment-providers.ts` in place will not re-run it. To attach a new `pp_*` provider, add a **new** script (or use Admin region settings).

`initial-data-seed.ts` seeds store, Europe region (countries include `dk`), publishable key, shipping, and Medusa demo clothing. On an already-seeded database it logs that countries are assigned and continues. Production first boot relies on this running inside `predeploy`; it does **not** run `seed:products` automatically.

There is no `MEDUSA_ADMIN_EMAIL` bootstrap. Create an operator with `npx medusa user -e ... -p ...` from `apps/backend`.

## Naming Conventions

- Entities: Medusa names (`order`, `payment_session`, `product`, `product_category`, `fulfillment`).
- Product metadata keys: `fulfillment_mode` (`own_stock` \| `dropship`), optional `dropship_supplier`.
- Region payment provider ids include the `pp_` prefix (`pp_mock`, `pp_system_default`).

## Common Mistakes

- Running `seed:products` before `initial-data-seed` has created a sales channel / stock location: the script throws `MedusaError` `NOT_FOUND`.
- Merging `docker-compose.yml` with `docker-compose.prod.yml` or using `--remove-orphans` on the data compose file: volumes look empty.
- Adding columns via raw SQL instead of Medusa module links / metadata.
- Assuming Cloud-style auto Redis: without explicit modules in `medusa-config.ts`, workflows and events will not use Redis. See [Deploy](./deploy.md).
