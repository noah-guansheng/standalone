# Error Handling

How failures are typed and where they may propagate.

## Overview

Throw `MedusaError` at Medusa boundaries (providers, routes, seeds). Adapters stay Medusa-free and throw `ChannelError`; the provider glue wraps them.

Subscribers that send email **must** catch every error. A thrown subscriber error can retry and disrupt order completion. Log the message, do not rethrow.

## Error Types

| Type | Package / file | When |
|------|----------------|------|
| `MedusaError` | `@medusajs/framework/utils` | Providers, HTTP routes, seed scripts, template renderers |
| `ChannelError` | `src/modules/payment/providers/_adapter/types.ts` | Inside a payment adapter only |

`MedusaError.Types` used in this repo:

- `INVALID_DATA` — missing `session_id`, missing order id, unknown template, bad webhook body
- `NOT_FOUND` — order / payment session / sales channel missing
- `PAYMENT_AUTHORIZATION_ERROR` — authorize failure from the adapter
- `NOT_ALLOWED` — capture / refund / cancel / update in a bad state; missing or invalid `DROPSHIP_INGEST_TOKEN` on `POST`/`PATCH /hooks/dropship-listings`; ingest tried to change a **published** 1688 listing
- `UNEXPECTED_STATE` — missing mock intent, Resend network/HTTP failure, outbox write failure

Do not throw a bare `Error` from providers, subscribers' inner logic, or seed scripts. The storefront Stripe wrapper still throws `Error` when Stripe is misconfigured; that path must not run for `pp_mock` (see frontend checkout rules).

## Error Handling Patterns

**Provider glue wraps adapter errors** (`mock/index.ts` `run()`):

```typescript
if (error instanceof MedusaError) {
  throw error
}
throw new MedusaError(errorType, `Mock payment ${operation} failed: ${message}`)
```

**Subscribers swallow errors** (`order-placed.ts`, `order-fulfillment-created.ts`, pet-order-claim subscribers):

```typescript
try {
  // query + createNotifications
} catch (error) {
  const message = error instanceof Error ? error.message : String(error)
  logger.error(`[email] order-confirmation failed: ${message}`)
}
```

**Webhook HTTP route** (`src/api/hooks/payment/[provider]/route.ts`): unknown `pp_<provider>` returns `404` `{ type: "not_found" }`; unexpected errors return `400` `{ type: "invalid_data", message: "Webhook Error: ..." }`. Success is `200` with empty body after emitting `payment.webhook_received`.

**Mock simulate route** throws `MedusaError` (framework turns it into an HTTP error). It is mock-only; real channels never get a simulate route.

## API Error Responses

Store API payment failures surface the `MedusaError` message from the provider. Keep messages free of secrets and customer emails.

Webhook JSON for unknown provider:

```json
{ "type": "not_found", "message": "Unknown payment provider: <id>" }
```

## Common Mistakes

- Letting a subscriber throw: email failure must not roll back or block `order.placed`.
- Throwing `Error("...")` in `AbstractPaymentProvider` methods: Store API loses typed status.
- Verifying webhook signatures in the HTTP route: verification needs channel secrets and lives in `getWebhookActionAndData` -> `adapter.verifyWebhook`.
- Treating `0` amounts as missing in email mapping: `isAmountPresent` treats `0` as present (`order-email.ts`).
