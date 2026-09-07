/**
 * Live adult brand. User-visible copy interpolates these constants.
 */
export const BRAND_NAME = "Xandria"

export const BRAND_TAGLINE = "Intimate wellness, thoughtfully made."

export const BRAND_DESCRIPTION =
  "Body-safe intimate wellness essentials, designed with care and shipped with complete discretion."

export const BRAND_DOMAIN = "shopxandria.com"

/** Cookie written once a visitor confirms they are 18+ (kept for 12 months). */
export const AGE_GATE_COOKIE = "xandria-age-verified"

export const AGE_GATE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Cookie that records the GDPR cookie-consent choice (R1.4). */
export const COOKIE_CONSENT_KEY = "xandria-cookie-consent"

export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 365

/** Where under-age or unwilling visitors are sent. */
export const EXIT_URL = "https://www.google.com"

/** Intended neutral billing descriptor for when a card PSP is wired (not configured yet). Do not assert this string in user-facing copy until statement_descriptor is live. */
export const BILLING_DESCRIPTOR = "XNDR*WELLNESS"

/** Public support inbox. Mail subdomain DNS is still pending. */
export const SUPPORT_EMAIL = "support@shopxandria.com"

/** Selling / data-controller identity. Replace with the registered entity. */
export const LEGAL_ENTITY_NAME = "Xandria Ltd."

export const LEGAL_ENTITY_ADDRESS = "Registered address to be confirmed"

/** Shown on Shipping until the live carrier is confirmed. */
export const SHIPPING_CARRIER = "our tracked courier partners"

export const FREE_SHIPPING_THRESHOLD = "€49"

export const WARRANTY_MONTHS = 12
