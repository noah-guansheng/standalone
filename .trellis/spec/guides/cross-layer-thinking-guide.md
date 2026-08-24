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
Root Docker build -> Railway (Postgres, Redis family=0, /app Admin)
-> Vercel NEXT_PUBLIC_MEDUSA_BACKEND_URL + publishable key
-> STORE_CORS on Railway
```

Contracts: [Payment Providers](../backend/payment-providers.md), [Notifications](../backend/notifications.md), [Deploy](../backend/deploy.md), [State Management](../frontend/state-management.md).

## Checklist before implementation

- [ ] Provider id is `pp_*` on the Store API and region, identifier without prefix in glue
- [ ] Storefront env is `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, not PRD `MEDUSA_BACKEND_URL`
- [ ] Email subtotal is line items, not `order.subtotal`; `0` is valid
- [ ] Subscriber failure cannot fail checkout
- [ ] Production CORS is not localhost / `REPLACE_ME_*` left in a live service
- [ ] Redis modules listed in `medusa-config.ts`; local port 6380; Railway `?family=0`
- [ ] Catalog change: hide demo clothing, do not hard-delete; then delete `apps/storefront/.next` (and `apps/storefront-pet/.next` for pet seed)
- [ ] Checkout does not throw when Stripe keys are absent (`pp_mock` path)
- [ ] Admin stays on backend `/app`
- [ ] Two storefronts: different `pk_`, pet SKUs only on Pet Storefront channel, category `metadata.channel` filter (Store categories are not channel-scoped)

## Checklist after implementation

- [ ] Guest mock order still captures
- [ ] No customer email in logs
- [ ] PowerShell commands use `$env:NAME='value'`, not `NAME=value cmd`
- [ ] Secrets `JWT_SECRET` / `COOKIE_SECRET` not written to git

## Reviewer traps

- "Add Stripe to complete checkout" is wrong for this category; mock + future Asiabill/CCBill adapters.
- "Put Admin on Vercel" is wrong.
- "pnpm is faster" is out of scope; this repo is npm workspaces.
