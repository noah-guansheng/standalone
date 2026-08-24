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
src/api/hooks/payment/
  [provider]/route.ts     # POST /hooks/payment/:provider
  mock/simulate/route.ts  # Dev helper only
```

Config: `apps/backend/medusa-config.ts` registers `{ resolve: './src/modules/payment/providers/mock' }`.

## Provider id

- Glue: `static identifier = "mock"`
- Medusa id: `pp_mock`
- Webhook path segment: `mock` (Payment module re-adds `pp_` when resolving)
- Regions: `PAYMENT_PROVIDERS` in `src/migration-scripts/attach-payment-providers.ts` currently `["pp_system_default", "pp_mock"]`

Do not put `pp_` in `static identifier`. Optional extra `id` in module options becomes `pp_<identifier>_<id>`.

## Adapter vs glue

Adapters implement `ChannelAdapter` (`types.ts`). They throw `ChannelError`. Glue maps to Medusa I/O via `sessionStatusFromChannel` and wraps failures as `MedusaError`.

Statuses: `pending | authorized | captured | partially_captured | refunded | partially_refunded | cancelled | failed | requires_action`. Map `requires_action` -> `requires_more`, `cancelled` -> `canceled`, `failed` -> `error`. Partial capture/refund map to session status `captured`.

Mock `authorize` auto-captures so cart completion produces `payment_status=captured` without a second capture call.

## Webhooks

1. `POST /hooks/payment/:provider` rejects unknown disabled providers with 404, else emits `PaymentWebhookEvents.WebhookReceived` with `{ data: body, rawData, headers }`, delay 5000 / attempts 3 by default.
2. Core `payment-webhook` subscriber calls `getWebhookActionAndData`.
3. Glue: `verifyWebhook` then `parseWebhookEvent`. Invalid signature -> `{ action: "not_supported" }`. Parse failure -> `{ action: "failed", data: { session_id: "", amount: 0 } }`.
4. Mock event map: `payment.authorized` -> `authorized`, `payment.captured` -> `captured`, `payment.cancelled` -> `canceled`, `payment.failed` -> `failed`.

Mock `verifyWebhook` returns `true` (no secret). Real channels **must** verify the signature against the raw body and return `false` on mismatch.

Simulate (mock only): `POST /hooks/payment/mock/simulate` body `{ session_id, event? }` with `event` in `payment.authorized | payment.captured` (default captured). Returns 202 `{ dispatched, session_id, intent_id }`.

## Adding Asiabill / CCBill

Copy `providers/mock/` to `providers/asiabill/` (or `ccbill/`). Set `static identifier`. Implement gateway calls in the adapter. Register in `medusa-config.ts`. Add a **new** migration-script to attach `pp_asiabill` (filename-tracked). Point the gateway to `https://<backend>/hooks/payment/asiabill`. Storefront: add `paymentInfoMap` entry and a container; do not require Stripe to complete checkout.

Credentials: env vars passed as provider `options` from `medusa-config.ts`. Never hardcode.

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
- **Base**: `POST /hooks/payment/mock/simulate` with a real session id dispatches `payment.captured` and returns 202.
- **Bad**: Stripe-only checkout that throws if `NEXT_PUBLIC_STRIPE_KEY` is unset while the region only offers `pp_mock`. Checkout must complete on mock without Stripe.

### 6. Tests Required

- Unit (when adding a channel): adapter state machine (idempotent authorize, reject capture from `pending`, webhook parse missing `session_id`).
- Unit glue: `verifyWebhook` false never returns `captured`.
- Integration/HTTP (optional): simulate route 202 and 404 for unknown provider.
- Assertion points: `static identifier === "mock"`; region list includes `pp_mock`; Store API error message contains the adapter reason, not a generic 500.

No payment unit specs exist yet under `providers/mock`. Add them next to the adapter when changing the state machine.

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
