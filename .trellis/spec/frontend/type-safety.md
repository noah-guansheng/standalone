# Type Safety

TypeScript conventions in `@dtc/storefront`.

## Overview

`strict: true`. Commerce payloads use `@medusajs/types` `HttpTypes`. i18n dictionaries are typed from the `en-US` object. No Zod on the storefront.

## Type Organization

| Types | Where |
|-------|--------|
| Store API entities | `HttpTypes.StoreProduct`, `StoreCart`, `StoreRegion`, `StorePaymentSession` |
| Locale | `Locale = "en-US"` in `lib/i18n/locales.ts` |
| Messages | `typeof enUS` in `lib/i18n/messages.ts`; extra locales must match that shape |
| Brand | string constants in `lib/brand.ts` |
| Payment map | `Record<string, { title: string; icon: React.JSX.Element }>` in `lib/constants.tsx` |
| Wishlist storage | `string[]` product ids |

Page params: `countryCode` from the dynamic segment. Do not type it as BCP-47 `en-US`; it is `dk` (demo) or another region country.

## Validation

Runtime checks are local, not a schema library:

- Age gate: integer DOB, not in the future, age >= 18 (`age-gate-form.tsx`). Cookie value is `YYYY-MM-DD` from **local** date parts (do not `toISOString()`, which can shift the day west of UTC).
- Wishlist JSON: `Array.isArray` and string ids; corrupt storage -> `[]`.
- `getLocaleForCountry`: unknown country -> `DEFAULT_LOCALE` (`en-US`).

SDK errors: `lib/util/medusa-error.ts` for cart mutations.

## Common Patterns

- `Translate = (key: string, values?: MessageValues) => string` with `{name}` interpolation.
- Missing dictionary key returns the key string (visible in UI) rather than throwing.
- `createTranslate(messages)` for RSC and provider.

`lib/i18n/messages.ts` uses a narrow `any` walk for dot-path lookup. Do not spread that pattern into data/cart code; keep it inside `translate()`.

## Forbidden Patterns

- `as any` on cart/product graphs to hide missing fields. Add the `fields` query string instead (`listProducts` already requests `+metadata`).
- Treating `order.subtotal` as items-only if you ever display totals from a custom fetch (backend email mapper already documents this trap).
- Typing provider ids without the `pp_` prefix (`pp_mock` is the Store API value).
