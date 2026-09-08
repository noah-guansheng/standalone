# Payment Providers

Channel adapter contract for Medusa Payment. MVP channel is mock; Asiabill and CCBill are reserved behind the same interface.

## When this applies

Any change to `src/modules/payment/`, `src/api/hooks/payment/`, region provider lists, or checkout `provider_id` values.

## Layout

```
src/modules/payment/providers/
  _adapter/types.ts       # ChannelAdapter, ChannelError, statuses
  _adapter/status-map.ts  # ChannelPaymentStatus -> PaymentSessionStatus
  mock/adapter.ts         # Gateway logic (no @medusajs imports)
  mock/index.ts           # AbstractPaymentProvider glue, identifier "mock"
  nowpayments/            # Hosted invoice crypto; identifier "nowpayments"
src/api/hooks/payment/
  [provider]/route.ts     # POST /hooks/payment/:provider
  mock/simulate/route.ts  # Dev helper only
```

Config: `apps/backend/medusa-config.ts` registers mock always, plus both NOWPayments
channels from `buildNowpaymentsProviderRegistrations` (adult + pet, even with empty
keys so Admin can save credentials without a restart). Checkout only lists a channel
after it is attached to the region (Admin Store settings save does that when an API
key is present).

## Provider id

- Glue: `static identifier = "mock"`
- Medusa id: `pp_mock`
- Webhook path segment: `mock` (Payment module re-adds `pp_` when resolving)
- Regions: `PAYMENT_PROVIDERS` in `src/migration-scripts/attach-payment-providers.ts` currently `["pp_system_default", "pp_mock"]`
- NOWPayments: identifier `nowpayments`, extra `id` `adult` / `pet` -> `pp_nowpayments_adult` / `pp_nowpayments_pet`. IPN `POST /hooks/payment/nowpayments_adult` (or `_pet`). Attach via `attach-nowpayments-providers.ts` (skips when no API key).

Do not put `pp_` in `static identifier`. Optional extra `id` in module options becomes `pp_<identifier>_<id>`.

## Adapter vs glue

Adapters implement `ChannelAdapter` (`types.ts`). They throw `ChannelError`. Glue maps to Medusa I/O via `sessionStatusFromChannel` and wraps failures as `MedusaError`.

Statuses: `pending | authorized | captured | partially_captured | refunded | partially_refunded | cancelled | failed | requires_action`. Map `requires_action` -> `requires_more`, `cancelled` -> `canceled`, `failed` -> `error`. Partial capture/refund map to session status `captured`.

Mock `authorize` auto-captures so cart completion produces `payment_status=captured` without a second capture call.

NOWPayments `initiate` creates a hosted invoice (`POST /v1/invoice`) and returns `requires_action` with `invoice_url`. `authorize` captures only after NOWPayments `payment_status=finished` (IPN or GET `/v1/payment/:id`). Do not auto-capture on initiate. IPN HMAC-SHA512 (`x-nowpayments-sig`) must fail closed when the secret is missing.

Adult and pet are separate merchant accounts (separate API keys / IPN secrets). A lone `NOWPAYMENTS_API_KEY` fills the adult channel; pet stays empty until Admin or `NOWPAYMENTS_PET_API_KEY`. Both provider ids are always registered. Empty keys leave checkout empty until Admin attaches `pp_nowpayments_*`
to the region. Saving NOWPayments keys in Admin Store settings attaches those
providers and removes `pp_mock` / `pp_system_default` from the region so
production checkout stays crypto-only. Runtime overlay:
`runtimeSetting` in `src/lib/store-settings/runtime.ts`.

Storefronts also whitelist: Xandria only `pp_nowpayments_adult`, Happy Tail only
`pp_nowpayments_pet`.

## Webhooks

1. `POST /hooks/payment/:provider` rejects unknown disabled providers with 404, else emits `PaymentWebhookEvents.WebhookReceived` with `{ data: body, rawData, headers }`, delay 5000 / attempts 3 by default.
2. Core `payment-webhook` subscriber calls `getWebhookActionAndData`.
3. Glue: `verifyWebhook` then `parseWebhookEvent`. Invalid signature -> `{ action: "not_supported" }`. Parse failure -> `{ action: "failed", data: { session_id: "", amount: 0 } }`.
4. Mock event map: `payment.authorized` -> `authorized`, `payment.captured` -> `captured`, `payment.cancelled` -> `canceled`, `payment.failed` -> `failed`.

Mock `verifyWebhook` returns `true` (no secret). Real channels **must** verify the signature against the raw body and return `false` on mismatch.

Simulate (mock only): `POST /hooks/payment/mock/simulate` body `{ session_id, event? }` with `event` in `payment.authorized | payment.captured` (default captured). Returns 202 `{ dispatched, session_id, intent_id }`.

## Adding Asiabill / CCBill

Copy `providers/mock/` to `providers/asiabill/` (or `ccbill/`). Set `static identifier`. Implement gateway calls in the adapter. Register in `medusa-config.ts`. Add a **new** migration-script to attach `pp_asiabill` (filename-tracked). Point the gateway to `https://<backend>/hooks/payment/asiabill`. Storefront: add `paymentInfoMap` entry and a container; do not require Stripe to complete checkout.

Credentials: env is the boot fallback; Admin Store settings overlay at runtime. Never hardcode.

Idempotent `authorize` / `capture` / `cancel`: Medusa and webhooks can race.

Keep `session_id` in persisted `data` (glue injects it on initiate).

## Scenario: Register a channel and process a webhook

### 1. Scope / Trigger

Infra / cross-layer: Medusa Payment module, HTTP webhook, event bus, and storefront `provider_id` must stay aligned. Triggered when adding a channel or changing webhook verification.

### 2. Signatures

- Medusa: `AbstractPaymentProvider` methods `initiatePayment`, `authorizePayment`, `capturePayment`, `refundPayment`, `cancelPayment`, `getPaymentStatus`, `retrievePayment`, `updatePayment`, `deletePayment`, `getWebhookActionAndData`.
- Adapter: `ChannelAdapter` in `types.ts` (`initiate`, `authorize`, `capture`, `refund`, `cancel`, `getStatus`, `retrieve`, `update`, `verifyWebhook`, `parseWebhookEvent`).
- HTTP: `POST /hooks/payment/:provider` (raw body required for signatures).
- Region link: `updateRegionsWorkflow` `update.payment_providers: string[]` (full `pp_*` ids).
- Store: payment session create with `provider_id: "pp_mock"`.

### 3. Contracts

**Initiate (adapter in)**

| Field | Type | Constraints |
|-------|------|-------------|
| `currency_code` | string | ISO 4217 |
| `amount` | number | Minor units as Medusa passed them |
| `context.cart_id` | string, optional | For webhook routing |

**Initiate (Medusa out)**

| Field | Type | Constraints |
|-------|------|-------------|
| `id` | string | Gateway intent id (`mock_intent_<uuid>`) |
| `status` | PaymentSessionStatus | From `status-map.ts` |
| `data.session_id` | string | Required; missing throws `INVALID_DATA` |
| `data.mock_intent_id` | string | Mock only |

**Webhook emit**

| Field | Type | Constraints |
|-------|------|-------------|
| `provider` | string | URL id without `pp_` |
| `payload.data` | object | Parsed JSON body |
| `payload.rawData` | string \| Buffer | Signature input |
| `payload.headers` | object | Signature headers |

**Mock webhook body**

| Field | Type | Constraints |
|-------|------|-------------|
| `event` | string | One of `MOCK_WEBHOOK_EVENTS` |
| `session_id` | string | Non-empty |
| `intent_id` | string | Non-empty |

**Env (real channels later)**

| Key | Required |
|-----|----------|
| Gateway API key / webhook secret | Yes, via module `options` |
| `REDIS_URL` | Yes (event bus delay/retry) |
| `NOWPAYMENTS_ADULT_API_KEY` / `NOWPAYMENTS_PET_API_KEY` | To offer that channel (`NOWPAYMENTS_API_KEY` is adult fallback) |
| `NOWPAYMENTS_ADULT_IPN_SECRET` / `NOWPAYMENTS_PET_IPN_SECRET` | Yes when that channel is registered |
| `BACKEND_PUBLIC_URL` | Builds IPN URL `https://<origin>/hooks/payment/nowpayments_<id>` |
| `STOREFRONT_URL` / `PET_STOREFRONT_URL` | Invoice success/cancel return URLs |
| `NOWPAYMENTS_SANDBOX` | `true` for `api-sandbox.nowpayments.io` |

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| Initiate without `session_id` | `MedusaError` `INVALID_DATA` |
| Authorize cancelled/failed intent | `ChannelError` -> `PAYMENT_AUTHORIZATION_ERROR` |
| Capture not authorized | `ChannelError` -> `NOT_ALLOWED` |
| Capture amount > authorized | `ChannelError` -> `NOT_ALLOWED` |
| Refund not captured | `ChannelError` -> `NOT_ALLOWED` |
| Cancel after capture | `ChannelError` (refund instead) |
| Update when not pending | `ChannelError` -> `NOT_ALLOWED` |
| Webhook unknown provider | HTTP 404 `{ type: "not_found" }` |
| `verifyWebhook` false | `{ action: "not_supported" }` (no workflow) |
| Parse unknown event / missing ids | `{ action: "failed" }` |
| Simulate wrong `provider_id` | `MedusaError` `INVALID_DATA` |
| Simulate missing intent | `MedusaError` `UNEXPECTED_STATE` |

### 5. Good / Base / Bad Cases

- **Good**: Guest checkout selects `pp_mock`, `initiatePayment` persists `mock_intent_id` + `session_id`, `authorize` returns `captured`, order `payment_status=captured`.
- **Good (crypto)**: Guest selects `pp_nowpayments_adult`, invoice `order_id` is the Medusa session id, IPN `finished` + valid HMAC -> `captured`, customer returns with `np=return` and `placeOrder` completes.
- **Base**: `POST /hooks/payment/mock/simulate` with a real session id dispatches `payment.captured` and returns 202.
- **Bad**: Stripe-only checkout that throws if `NEXT_PUBLIC_STRIPE_KEY` is unset while the region only offers `pp_mock`. Checkout must complete on mock without Stripe. Empty NOWPayments keys must not break mock checkout.

### 6. Tests Required

- Unit (when adding a channel): adapter state machine (idempotent authorize, reject capture from `pending`, webhook parse missing `session_id`).
- Unit glue: `verifyWebhook` false never returns `captured`.
- NOWPayments: HMAC mismatch ignored; `finished` IPN -> `captured`; `waiting` authorize throws; adult+pet keys register two providers; missing keys register none.
- Integration/HTTP (optional): simulate route 202 and 404 for unknown provider.
- Assertion points: `static identifier === "mock"`; NOWPayments identifier `"nowpayments"`; region list includes `pp_mock`; Store API error message contains the adapter reason, not a generic 500.

NOWPayments unit specs live under `providers/nowpayments/__tests__/`.

### 7. Wrong vs Correct

#### Wrong

```typescript
throw new Error("payment failed")
// identifier includes prefix
static identifier = "pp_mock"
// signature check in the HTTP route
if (req.headers["x-sign"] !== secret) res.sendStatus(401)
```

#### Correct

```typescript
throw new ChannelError("Mock gateway declined the payment: ...")
static identifier = "mock"
// in getWebhookActionAndData:
const verified = await this.adapter.verifyWebhook(headers, rawBody)
if (!verified) return { action: "not_supported" }
```
