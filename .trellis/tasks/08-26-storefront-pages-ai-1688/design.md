# Design

## Change boundary

| Gap now | Where it lives |
|---|---|
| Dead help/legal links | Storefront routes + a handful of `href`s in account/order/footer/register |
| No AI CS | New store routes + first-party widget in `[countryCode]/layout.tsx` |
| No 1688 JSON 铺货 | New Admin route + mapper lib + `docs/1688-listing-api.md` |

Not in this task: 1688 OAuth, order auto-buy, search page, `packages/ui`.

## Architecture

```
Storefront widget / contact form
  -> POST /store/support/chat | /store/support/messages
  -> publishable key selects sales channel (prompt + brand)
  -> OpenAI-compatible HTTP  OR  canned fallback
  -> Resend / email-outbox for human follow-up

铺货 tool (calls 1688, then us)
  -> 1688 cross product search/detail
  -> POST /hooks/dropship-listings  (DROPSHIP_INGEST_TOKEN)
  -> createProductsWorkflow, status draft
  -> operator publishes in Admin / product-batch
```

## Store API

### `POST /store/support/chat`

Auth: publishable API key (standard Store).

Request:

```json
{ "messages": [{ "role": "user"|"assistant", "content": "..." }] }
```

Limits: last 20 messages, 2000 chars per content, last message must be `user`.

Response `200`: `{ "reply": "..." }`.

Errors: `INVALID_DATA` for empty/oversized payload. Upstream LLM failure: log `[support-chat]`, return canned fallback (do not 500).

Prompt: if any linked sales channel name contains `Pet`, use Rowan prompt; else Velora.

### `POST /store/support/messages`

Request:

```json
{ "name": "...", "email": "...", "message": "...", "order_id": "optional", "topic": "optional" }
```

`createNotifications` template `support-request`, `to` = `SUPPORT_INBOX_EMAIL` (fallback `RESEND_FROM` mailbox). Catch send errors; still `202` `{ "ok": true }` so the shopper form does not fail checkout-adjacent trust. Do not log the email address.

## Admin API

### `POST /hooks/dropship-listings`

Bearer `DROPSHIP_INGEST_TOKEN` (or `X-Dropship-Token`). Scoped to draft listing only. Body mapped in `src/lib/product-listing/map-dropship-listing.ts` (pure) then `createProductsWorkflow`. `POST /admin/products/dropship-listings` is the same create path with Admin JWT.

Always: `status: draft`, `metadata.fulfillment_mode = dropship`, `metadata.source = 1688`, `metadata.offer_id`, handle `import-<slug(offer_id)>`.

Sales channel: `sales_channel_id` or `sales_channel_name` or Default Sales Channel.

If a product already has that `offer_id` or handle: `INVALID_DATA`.

## Storefront

- `/contact` RSC + client form + optional inline chat opener
- `/customer-service` `redirect(/{countryCode}/contact)`
- `/terms-of-use` ProseLayout like privacy
- Widget: client, `fixed` bottom-right, `z-[80]` (cookie banner is `z-[90]`), design-system tokens, `useT()`
- Duplicate files in `storefront-pet` (no shared package)

## Env

| Key | Role |
|---|---|
| `OPENAI_API_KEY` | Optional. Empty => canned chat |
| `OPENAI_BASE_URL` | Optional. Default `https://api.openai.com/v1` |
| `OPENAI_MODEL` | Optional. Default `gpt-4o-mini` |
| `SUPPORT_INBOX_EMAIL` | Human inbox for contact form |
| `DROPSHIP_INGEST_TOKEN` | Long-lived token for `POST /hooks/dropship-listings` (1688 tools). Min 32 chars. |

Templates: `apps/backend/.env.template` and `.env.production.template`.
