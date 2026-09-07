export const COOKIE_CONSENT_ESSENTIAL = "essential"
export const COOKIE_CONSENT_MARKETING = "marketing"
export const CONSENT_CHANGED_EVENT = "storefront-consent-changed"

export type CookieConsentChoice = "essential" | "marketing"

export function parseConsentValue(
  value?: string | null
): CookieConsentChoice | null {
  if (value === COOKIE_CONSENT_MARKETING) {
    return "marketing"
  }
  if (value === COOKIE_CONSENT_ESSENTIAL || value === "accepted") {
    return "essential"
  }
  return null
}

export function readConsentCookie(cookieName: string): CookieConsentChoice | null {
  if (typeof document === "undefined") {
    return null
  }
  const prefix = `${cookieName}=`
  const raw = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(prefix))
  if (!raw) {
    return null
  }
  return parseConsentValue(decodeURIComponent(raw.slice(prefix.length)))
}
