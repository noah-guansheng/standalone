import "server-only"

import { headers } from "next/headers"

import { COUNTRY_HEADER } from "./constants"
import {
  DEFAULT_LOCALE,
  Locale,
  getLocaleForCountry,
} from "./locales"
import {
  Messages,
  Translate,
  createTranslate,
  getMessages,
} from "./messages"

/**
 * Country code of the current request, as resolved by middleware. Falls back
 * to undefined (-> DEFAULT_LOCALE) outside of request scope (e.g. during
 * static prerender of metadata routes).
 */
export async function getCurrentCountryCode(): Promise<string | undefined> {
  try {
    const headerList = await headers()
    return headerList.get(COUNTRY_HEADER) ?? undefined
  } catch {
    return undefined
  }
}

export async function getCurrentLocale(): Promise<Locale> {
  const countryCode = await getCurrentCountryCode()
  return countryCode ? getLocaleForCountry(countryCode) : DEFAULT_LOCALE
}

export async function getServerMessages(): Promise<Messages> {
  return getMessages(await getCurrentLocale())
}

/**
 * Server-side translation accessor for RSC. Usage:
 *   const t = await getT()
 *   t("layout.nav.cart")
 */
export async function getT(): Promise<Translate> {
  return createTranslate(await getServerMessages())
}

/** Non-request-bound translator (defaults locale), for build-time contexts. */
export function getDefaultT(): Translate {
  return createTranslate(getMessages(DEFAULT_LOCALE))
}
