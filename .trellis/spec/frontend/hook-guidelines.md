# Hook Guidelines

Client hooks used in `@dtc/storefront`.

## Overview

Hooks live in `src/lib/hooks/`. i18n hooks live next to the provider (`src/lib/i18n/provider.tsx`). Do not put Store API fetches in hooks; those are server functions in `src/lib/data/`.

## Custom Hook Patterns

| Hook | File | Role |
|------|------|------|
| `useT` / `useI18n` / `useLocale` | `lib/i18n/provider.tsx` | Client translations. Throws if outside `I18nProvider`. |
| `useWishlist` | `lib/hooks/use-wishlist.ts` | Product ids in `localStorage` key `xandria:wishlist`. |
| `useToggleState` | `lib/hooks/use-toggle-state.tsx` | Boolean open/close; array + object destructure. |
| `useInView` | `lib/hooks/use-in-view.tsx` | Intersection for reveals. |

`useWishlist`:

- Storage: JSON string array of product ids.
- Sync: custom event `xandria-wishlist-change` plus `storage` for other tabs.
- Best-effort: write failures (private mode) are ignored.
- No Medusa wishlist entity. Do not add a backend table for MVP.

Route: `/[countryCode]/wishlist`. Fetch cards with `listProductsByIds` (`lib/data/wishlist.ts`).

## Data Fetching

Not done in hooks. Pattern:

1. `"use server"` module in `lib/data/*.ts`
2. `sdk.client.fetch` or `sdk.store.*` from `lib/config.ts`
3. `cache: "force-cache"` + `next: { tags }` from `getCacheOptions`
4. Mutations call `revalidateTag`

After **catalog** changes (seed, unpublish, new products), delete `apps/storefront/.next` or the storefront will keep serving cached product lists.

## Naming Conventions

- `use*` prefix.
- Wishlist helpers: `toggle`, `has`, `clear`, `ids`, `count`.

## Common Mistakes

- Calling `useT` in a Server Component. Use `await getT()` (`lib/i18n/server.ts`).
- Calling `getT` in a client file (`server-only` import).
- Persisting wishlist in a cookie instead of `localStorage` (current contract is device-local).
- Fetching the full catalog in `useEffect` to filter wishlist; pass ids into `listProductsByIds`.
