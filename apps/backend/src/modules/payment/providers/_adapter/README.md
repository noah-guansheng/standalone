# Payment channel adapter layer

Reusable template for payment channels (design.md §3.1). Every real gateway
(Asiabill, CCBill, ...) is added by copying the `mock/` provider and filling
in the gateway details; Medusa plumbing is already written and stays
unchanged.

## Layout

```
src/modules/payment/providers/
  _adapter/            # shared contracts (channel-agnostic)
    types.ts           # ChannelAdapter interface + shared input/output types
    status-map.ts      # channel status <-> Medusa session status mapping
    README.md          # this file: how to add a real channel
  mock/                # reference implementation (dev/demo only)
    adapter.ts         # gateway logic: API calls, state machine, webhooks
    index.ts           # Medusa glue: AbstractPaymentProvider + ModuleProvider
  nowpayments/         # hosted invoice crypto; extra id adult/pet
    adapter.ts
    index.ts           # identifier "nowpayments"
    channels.ts        # env -> provider registrations
src/api/hooks/payment/
  [provider]/route.ts         # webhook entry for every channel: dispatch event
  mock/simulate/route.ts      # mock-only dev helper to fire test webhooks
```

## How the pieces interact

1. Storefront/Admin calls `POST /store/payment-collections/:id/payment-sessions`
   with `provider_id: "pp_mock"`. Medusa invokes `initiatePayment`; the glue
   (`mock/index.ts`) delegates to `adapter.initiate()` and persists the
   returned `data` on the payment session.
2. `authorizePayment` / `capturePayment` / `refundPayment` / `cancelPayment`
   are invoked by Medusa workflows (cart completion, fulfillments, refunds).
   The glue converts inputs, calls the adapter, and converts the result back
   via `status-map.ts`.
3. Gateway webhooks arrive at `POST /hooks/payment/:provider` (project route
   overriding the core one): it emits `payment.webhook_received` with the raw
   body + headers. The core `payment-webhook` subscriber then resolves the
   provider (`pp_<provider>`), calls `getWebhookActionAndData` (which runs
   the adapter's `verifyWebhook` + `parseWebhookEvent`) and runs
   `processPaymentWorkflow`, driving the same authorize/capture path and
   completing the cart. Signature verification lives in the provider (not the
   route) because it needs the channel's secret from its config.

## Adding a real channel (e.g. Asiabill)

1. **Copy the template**: duplicate `providers/mock/` to
   `providers/asiabill/` (`adapter.ts` + `index.ts`).
2. **Rename the identifier** in `index.ts`: `static identifier = "asiabill"`.
   The provider registers as `pp_asiabill` automatically (Medusa prefixes
   `pp_`; do not include the prefix in the identifier).
3. **Implement the adapter** (`adapter.ts`) against the gateway API:
   - `initiate`: create the gateway-side payment (hosted page / intent) and
     return its id, status and the `data` blob Medusa must persist. Keep
     `session_id` in the data (the glue injects it); webhooks need it to
     find the Medusa session.
   - `authorize` / `capture` / `refund` / `cancel`: call the gateway and map
     the result to a `ChannelPaymentStatus` (add new states to `types.ts` +
     `status-map.ts` only if Medusa's set is insufficient).
   - `verifyWebhook`: **must** check the gateway signature header against
     the raw body and return `false` on mismatch; unverified events are
     dropped.
   - `parseWebhookEvent`: validate the payload and return
     `{ event, intent_id, session_id, payload }`; throw on unknown events.
4. **Register** in `apps/backend/medusa-config.ts` under the payment module:
   `{ resolve: "./src/modules/payment/providers/asiabill" }`.
   Medusa registers it as `pp_<identifier>` (`pp_asiabill`). Only add an
   `id` option when running multiple accounts of the same channel; the key
   then becomes `pp_<identifier>_<id>`. NOWPayments does this for adult vs pet
   (`pp_nowpayments_adult`, `pp_nowpayments_pet`).
5. **Attach to regions**: add a **new** migration-script (filename-tracked).
   NOWPayments uses `attach-nowpayments-providers.ts` and only attaches
   providers that are actually registered (API key present). Do not edit
   `attach-payment-providers.ts` to add a later channel; that file already ran.
6. **Webhooks need no new route**: the `/hooks/payment/[provider]` route
   dispatches to any registered `pp_*` provider. Configure the gateway to
   POST to `https://<host>/hooks/payment/asiabill`.
7. **Storefront**: `listCartPaymentMethods` already returns every provider of
   the cart's region; add checkout UI metadata in the storefront
   `paymentInfoMap` (label/description) and, for gateways with embedded
   forms, a provider component next to the mock one.

## Conventions

- The adapter never imports Medusa types; it only uses `_adapter/types.ts`.
  Medusa I/O conversion lives exclusively in the glue `index.ts`.
- Adapters must be idempotent for `authorize`/`capture`/`cancel` (Medusa may
  invoke them more than once, e.g. webhook vs. cart completion races).
- Errors: throw `MedusaError` (or let the glue wrap) so Store API responses
  carry clear messages; the glue logs every failed operation with the
  `[payment:<channel>]` prefix.
- Store gateway credentials in env vars read by `medusa-config.ts` and pass
  them as provider `options`; never hardcode secrets.
