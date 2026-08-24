# Pet products storefront

## Goal

Add a second storefront for pet supplies while **Velora (adult wellness) stays as-is** on port 8000. Shoppers on the pet site never see adult SKUs, adult copy, or an 18+ age gate.

## Background

- One Medusa backend (`apps/backend`). Store API scopes catalog by **publishable API key → sales channel**.
- Current `@dtc/storefront` is Velora: age gate, intimate-wellness dictionary, catalog seed in `catalog-data.ts`.
- There are no pet SKUs today. The default publishable key is linked to "Default Sales Channel" (adult).

## Requirements

- **R1.** Keep `apps/storefront` (Velora) unchanged in behavior, port **8000**, and adult catalog.
- **R2.** New Next app `apps/storefront-pet` (`@dtc/storefront-pet`), local port **8001**.
- **R3.** Same Medusa backend. Pet site uses its **own** publishable key tied only to a **Pet** sales channel.
- **R4.** Seed a small dog + cat catalog (food, toys, care) onto that channel only. Adult handles stay on the default channel.
- **R5.** Pet copy and brand are family-safe. No age gate. Cookie banner does not mention age check.
- **R6.** Guest checkout + `pp_mock` still works (shared region / payment providers).
- **R7.** Placeholder brand **Rowan** (rename later in `brand.ts`, same pattern as Velora). Billing descriptor `RWN*PETCARE`.
- **R8.** Distinct light theme (not Velora rose `#8E5B6B`). English dictionary, no em-dash.

## Out of scope

- Second Medusa process or second Postgres.
- Real card payment / Asiabill.
- Extracting a shared `packages/ui` library.
- Production Vercel/Railway wiring for the pet domain (local + env templates only).
- Mixing adult and pet products on one homepage.

## Acceptance Criteria

- [x] AC1. `http://localhost:8000` still shows Velora, age gate, adult catalog.
- [x] AC2. `http://localhost:8001` shows Rowan pet copy, no age gate, pet categories only.
- [x] AC3. A product on the pet channel does not appear on Velora `/store`; an adult SKU does not appear on Rowan `/store`.
- [x] AC4. Pet guest checkout can complete with Mock gateway (`pp_mock`).
- [x] AC5. `npm run lint --workspace=@dtc/storefront-pet` is clean.

## Technical notes

- Isolation is the **publishable key**, not a second backend URL.
- Regions (Europe / `dk`) and `pp_mock` are shared; only product↔channel links differ.
- Seed script must be idempotent (`seed:products-pet`), separate from `seed:products`.
