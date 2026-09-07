# Thinking Guides

Ask these questions before coding. Detailed contracts live in layer specs; this folder is checklists only.

---

## Available Guides

| Guide | Purpose | When to Use |
|-------|---------|-------------|
| [Code Reuse Thinking Guide](./code-reuse-thinking-guide.md) | Search before adding helpers, env keys, dictionary strings | Repeated UI, mappers, constants |
| [Cross-Layer Thinking Guide](./cross-layer-thinking-guide.md) | Storefront, Medusa, Redis, email, pay, deploy | Features that cross `apps/storefront` and `apps/backend` |

---

## Quick Reference: Thinking Triggers

### Cross-layer

- [ ] Checkout, webhooks, or `provider_id` / CORS / backend URL
- [ ] Order email amounts, Resend, or subscribers
- [ ] Catalog seed + storefront product cache
- [ ] Journal stories (`/journal`, adult upload vs pet embed, `S3_FILE_*`)
- [ ] Docker, EC2 Redis, Vercel env key names, or Admin Store settings

→ [Cross-Layer Thinking Guide](./cross-layer-thinking-guide.md) and the matching spec under `backend/` or `frontend/`.

### Code reuse

- [ ] New payment channel (copy mock adapter, do not fork Medusa glue ad hoc)
- [ ] New UI string (dictionary first)
- [ ] New env var (both templates + deploy spec)
- [ ] New Tailwind color (design-system spec; single accent)

→ [Code Reuse Thinking Guide](./code-reuse-thinking-guide.md)

### Pre-modification

Before changing a value, search the repo for every read site (env keys, `pp_mock`, `fulfillment_mode`, `NEXT_PUBLIC_MEDUSA_BACKEND_URL`, Velora brand constants).
