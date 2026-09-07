import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { isAgeVerified } from "@lib/util/age-gate"
import AgeGate from "@modules/layout/components/age-gate"
import CookieConsent from "@modules/layout/components/cookie-consent"
import SupportChat from "@modules/layout/components/support-chat"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ChevronDown } from "@medusajs/icons"

export default async function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const t = await getT()
  const verified = await isAgeVerified()

  if (!verified) {
    return <AgeGate />
  }

  return (
    <div className="w-full bg-surface relative small:min-h-screen">
      <div className="h-16 bg-surface border-b border-hairline">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="text-small-semi flex items-center gap-x-2 flex-1 basis-0 text-ink-soft hover:text-ink transition-colors"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" width={16} height={16} />
            <span className="mt-px hidden small:block txt-compact-plus">
              {t("layout.checkoutLayout.backToShoppingCart")}
            </span>
            <span className="mt-px block small:hidden txt-compact-plus">
              {t("layout.checkoutLayout.back")}
            </span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="font-display text-xl font-semibold tracking-tight text-ink hover:text-accent transition-colors"
            data-testid="store-link"
          >
            {BRAND_NAME}
          </LocalizedClientLink>
          <div className="flex-1 basis-0" />
        </nav>
      </div>
      <div className="relative" data-testid="checkout-container">{children}</div>
      <CookieConsent />
      <SupportChat />
    </div>
  )
}
