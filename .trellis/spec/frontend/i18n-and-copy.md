# i18n and Copy

User-visible text goes through `src/lib/i18n/`. Routing is `[countryCode]`, mapped to a UI locale.

## When this applies

Any new string, page title, aria-label, checkout label, or extra market.

## Routing vs locale

Middleware resolves Medusa region country codes. Header `x-storefront-country` (`lib/i18n/constants.ts` `COUNTRY_HEADER`).

Order: URL country (if it is a seeded region country) -> platform geo headers (`cf-ipcountry`, `x-vercel-ip-country`, CloudFront, Fastly) -> cookie `_medusa_geo_country` -> IP lookup (`ipwho.is`, development may use this machine's public IP) -> `NEXT_PUBLIC_DEFAULT_REGION` (`dk`).

Seeded Europe countries: `gb`, `de`, `dk`, `se`, `fr`, `es`, `it`. An IP in China or the US is not in that list, so the storefront still opens `/dk`. Do not add a CN/US path until Admin has a matching region country.

```
countryCode (dk|de|...) -> getLocaleForCountry -> Locale "en-US" -> dictionary
```

`COUNTRY_TO_LOCALE` in `locales.ts` maps the Europe seed countries to `en-US`. Unknown country -> `DEFAULT_LOCALE`. HTML `lang` from `getHtmlLang`.

PRD/design mention `[locale]` and next-intl. **This repo does not use next-intl** and does not have `app/[locale]/`. Add a market by mapping a country code and adding a dictionary typed as `typeof enUS`. Components stay unchanged (AC6).

## Accessors

| Context | API | File |
|---------|-----|------|
| RSC / pages | `const t = await getT()` | `lib/i18n/server.ts` (`server-only`) |
| Client | `const t = useT()` | `lib/i18n/provider.tsx` |
| Build-time metadata without request | `getDefaultT()` | `server.ts` |

`I18nProvider` wraps `[countryCode]/layout.tsx`. `useI18n` throws outside the provider.

Keys are dot paths: `t("layout.nav.cart")`, `t("checkout.payment.mockConfirmPayment")`. Interpolation: `t("layout.ageGate.description", { brand: BRAND_NAME })`.

## Dictionary files

`messages/en-US.ts` composes: `layout`, `home`, `store`, `product`, `cart`, `checkout`, `order`, `account`, `pages`, `common`. Add a key in the domain file, not as a one-off string in JSX.

## Copy rules

- **No em-dash or en-dash** in user-visible strings (`—`, `–`). Use a hyphen or two sentences. (Design-system brief lock.)
- Wellness, restrained, not explicit. Payment/ad review depends on this.
- Brand names live in each app's `BRAND_NAME` (**Xandria** / **The Happy Tail**). When operations rename a brand, change that app's `lib/brand.ts` and dictionary interpolations, not scattered literals.
- Billing descriptor shown to customers comes from that app's `BILLING_DESCRIPTOR` (`XNDR*WELLNESS` or `THT*PETCARE`).
- The Happy Tail copy is family-safe pet care. Do not reuse intimate-wellness or 18+ strings on the pet site.
- Age gate, cookie banner, wishlist empty states, 404: all keyed under `layout.*` / `common.*`.

## Checkout copy

`paymentInfoMap` `title` values are keys under `checkout.payment.paymentTitles` (`creditCard`, `mockGateway`, `manualPayment`, `crypto`, ...). Resolve with `t(\`checkout.payment.paymentTitles.${titleKey}\`)`.

## Anti-patterns

- `app/[locale]/en-US/...` dual routing.
- Defaulting missing translations to English literals inside the component instead of adding the dictionary key (the helper already returns the key).
- Putting policy prose only in MDX outside i18n; static pages (`about`, `faq`, `privacy-policy`, ...) use `pages` messages and `prose-layout`.
