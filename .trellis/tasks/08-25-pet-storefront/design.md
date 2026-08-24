# Pet storefront design

## Architecture

```
Velora  :8000  pk_adult  →  sales channel "Default"  →  wellness SKUs
Rowan   :8001  pk_pet    →  sales channel "Pet"      →  pet SKUs
                 \______________ Medusa :9000 ______________/
```

Both Next apps call `NEXT_PUBLIC_MEDUSA_BACKEND_URL` (local `http://localhost:9000`). They **must not** share a publishable key.

## Storefront package

Copy `apps/storefront` → `apps/storefront-pet`.

Change only:

| Area | What |
|------|------|
| `package.json` | name `@dtc/storefront-pet`, `next dev/start -p 8001` |
| `src/lib/brand.ts` | Rowan, tagline, `RWN*PETCARE`, cookies `rowan-cookie-consent` (no age cookie) |
| `src/lib/i18n/messages/` | Pet copy (home, layout, pages, checkout billing line) |
| Age gate | Do not mount the gate; drop age-gate class script from `app/layout.tsx` |
| `tailwind.config.js` | New tokens (forest: bone surface, ink, **one** green accent). Light only. |
| Fonts | Keep Outfit + Manrope unless contrast with Velora needs a swap; prefer same stack, different accent |
| Root `package.json` | `storefront-pet:dev` turbo filter |
| `.env.template` | Same keys; document a **different** `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` |

Do not fork checkout, cart, or account server actions except copy/brand strings.

## Backend

New files (do not edit adult `catalog-data.ts` products):

- `src/scripts/pet-catalog-data.ts` — categories + ~10 SKUs (dog/cat food, toys, care). Wellness tone, no joke/explicit names.
- `src/scripts/pet-catalog-seed.ts` — `medusa exec`: ensure sales channel `Pet Storefront` (stable name), create publishable key title `Pet Storefront`, link channel↔key and channel↔existing stock location, create products, link **only** to the pet channel. Log the `pk_` once (not in git).
- `apps/backend/package.json` script `seed:products-pet`.
- Root script `backend:seed:products-pet`.

Idempotent: skip existing handles and existing channel/key titles.

Adult `seed:products` must keep linking wellness products to the **default** channel only.

## Visual

Light-only. Accent: deep green (e.g. `#3F6B4F`) + hover deeper green. Surfaces stay off-white stone, not cream-brass. One accent. Pill buttons, 16px cards, 12px inputs (same shape scale as Velora so shared components do not fight).

## CORS

Local `STORE_CORS` / `AUTH_CORS` must include `http://localhost:8001` in `apps/backend/.env` (and template comment). Production pet origin is deferred.

## Trade-off

Duplicating the Next app duplicates maintenance. MVP does not extract a shared package. A later task can unify if both sites stay in lockstep.
