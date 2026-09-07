/**
 * Locale registry.
 *
 * The storefront routes on Medusa region country codes (`/[countryCode]`).
 * Each country code maps to a UI locale. Adding a market = adding a mapping
 * here and a message dictionary; nothing else changes (R6.3 / AC6).
 */

export type Locale = "en-US"

export const DEFAULT_LOCALE: Locale = "en-US"

/** Europe seed countries all serve English copy. */
const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  dk: "en-US",
  gb: "en-US",
  de: "en-US",
  se: "en-US",
  fr: "en-US",
  es: "en-US",
  it: "en-US",
}

const LOCALE_BCP47: Record<Locale, string> = {
  "en-US": "en-US",
}

export function getLocaleForCountry(countryCode?: string): Locale {
  if (!countryCode) {
    return DEFAULT_LOCALE
  }
  return COUNTRY_TO_LOCALE[countryCode.toLowerCase()] ?? DEFAULT_LOCALE
}

/** BCP-47 tag for the `<html lang>` attribute and Intl formatting. */
export function getHtmlLang(locale: Locale): string {
  return LOCALE_BCP47[locale] ?? "en"
}
