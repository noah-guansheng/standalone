"use client"

import {
  CONSENT_CHANGED_EVENT,
  COOKIE_CONSENT_ESSENTIAL,
  COOKIE_CONSENT_MARKETING,
  type CookieConsentChoice,
} from "@lib/analytics/consent"
import { COOKIE_CONSENT_KEY, COOKIE_CONSENT_MAX_AGE } from "@lib/brand"
import { useT } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useState } from "react"

/**
 * GDPR cookie notice with Consent Mode v2 choices. Marketing scripts load
 * only after `marketing`. The legacy cookie value `accepted` is treated as
 * essential-only by analytics/consent.ts.
 */
export default function CookieConsentBanner() {
  const t = useT()
  const [visible, setVisible] = useState(true)

  const choose = (choice: CookieConsentChoice) => {
    document.cookie = `${COOKIE_CONSENT_KEY}=${choice}; path=/; max-age=${COOKIE_CONSENT_MAX_AGE}; SameSite=Lax`
    window.dispatchEvent(new Event(CONSENT_CHANGED_EVENT))
    setVisible(false)
  }

  if (!visible) {
    return null
  }

  return (
    <div
      role="region"
      aria-label={t("layout.cookieConsent.ariaLabel")}
      className="fixed inset-x-0 bottom-0 z-[90] p-4 small:p-6"
      data-testid="cookie-consent-banner"
    >
      <div className="mx-auto flex max-w-content flex-col gap-4 rounded-card border border-hairline bg-surface-elevated p-5 shadow-overlay small:flex-row small:items-center small:justify-between small:gap-8">
        <p className="text-sm leading-6 text-ink-soft">
          {t("layout.cookieConsent.message")}{" "}
          <LocalizedClientLink
            href="/privacy-policy"
            className="text-accent underline underline-offset-2 hover:text-accent-deep"
          >
            {t("layout.cookieConsent.privacyPolicy")}
          </LocalizedClientLink>
        </p>
        <div className="flex shrink-0 flex-col gap-2 small:flex-row">
          <Button
            onClick={() => choose(COOKIE_CONSENT_ESSENTIAL)}
            size="small"
            variant="secondary"
            data-testid="cookie-consent-essential"
          >
            {t("layout.cookieConsent.acceptEssential")}
          </Button>
          <Button
            onClick={() => choose(COOKIE_CONSENT_MARKETING)}
            size="small"
            data-testid="cookie-consent-accept"
          >
            {t("layout.cookieConsent.acceptMarketing")}
          </Button>
        </div>
      </div>
    </div>
  )
}
