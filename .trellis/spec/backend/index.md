# Backend Development Guidelines

Coding contracts for `@dtc/backend` (Medusa 2.19) in this npm + turbo monorepo.

Package: `apps/backend`. Package name: `@dtc/backend`. Runtime: Node 20 LTS (`^20.19.0 || >=22.12.0`). Package manager is **npm** (root `packageManager`: `npm@11.11.0`). Do not introduce pnpm or yarn.

Admin UI is served by this app at `/app`. It is not a Vercel route.

**Language**: All spec files in this directory are written in **English**.

---

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | Medusa `src/` layout, custom modules, scripts | Filled |
| [Database Guidelines](./database-guidelines.md) | Postgres, Query.graph, migrate vs seed scripts | Filled |
| [Error Handling](./error-handling.md) | `MedusaError` vs `ChannelError`, subscriber try/catch | Filled |
| [Quality Guidelines](./quality-guidelines.md) | npm, tests, PowerShell env, forbidden patterns | Filled |
| [Logging Guidelines](./logging-guidelines.md) | Logger prefixes, no customer email in logs | Filled |
| [Payment Providers](./payment-providers.md) | Channel adapter contract, `pp_mock`, webhooks | Filled |
| [Notifications](./notifications.md) | Resend provider, outbox, order/fulfillment subscribers | Filled |
| [Catalog Seed](./catalog-seed.md) | `seed:products`, `seed:products-pet`, sales-channel isolation | Filled |
| [Pet Guest Orders](./pet-guest-orders.md) | Rowan auto-claim of pet guest orders; Velora transfer stays | Filled |
| [Deploy](./deploy.md) | Docker, EC2 + Vercel, Redis, CORS, Admin Store settings | Filled |
| [Journal Stories](./journal-stories.md) | Story module, Admin/Store journal APIs, adult vs pet video | Filled |

---

## Pre-Development Checklist

Read the files that match the change:

- [ ] Any backend file: [Directory Structure](./directory-structure.md) and [Quality Guidelines](./quality-guidelines.md)
- [ ] Errors, HTTP routes, adapters, subscribers: [Error Handling](./error-handling.md) and [Logging Guidelines](./logging-guidelines.md)
- [ ] Query, workflows, `migration-scripts`, seed: [Database Guidelines](./database-guidelines.md)
- [ ] Payment channels, webhooks, checkout provider ids: [Payment Providers](./payment-providers.md)
- [ ] Email, Resend, outbox, `order.placed` / fulfillment: [Notifications](./notifications.md)
- [ ] Catalog SKUs, categories, `fulfillment_mode`, pet vs adult channel, Admin product CSV import: [Catalog Seed](./catalog-seed.md)
- [ ] Rowan guest order vs registered account, `GET /store/orders` channel filter: [Pet Guest Orders](./pet-guest-orders.md)
- [ ] Docker, EC2, Vercel env keys, Redis, CORS, `S3_FILE_*`: [Deploy](./deploy.md)
- [ ] Journal stories, `/journal`, adult upload vs pet embed: [Journal Stories](./journal-stories.md)
- [ ] Shared thinking: [../guides/index.md](../guides/index.md)

---

## Stack Facts

- Config: `apps/backend/medusa-config.ts`
- Custom payment + notification **providers** live under `apps/backend/src/modules/`. Custom **data** modules: `story` (journal) and `storeSettings` (Admin Store settings overlay).
- Redis modules (cache, event-bus, workflow-engine, locking) must be registered explicitly in `medusa-config.ts`. Non-Cloud Medusa does not auto-attach them when `REDIS_URL` is set.
- Local Redis host port is **6380** (6379 is occupied). See `docker-compose.yml`.
- Production image: `docker build -f apps/backend/Dockerfile .` with **repository root** as context.
