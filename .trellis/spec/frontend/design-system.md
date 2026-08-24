# Design System

Locked visual language for the Velora wellness storefront (light-only). Rowan (`apps/storefront-pet`) keeps the same surface/ink tokens, radii, and fonts, but uses a **forest accent** `#3F6B4F` / hover `#2F513C` (see that app's `tailwind.config.js`). Do not copy Velora rose `#8E5B6B` onto Rowan (including OG/Twitter image bars).

## When this applies

Layout, marketing blocks, buttons, typography, color, motion, product cards. Source of truth in code: `apps/storefront/tailwind.config.js`, `app/layout.tsx` fonts, `modules/common/components/design-system/`. Brief: `.trellis/tasks/08-21-adult-store-site/research/design-system-brief.md`.

## Brand name

**Velora** is a placeholder brand name until operations choose the live name. Tagline direction: intimate wellness, thoughtfully made. Do not ship explicit sexual imagery or copy.

Billing descriptor (card statements / checkout disclosure): `VLRA*WELLNESS`.

## Color (do not mix a second accent)

| Token | Hex | Use |
|-------|-----|-----|
| `surface` | `#FAFAF9` | Page background |
| `surface-elevated` | `#FEFEFD` | Cards, overlays |
| `surface-subtle` | `#F5F5F4` | Nested wells |
| `ink` | `#1C1917` | Primary text |
| `ink-soft` | `#57534E` | Secondary text |
| `ink-faint` | `#78716C` | Fine print |
| `hairline` | `#E7E5E4` | Borders |
| `accent` | `#8E5B6B` | Only emphasis: CTA, links, selected pay method |
| `accent-deep` | `#74485A` | Hover |
| `accent-soft` | `#F4EBEE` | Soft fill |
| `accent-ink` | `#FDFBFB` | Text on accent |
| `error` | `#B42318` | Errors (AA on surface) |

Theme: **light only**. `html` has `data-mode="light"`. No dark theme, no inverted hero bands.

Avoid the generic beige/brass/espresso stack the brief forbids. Do not add a second accent color.

## Typography

- Display / headings: **Outfit** (`--font-outfit`, `font-display`)
- Body / UI: **Manrope** (`--font-manrope`, `font-sans`)
- Load with `next/font/google` in `app/layout.tsx`. No `<link href="fonts.google.com">`.
- Descenders (y, g, j, p, q) in italic/display: leading >= 1.1 and a little `pb` so glyphs are not clipped.

## Shape

| Element | Token | Radius |
|---------|--------|--------|
| Buttons (brand) | `rounded-pill` | 999px |
| Inputs | `rounded-input` | 12px |
| Cards / images | `rounded-card` | 16px |

`modules/common/components/design-system/button.tsx` is always pill. Do not introduce a third radius family on marketing pages.

## Components

Under `modules/common/components/design-system/`: `button`, `container`, `section-heading`, `badge`, `divider`, `reveal`. Icons: `@medusajs/icons` only.

Checkout/account still import `Button` from `modules/common/components/ui` in several files. New **storefront marketing** CTAs should use the design-system button.

## Motion

- Reveals: opacity + `y`, stagger ~0.06s, `whileInView`
- CTA hover: `motion-safe:hover:-translate-y-px`
- Must honor `prefers-reduced-motion`
- Forbidden: scroll hijack, `window.addEventListener('scroll')` for animation, decorative scroll cues

## Layout locks (from the brief)

- Hero: title <= 2 lines, subcopy <= 20 words, CTA visible without scroll, top padding <= `pt-24`, few text elements
- Desktop nav: one row, height <= 80px
- No three equal-width card strips as a default, no eyebrow on every section, no zigzag repeating 3+ times, no version number in the footer
- User-visible copy: no em-dash / en-dash ([i18n and Copy](./i18n-and-copy.md))

## Images

MVP catalog/hero may use `picsum.photos` seeds. Always handle empty image arrays (product gallery already shows a muted tile). Enable `next/image` optimization. After catalog updates, delete `apps/storefront/.next` so force-cached lists are not stale.

## Anti-patterns

- Inter as the brand sans (this project chose Manrope + Outfit)
- Stripe-red or default Medusa purple as the primary CTA
- Shipping Admin into the storefront chrome
