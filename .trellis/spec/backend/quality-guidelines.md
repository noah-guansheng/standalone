# Quality Guidelines

Standards that keep `@dtc/backend` aligned with this monorepo.

## Overview

Lint: `npm run lint` in the workspace (`medusa lint` / `turbo lint`). Tests: Jest + SWC (`apps/backend/jest.config.js`). Ignore `dist/` and `.medusa/` in tests.

Package manager is **npm**. Root scripts use turbo (`turbo dev`, `turbo build`). Do not add pnpm-lock or `pnpm` instructions.

## Forbidden Patterns

- Bare `throw new Error(...)` in providers, subscribers, or seed scripts. Use `MedusaError` (adapters: `ChannelError`).
- Importing `@medusajs/*` from a payment **adapter**. Glue only (`providers/<channel>/index.ts`).
- `npm install` inside `.medusa/server` (no lockfile; install can hang). The Docker image copies pruned workspace `node_modules`.
- Hard-deleting Medusa demo clothing products (`t-shirt`, `sweatshirt`, ...). Unpublish + hide categories instead.
- Using `order.subtotal` as the email items subtotal.
- Logging customer email.
- Unix-only env assignment when documenting commands for this Windows repo without a PowerShell equivalent.
- Committing `JWT_SECRET`, `COOKIE_SECRET`, `.env` (templates only).
- Defaulting production CORS to localhost. Production template uses `REPLACE_ME_*` and must fail closed until replaced.
- Suggesting Admin on Vercel. Admin is `https://<backend>/app`.
- Letting Admin Vite resolve the storefront's hoisted React 19. Admin must stay on `apps/backend/node_modules/react` (18.3.1) via `admin.vite` aliases in `medusa-config.ts`. Mixed 18/19 copies white-screen `/app` with "Objects are not valid as a React child". After changing aliases, delete `apps/backend/node_modules/.vite`.
- Registering Redis-backed modules only "because Cloud will do it". This app is not Medusa Cloud; list them in `medusa-config.ts`.

## Required Patterns

- Payment: `ChannelAdapter` + glue class with `static identifier`. Register under `payment.providers` in `medusa-config.ts`.
- Email: notification channel `email` -> provider id `resend`. Keep `notification-local` on channel `feed`.
- Subscribers: try/catch; `idempotency_key` on `createNotifications`.
- Explicit Redis modules: `cache-redis`, `event-bus-redis`, `workflow-engine-redis`, `locking` + `locking-redis`.
- Production container: `USER node`, entrypoint `predeploy && start`, health `/health`.

## Testing Requirements

Jest `TEST_TYPE` (see `jest.config.js`):

| `TEST_TYPE` | Match |
|-------------|--------|
| `unit` | `src/**/__tests__/**/*.unit.spec.[jt]s` |
| `integration:modules` | `src/modules/*/__tests__/**/*.[jt]s` |
| `integration:http` | `integration-tests/http/*.spec.[jt]s` |

Existing unit tests:

- `src/modules/notification/__tests__/order-email.unit.spec.ts` (line-item subtotal, zero tax)
- `src/modules/notification/__tests__/templates.unit.spec.ts` (includes `email-verification` OTP render)
- `src/modules/notification/__tests__/resend-provider.unit.spec.ts`
- `src/modules/auth/verification/otp/__tests__/otp-code.unit.spec.ts`
- `src/modules/auth/verification/otp/__tests__/otp-provider.unit.spec.ts`
- `src/lib/product-import/__tests__/sanitize-csv.unit.spec.ts`
- `src/lib/product-listing/__tests__/map-dropship-listing.unit.spec.ts`
- `src/lib/product-listing/__tests__/find-existing-listing.unit.spec.ts`
- `src/lib/product-listing/__tests__/ingest-token.unit.spec.ts`
- `src/lib/product-listing/__tests__/is-1688-listing.unit.spec.ts`
- `src/lib/support-chat/__tests__/complete-chat.unit.spec.ts`
- `src/lib/support-messages/__tests__/parse-support-message.unit.spec.ts`
- `src/lib/pet-order-claim/__tests__/select-claimable-orders.unit.spec.ts`
- `src/modules/payment/providers/nowpayments/__tests__/adapter.unit.spec.ts`
- `src/modules/payment/providers/nowpayments/__tests__/verify-ipn.unit.spec.ts`
- `src/modules/store-settings/__tests__/crypto.unit.spec.ts`
- `src/modules/store-settings/__tests__/catalog.unit.spec.ts`
- `src/lib/store-settings/__tests__/runtime.unit.spec.ts`
- `src/lib/journal/__tests__/publish-story.unit.spec.ts` (adult upload-only, pet embed, body/products)
- `src/lib/journal/__tests__/embed.unit.spec.ts`
- `src/lib/journal/__tests__/channel.unit.spec.ts`
- `src/lib/journal/__tests__/slug.unit.spec.ts`

**PowerShell**: do not run `TEST_TYPE=unit npm run test:unit`. `VAR=value cmd` is Unix. From `apps/backend`:

```powershell
$env:TEST_TYPE='unit'
$env:NODE_OPTIONS='--experimental-vm-modules'
npx jest --silent --runInBand --forceExit
```

Git Bash can use the npm script as written. `package.json` `test:unit` still uses Unix env syntax; on Windows prefer the `$env:` form above.

Assertion points that must stay green when touching email amounts: `payload.subtotal` equals sum of item totals (129 in the sample, not 139); `tax_total` of `0` stays `0`.

## Code Review Checklist

- [ ] Errors are `MedusaError` / `ChannelError`
- [ ] Subscribers cannot fail the order
- [ ] No customer email in logs
- [ ] New payment channel: adapter + glue + `medusa-config` + region attach script + webhook uses existing `[provider]` route
- [ ] New env keys documented in `.env.template` and `.env.production.template`
- [ ] Docker changes preserve root context, no second `npm install` in `.medusa/server`, `USER node`
