/**
 * Live pet brand. User-visible copy interpolates these constants.
 */
export const BRAND_NAME = "The Happy Tail"

export const BRAND_TAGLINE = "Thoughtful care for dogs and cats."

export const BRAND_DESCRIPTION =
  "Food, toys, and everyday care for dogs and cats, chosen for simple routines and tracked delivery."

export const BRAND_DOMAIN = "thehappytail.shop"

/** Cookie that records the GDPR cookie-consent choice. */
export const COOKIE_CONSENT_KEY = "happytail-cookie-consent"

export const COOKIE_CONSENT_MAX_AGE = 60 * 60 * 24 * 365

/** Billing descriptor shown to customers at checkout and in policies. */
export const BILLING_DESCRIPTOR = "THT*PETCARE"

/** Public support inbox. Mail subdomain DNS is still pending. */
export const SUPPORT_EMAIL = "support@thehappytail.shop"

/** Selling / data-controller identity. Replace with the registered entity. */
export const LEGAL_ENTITY_NAME = "The Happy Tail Ltd."

export const LEGAL_ENTITY_ADDRESS = "Registered address to be confirmed"

/** Shown on Shipping until the live carrier is confirmed. */
export const SHIPPING_CARRIER = "our tracked courier partners"

export const FREE_SHIPPING_THRESHOLD = "€49"

export const WARRANTY_MONTHS = 12

/**
 * Featured collection handle in Medusa. Locked so it does not match
 * `/bestseller/i`. Display title is i18n `home.bestsellers.title`.
 */
export const FEATURED_COLLECTION_HANDLE = "rowan-picks"
