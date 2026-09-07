# Component Guidelines

How storefront UI is built.

## Overview

Default to React Server Components. Add `"use client"` only for interactivity (checkout steps, age-gate form, cookie banner, wishlist toggle, cart drawer).

Copy: `getT()` in RSC, `useT()` in client. See [i18n and Copy](./i18n-and-copy.md). Visual tokens: [Design System](./design-system.md).

## Component Structure

- Server component: `const t = await getT()` then render.
- Client: `const t = useT()`; must sit under `I18nProvider` (`app/[countryCode]/layout.tsx`).
- Brand constants (`BRAND_NAME`, `BILLING_DESCRIPTOR`) from `@lib/brand`, interpolated into dictionary strings when needed (`t("layout.ageGate.description", { brand: BRAND_NAME })`).

Keep files focused. Payment providers get their own container (`mock-container.tsx`) rather than growing a Stripe-only tree.

## Props Conventions

- Prefer `HttpTypes.StoreProduct`, `HttpTypes.StoreCart` from `@medusajs/types`.
- Country is `countryCode: string` on data helpers and pages.
- `paymentInfoMap` titles are **dictionary keys** under `checkout.payment.paymentTitles`, not raw English.

## Styling Patterns

Tailwind 3 with tokens from `tailwind.config.js`: `bg-surface`, `text-ink`, `text-ink-soft`, `border-hairline`, `bg-accent`, `text-accent-ink`, `rounded-card` (16px), `rounded-input` (12px), `rounded-pill` (buttons).

Fonts: `font-display` (Outfit) for headings, default sans (Manrope) for body. CSS variables `--font-outfit` / `--font-manrope` from `next/font/google` in `app/layout.tsx`. Do not add a Google Fonts `<link>`.

`darkMode: "class"` is set for the preset but the product is **light-only**. Do not add a dark theme or invert large sections.

Motion: `motion-safe:` variants; respect reduced motion (`design-system/reveal.tsx`). No `window` scroll listeners for animation.

Images: `next/image` with optimization **on** (`next.config.js` `images` formats avif/webp). Do not set `unoptimized` for catalog photos. Remote hosts: localhost, picsum, S3, `*.up.railway.app`, `*.railway.app`, `*.vercel.app`, plus hostname of `NEXT_PUBLIC_MEDUSA_BACKEND_URL`.

Listing filters (`modules/store/components/refinement-list`): sticky below the nav on `small:` (`top-24`). Put `overflow-y-auto` on an **inner** wrapper, not the sticky `aside` (overflow on the sticky node disables sticking in Chromium). Cap the inner max-height to the viewport minus nav. Do not pin the full filter stack on mobile; it would cover the product grid. Same sticky offset as cart summary / PDP gallery.

## Accessibility

- Age gate: `role="dialog"` `aria-modal` `aria-label` from i18n.
- Cookie banner: `role="region"` + labelled accept control.
- Form labels on age-gate selects; errors use `role="alert"`.
- Contrast: primary CTA `bg-accent` / `text-accent-ink` (brief requires >= 4.5:1). Functional red `error` `#B42318`.

## Common Mistakes

- Hardcoding English in JSX (`"Add to cart"`). Put it in `messages/*.ts`.
- Em-dash (`—`) or en-dash (`–`) in user-visible copy. Use a hyphen or rephrase.
- Wrapping mock checkout in Stripe `Elements` and throwing when the publishable key is missing. `PaymentWrapper` must render children without Stripe when the session is `pp_mock`.
- Using `next/image` with a host not in `remotePatterns`.
- Adding Admin links in the footer. Admin is backend `/app`.
