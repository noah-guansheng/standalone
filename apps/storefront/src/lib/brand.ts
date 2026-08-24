/**
 * Brand constants for the storefront.
 *
 * "Velora" is a placeholder brand name (see prd.md Deferred Items); replace
 * these constants when the final name is decided. All site copy should
 * reference these instead of hardcoding the brand name.
 */
export const BRAND_NAME = "Velora"

export const BRAND_TAGLINE = "Intimate wellness, thoughtfully made."

export const BRAND_DESCRIPTION =
  "Body-safe intimate wellness essentials, designed with care and shipped with complete discretion."

/** Cookie written once a visitor confirms they are 18+ (kept for 12 months). */
export const AGE_GATE_COOKIE = "velora-age-verified"

export const AGE_GATE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365

/** Cookie that records the GDPR cookie-consent choice (R1.4). */
export const COOKIE_CONSENT_KEY = "velora-cookie-consent"

export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 365

/** Where under-age or unwilling visitors are sent. */
export const EXIT_URL = "https://www.google.com"

/** Neutral billing descriptor shown to customers at checkout and in policies. */
export const BILLING_DESCRIPTOR = "VLRA*WELLNESS"
