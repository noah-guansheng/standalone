# Notifications

Resend email provider, local HTML outbox, and order/fulfillment subscribers.

## When this applies

Changes under `src/modules/notification/`, `src/subscribers/order-placed.ts`, `src/subscribers/order-fulfillment-created.ts`, `src/subscribers/user-invited.ts`, or notification module options in `medusa-config.ts`.

## Providers in `medusa-config.ts`

1. `@medusajs/medusa/notification-local`, `id: 'local'`, `channels: ['feed']`. Keep this feed channel. Do not remove it when wiring email.
2. `./src/modules/notification/providers/resend`, `id: 'resend'`, `channels: ['email']`, `api_key: process.env.RESEND_API_KEY`, `from: process.env.RESEND_FROM || 'Xandria <orders@mail.shopxandria.com>'`.

Provider class: `static identifier = "resend"` (`providers/resend/service.ts`).

## Send behavior

`ResendNotificationProviderService.send`:

- Missing notification or `to` -> `MedusaError` `INVALID_DATA`.
- HTML from `notification.content.html` if present, else `renderEmailTemplate(template, data)`.
- If `api_key` is non-empty: `POST https://api.resend.com/emails` with `Authorization: Bearer`, JSON `{ from, to: [to], subject, html, text }`, 15s timeout. Success requires HTTP OK and `body.id`. Failure -> `MedusaError` `UNEXPECTED_STATE`.
- If `api_key` is empty: write HTML to `.medusa/email-outbox/` (`process.cwd()`), filename `{iso}-{template}-{sanitized-to}.html`, return `{ id: "outbox_<uuid>" }`.

`validateOptions`: `from` must be a string when provided. `api_key` is optional on purpose (local AC4 without a Resend account).

## Templates

`EMAIL_TEMPLATES` in `templates/index.ts`: `order-confirmation`, `order-shipped`, `email-verification`, `support-request`, `invite`. Unknown template -> `MedusaError` `INVALID_DATA`. Order templates: missing `data.order_id` -> `INVALID_DATA`. `email-verification` requires `code` (string) and `expires_minutes` (finite number); it must not require `order_id`. `support-request` requires `name`, `email`, and `message`; `order_id` is optional. `invite` requires `invite_url` (string); it must not require `order_id`.

Payload types: `templates/types.ts`. Mapper: `order-email.ts`.

## Amount mapping (easy to get wrong)

`mapOrderConfirmationData`:

- `subtotal`: sum of mapped line `total`s when items exist; otherwise `item_subtotal` / `item_total`. **Never** `order.subtotal` (includes shipping).
- `0` is a legal amount. `isAmountPresent(0)` is true; do not treat zero as "missing" and fall through.
- BigNumber-shaped values: read `.numeric` or `.value`.
- `order_url`: `{STOREFRONT_URL or http://localhost:8000}/{dk}/order/{id}/confirmed`.

Tests: `order-email.unit.spec.ts` (sample subtotal 129 vs order.subtotal 139; tax 0 stays 0).

## Subscribers

| File | Event | Template | Idempotency |
|------|--------|----------|-------------|
| `order-placed.ts` | `OrderWorkflowEvents.PLACED` | `order-confirmation` | `order-confirmation:{order_id}` |
| `order-fulfillment-created.ts` | `OrderWorkflowEvents.FULFILLMENT_CREATED` | `order-shipped` | `order-shipped:{fulfillment_id}` |
| `auth-verification-requested.ts` | `AuthWorkflowEvents.VERIFICATION_REQUESTED` | `email-verification` | `email-verification:{auth_identity_id}:{sha256(code)}` |
| `user-invited.ts` | `invite.created`, `invite.resent` | `invite` | none (a resent invite must go out again; the notification module would swallow the resend on a repeated key) |

All three: try/catch around the whole handler; log errors; **do not rethrow**. Do not log customer email (log `order_id` / `fulfillment_id` / `auth_identity_id`). Do not put the raw OTP in `idempotency_key` or logs.

The invite subscriber follows the same shape: it queries the `invite` entity for `id`, `email`, `token`, builds the accept link as `{BACKEND_PUBLIC_URL}{admin.path}/invite?token={token}` (`BACKEND_PUBLIC_URL` via `runtimeEnvAlias`, admin path from the container config, default `/app`), and sends template `invite` with `resource_type: "invite"`. Medusa core only creates the invite record and emits `invite.created` / `invite.resent`; without this subscriber no invite email is ever sent. Do not log the invited email address or the invite URL (it carries the token); log only the invite id.

Customer email OTP (register, and login of an unverified customer): Medusa `http.authVerificationsPerActor.customer` plus the `otp` verification provider. Verified customers sign in with email + password; OTP is not MFA on every login. Local without `RESEND_API_KEY`: HTML under `.medusa/email-outbox/*email-verification*.html`.

Fulfillment: if `data.no_notification === true`, skip send.

`createNotifications` uses `channel: "email"`. Order emails use `resource_type: "order"`; verification emails use `resource_type: "auth_identity"`.

## Env

| Key | Role |
|-----|------|
| `RESEND_API_KEY` | If set, live send; if empty, outbox |
| `RESEND_FROM` | From header |
| `STOREFRONT_URL` | Links in email (no trailing slash) |

## Scenario: Confirmation email after order.placed

### 1. Scope / Trigger

Cross-layer: order graph -> template payload -> notification module -> Resend or outbox. Triggered by checkout completion. Failure must not fail the order.

### 2. Signatures

- Event: `{ id: string }` on `order.placed`.
- Query: `query.graph({ entity: "order", fields: ORDER_EMAIL_FIELDS, filters: { id } })`.
- `mapOrderConfirmationData(order: unknown): OrderConfirmationEmailData`.
- `notification.createNotifications({ to, channel, template, trigger_type, resource_id, resource_type, idempotency_key, data })`.
- `send(ProviderSendNotificationDTO): Promise<{ id: string }>`.

### 3. Contracts

**OrderConfirmationEmailData**

| Field | Type | Constraints |
|-------|------|-------------|
| `order_id` | string | Required for render |
| `display_id` | string | Falls back to `order_id` |
| `email` | string | Empty skips send (`INVALID_DATA` inside try/catch) |
| `currency_code` | string | Default `eur` |
| `items[].total` | number | Used for subtotal sum |
| `subtotal` | number | Items only; 0 allowed |
| `shipping_total` | number | 0 allowed |
| `tax_total` | number | 0 allowed |
| `total` | number | Order total |
| `order_url` | string | Storefront confirmation URL |

**Resend HTTP body**

| Field | Type | Constraints |
|-------|------|-------------|
| `from` | string | Notification from, else options, else Velora default |
| `to` | string[] | Single recipient |
| `subject`, `html`, `text` | string | From renderer |

**Env**

| Key | Required |
|-----|----------|
| `RESEND_API_KEY` | Optional (outbox if empty) |
| `RESEND_FROM` | Optional |
| `STOREFRONT_URL` | Optional (localhost:8000) |

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| Missing event `id` | Logged; order still placed |
| Order not found | Logged skip |
| Empty `email` | Logged skip |
| Unknown template | `MedusaError` in provider; subscriber catches |
| Resend network error | `UNEXPECTED_STATE`; subscriber catches |
| Resend HTTP without `id` | `UNEXPECTED_STATE`; subscriber catches |
| Outbox write fails | `UNEXPECTED_STATE`; subscriber catches |
| `no_notification` on fulfillment | Info log, no send |

### 5. Good / Base / Bad Cases

- **Good**: Key set, Resend returns `{ id }`, log template + id, not the address.
- **Base**: No key, HTML file under `.medusa/email-outbox`, notification id `outbox_*`.
- **Bad**: `subtotal: order.subtotal` so the items line includes shipping; or `if (!tax_total) tax_total = fallback` wiping a legal `0`.

### 6. Tests Required

Existing (must remain):

- `order-email.unit.spec.ts`: line-item subtotal; zero tax; BigNumber `numeric`; product.title fallback; `order_url`.
- `resend-provider.unit.spec.ts`: identifier `resend`; empty `to` rejects; fetch to `https://api.resend.com/emails`; HTTP error wrapped as `MedusaError`.
- `templates.unit.spec.ts`: renders confirmation/shipped/`email-verification`/`invite`; unknown template throws `MedusaError`.
- `user-invited.unit.spec.ts`: invite email sent with the admin invite URL on `invite.created` and again on `invite.resent`; lookup failure does not rethrow.
- `otp-code.unit.spec.ts`: 6-digit zero-padded OTP; hash is sha256 and does not store the plaintext.
- `otp-provider.unit.spec.ts`: stores hash not code; already-verified short-circuits; confirm/expire use `MedusaError`.

When changing subscribers: assert the catch path does not rethrow (unit with mocked query/notification).

### 7. Wrong vs Correct

#### Wrong

```typescript
subtotal: firstAmount(record.subtotal)
logger.info(`queued for ${payload.email}`)
// subscriber
await notification.createNotifications(...) // no try/catch
```

#### Correct

```typescript
subtotal: items.length ? itemsSubtotal : firstAmount(record.item_subtotal, record.item_total)
logger.info(`[email] order-confirmation queued for order ${payload.order_id}`)
try { await notification.createNotifications(...) } catch { logger.error(...) }
```
