# Code Reuse Thinking Guide

Search this monorepo before adding a helper, env key, or dictionary namespace.

## Before writing new code

1. Search for the function name, env key, or copy phrase.
2. Prefer extending the existing module over a parallel utility.

| Question | If yes |
|----------|--------|
| Payment channel? | Copy `apps/backend/src/modules/payment/providers/mock/` and follow [Payment Providers](../backend/payment-providers.md) |
| Email template? | Add to `EMAIL_TEMPLATES` + renderer; see [Notifications](../backend/notifications.md) |
| Storefront string? | Add to `src/lib/i18n/messages/`; see [i18n and Copy](../frontend/i18n-and-copy.md) |
| Color / radius / font? | [Design System](../frontend/design-system.md); one accent **per app** (Velora rose / Rowan green) |
| Second catalog or storefront? | Own sales channel + `pk_` + `seed:products-pet`; do not share the adult key ([Catalog Seed](../backend/catalog-seed.md)) |
| Wishlist / age gate / consent? | Existing cookies and `useWishlist`; [State Management](../frontend/state-management.md) |
| Package install? | npm workspaces + turbo. Do not add pnpm. |

## Checklist

- [ ] No second mapper for order email amounts (`order-email.ts` owns subtotal)
- [ ] No second webhook route per channel (`/hooks/payment/[provider]` is shared)
- [ ] No duplicate `paymentInfoMap` / `isMockGateway` logic
- [ ] Brand name from `@lib/brand`, not a new literal Velora string
- [ ] Catalog metadata key stays `fulfillment_mode` ([Catalog Seed](../backend/catalog-seed.md))

## Do not abstract yet

One-off checkout UI or a single seed constant can stay local. Abstract at the third copy, or when a bug would otherwise be fixed in only one place (email `0` amounts, CORS key names).
