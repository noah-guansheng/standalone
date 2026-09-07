# Logging Guidelines

Structured enough for grep, strict about PII.

## Overview

Use Medusa's container logger (`ContainerRegistrationKeys.LOGGER` or `container.logger`). Prefix every line with a stable tag. Do not introduce a second logging library.

## Log Levels

| Level | When |
|-------|------|
| `info` | Webhook accepted, payment lifecycle, email queued, seed progress, Resend/outbox success |
| `warn` | Unknown payment provider on webhook, failed webhook signature (mock logs this if verify returns false) |
| `error` | Adapter `run()` failure, subscriber catch, Resend HTTP/network failure, outbox write failure |

There is no custom debug logger in this app. Do not `console.log` in providers or subscribers.

## Structured Logging

Messages are single strings with a prefix, not JSON objects:

- `[payment:mock] initiated intent ...`
- `[payment:<provider>] webhook received; dispatching for processing`
- `[email] order-confirmation queued for order <order_id>`
- `[email] order-shipped skipped (no_notification) for fulfillment <id>`
- `[notification:resend] sent template <name> ... (id <id>)`
- `[product-import] sanitized CSV encoding=<utf-8|gb18030|utf-16le> rows=... forcedDraft=...` (counts only, not product titles)
- `[pet-order-claim] claimed n=<n> for customer <customer_id> ids=<order_id,...>`
- `[support-chat] reply source=<model|fallback> channel=<adult|pet>`
- `[support-message] queued id=<uuid> storefront=<velora|rowan>`
- `[product-listing] created draft id=... handle=... offer_id=...`
- `[product-listing] updated draft id=... handle=... offer_id=...`

Include **order id**, **session id**, **intent id**, **template name**, **provider id**. Do not include the customer email address.

## What to Log

- Payment initiate / authorize / capture / refund / cancel (intent id + amount/currency, not payer identity)
- Webhook dispatch and mapped Medusa action
- Email queued vs skipped (`no_notification`, missing order)
- Seed: sales channel used, unpublished demo product counts, created product batches
- Admin product import: sanitize stats (`rows`, `clearedProductIds`, `filledVariantTitles`, `slugifiedHandles`)
- Pet guest order claim: claimed count + customer id + order ids (not email)
- Storefront support chat/message: source/channel or resource id, never the shopper email
- 1688 listing: created or updated product id + handle + offer_id
- Resend: template name and provider message id (or outbox file path without putting the address in new code)

## What NOT to Log

- Customer email (`order.email`, notification `to`)
- JWT / cookie secrets, `RESEND_API_KEY`, `DROPSHIP_INGEST_TOKEN`, gateway secrets
- Raw card or hosted-page query strings that could carry PII
- Full webhook payloads that include emails or addresses

Subscribers already log `order_id` / `fulfillment_id` / `auth_identity_id` / `customer_id` only (`order-placed.ts`, `order-fulfillment-created.ts`, `auth-verification-requested.ts`, pet-order-claim helpers). Keep that pattern. Never log the OTP or the customer email. If you add log lines in the Resend provider, log template + id, not `to`.

## Common Mistakes

- Logging `payload.email` while debugging a skipped confirmation: use `orderId` only.
- Logging `REDIS_URL` or `DATABASE_URL` (credentials in the URL).
- Using `console` in production paths when `container.logger` is available.
