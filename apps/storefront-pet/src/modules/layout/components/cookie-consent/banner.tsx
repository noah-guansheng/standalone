"use client"

import { COOKIE_CONSENT_KEY, COOKIE_CONSENT_MAX_AGE } from "@lib/brand"
import { useT } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useState } from "react"

/**
 * GDPR cookie notice. The store only sets essential cookies (cart session),
 * so the banner asks for acknowledgment rather than offering tracking opt-ins.
 * than offering tracking opt-ins. It is only mounted by the server wrapper
 * when no choice cookie exists, so the initial client render matches the
 * server markup (no hydration mismatch).
 */
export default function CookieConsentBanner() {
  const t = useT()
  const [visible, setVisible] = useState(true)

  const accept = () => {
    document.cookie = `${COOKIE_CONSENT_KEY}=accepted; path=/; max-age=${COOKIE_CONSENT_MAX_AGE}; SameSite=Lax`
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
        <Button
          onClick={accept}
          size="small"
          className="shrink-0"
          data-testid="cookie-consent-accept"
        >
          {t("layout.cookieConsent.accept")}
        </Button>
      </div>
    </div>
  )
}
