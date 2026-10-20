# Cross-Layer Thinking Guide

Most defects here sit on the Store API, payment, email, cache, or env boundary.

## Map the flow

Typical checkout:

```
(Velora only: age gate cookie) -> Storefront RSC (force-cache) -> Medusa Store API
  (pk_ selects sales channel)
-> pp_mock initiate/authorize -> order.placed subscriber -> resend/outbox
-> confirmation page
```

Typical deploy:

```
Root Docker build -> EC2 Compose (Postgres + Redis volumes, :9000 behind ALB, /app Admin)
-> Vercel NEXT_PUBLIC_MEDUSA_BACKEND_URL + publishable key
-> STORE_CORS on EC2 .env (restart)
-> Operator keys in Admin Store settings
-> Private S3 + CloudFront for uploads
```

Contracts: [Payment Providers](../backend/payment-providers.md), [Notifications](../backend/notifications.md), [Deploy](../backend/deploy.md), [State Management](../frontend/state-management.md).

## Checklist before implementation

- [ ] Provider id is `pp_*` on the Store API and region, identifier without prefix in glue
- [ ] Storefront env is `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, not PRD `MEDUSA_BACKEND_URL`
- [ ] Email subtotal is line items, not `order.subtotal`; `0` is valid
- [ ] Subscriber failure cannot fail checkout
- [ ] Production CORS is not localhost / `REPLACE_ME_*` left in a live service
- [ ] Redis modules listed in `medusa-config.ts`; local port 6380; EC2 Compose hostname `redis` (no Railway `family=0`)
- [ ] Catalog change: hide demo clothing, do not hard-delete; catalog storefront GETs are `no-store` (Admin publish shows on the next page load)
- [ ] Checkout does not throw when Stripe keys are absent (`pp_mock` path)
- [ ] Admin stays on backend `/app`
- [ ] Two storefronts: different `pk_`, pet SKUs only on Pet Storefront channel, category `metadata.channel` filter (Store categories are not channel-scoped)
- [ ] Xandria must not expand category/collection `*products` into RSC; Store still returns drafts on that expand until a backend sanitizer is approved. Sanitize with `apps/storefront/src/lib/util/public-catalog.ts`.
- [ ] Journal stories: Store GET scoped by `pk_`; adult upload-only / no iframe; pet may embed YouTube/Vimeo; production video needs `S3_FILE_*` ([journal-stories.md](../backend/journal-stories.md))
- [ ] Pet guest orders vs Velora transfer: only Pet Storefront channel auto-claims on register (`pet-guest-orders.md`)

## Checklist after implementation

- [ ] Guest mock order still captures
- [ ] No customer email in logs
- [ ] PowerShell commands use `$env:NAME='value'`, not `NAME=value cmd`
- [ ] Secrets `JWT_SECRET` / `COOKIE_SECRET` not written to git

## Reviewer traps

- "Add Stripe to complete checkout" is wrong for this category; mock + future Asiabill/CCBill adapters.
- "Put Admin on Vercel" is wrong.
- "pnpm is faster" is out of scope; this repo is npm workspaces.
