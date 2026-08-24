import { COOKIE_CONSENT_KEY } from "@lib/brand"
import { cookies } from "next/headers"
import CookieConsentBanner from "./banner"

/**
 * Server-side gate for the cookie notice: renders the banner only when the
 * visitor has not made a choice yet. Reading the cookie here keeps the SSR
 * markup identical to the first client render.
 */
export default async function CookieConsent() {
  const cookieStore = await cookies()

  if (cookieStore.get(COOKIE_CONSENT_KEY)?.value) {
    return null
  }

  return <CookieConsentBanner />
}
