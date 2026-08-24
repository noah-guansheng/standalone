# Pet storefront implement

## Order

1. Backend pet sales channel + catalog seed (`pet-catalog-data.ts`, `pet-catalog-seed.ts`, npm scripts). Run seed; capture `pk_` for local env (do not commit `.env`).
2. Add `http://localhost:8001` to backend `STORE_CORS` and `AUTH_CORS` in `.env.template` (and local `.env` if present).
3. Copy `apps/storefront` → `apps/storefront-pet` (exclude `.next`, `node_modules`).
4. Retarget package name, port 8001, brand, i18n, tailwind accent, remove age gate + age cookie copy.
5. Pet `.env.template` / `.env.local` with backend URL + **pet** publishable key + `NEXT_PUBLIC_BASE_URL=http://localhost:8001`.
6. Root `storefront-pet:dev`. `npm install` at repo root so the workspace is linked.
7. Lint pet workspace. Browser: Velora `:8000` still gated adult; Rowan `:8001` pet-only + mock checkout.

## Validation

```powershell
npm run seed:products-pet --workspace=@dtc/backend
npm run lint --workspace=@dtc/storefront-pet
npm run storefront-pet:dev
```

- Open `/dk` on 8000: Velora + age gate.
- Open `/dk` on 8001: Rowan, no age gate, pet nav.
- `/dk/store` product titles do not overlap across the two ports.

## Risky files

- `apps/storefront/**` — do not change (R1).
- `apps/backend/src/scripts/catalog-data.ts` — do not add pet SKUs here.
- `apps/backend/.env` — CORS + never commit secrets or `pk_`.

## Rollback

Delete `apps/storefront-pet`, drop pet seed script usage, remove pet channel in Admin if needed. Adult site unaffected.
