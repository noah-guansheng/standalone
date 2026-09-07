# Frontend Development Guidelines

Coding contracts for the Next.js storefronts (Next.js 15, React 19, Tailwind 3) in this npm + turbo monorepo.

Packages: `apps/storefront` (`@dtc/storefront`, **Xandria**, port **8000**, `shopxandria.com`) and `apps/storefront-pet` (`@dtc/storefront-pet`, **The Happy Tail**, port **8001**, `thehappytail.shop`). Same Medusa backend; each app has its own publishable API key. Package manager is **npm**. Do not introduce pnpm.

Routes use Medusa **country codes**, not an i18n `[locale]` segment. Design.md's `app/[locale]/` is outdated; the code is `app/[countryCode]/`.

Admin is not on this app. Operators use the backend `/app`.

**Language**: All spec files in this directory are written in **English**.

---

## Guidelines Index

| Guide | Description | Status |
|-------|-------------|--------|
| [Directory Structure](./directory-structure.md) | App Router, modules, lib | Filled |
| [Component Guidelines](./component-guidelines.md) | RSC vs client, Tailwind tokens, a11y | Filled |
| [Hook Guidelines](./hook-guidelines.md) | `useT`, wishlist, toggle state | Filled |
| [State Management](./state-management.md) | Server data, cookies, localStorage | Filled |
| [Quality Guidelines](./quality-guidelines.md) | Copy rules, checkout, cache, env names | Filled |
| [Type Safety](./type-safety.md) | HttpTypes, dictionaries, no `any` | Filled |
| [i18n and Copy](./i18n-and-copy.md) | `getT` / `useT`, countryCode, no em-dash | Filled |
| [Design System](./design-system.md) | Stone/ink, accent #8E5B6B, Outfit/Manrope | Filled |

---

## Pre-Development Checklist

- [ ] Any storefront file: [Directory Structure](./directory-structure.md) and [Quality Guidelines](./quality-guidelines.md)
- [ ] UI / layout / styling: [Design System](./design-system.md) and [Component Guidelines](./component-guidelines.md)
- [ ] User-visible strings: [i18n and Copy](./i18n-and-copy.md)
- [ ] Fetching Store API data: [State Management](./state-management.md)
- [ ] Journal `/journal` pages, sitemap, adult no iframe: [../backend/journal-stories.md](../backend/journal-stories.md)
- [ ] Rowan vs Velora guest orders after register: [../backend/pet-guest-orders.md](../backend/pet-guest-orders.md)
- [ ] Hooks: [Hook Guidelines](./hook-guidelines.md)
- [ ] Types: [Type Safety](./type-safety.md)
- [ ] Backend URL / keys / Docker: [../backend/deploy.md](../backend/deploy.md)
- [ ] Shared thinking: [../guides/index.md](../guides/index.md)

---

## Stack Facts

- Next 15.5, React 19, Tailwind 3, `@medusajs/js-sdk` 2.19
- Path aliases: `@lib/*`, `@modules/*` (`apps/storefront/tsconfig.json`)
- SDK base URL: `NEXT_PUBLIC_MEDUSA_BACKEND_URL` (`src/lib/config.ts`). Not `MEDUSA_BACKEND_URL`.
- Light theme only (`data-mode="light"` on `<html>`).
- **Xandria** (adult, `shopxandria.com`) and **The Happy Tail** (pet, `thehappytail.shop`) live in each app's `BRAND_NAME` (`src/lib/brand.ts`).
- Do not share `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` across the two apps. See [../backend/catalog-seed.md](../backend/catalog-seed.md).
