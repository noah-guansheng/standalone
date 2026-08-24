"use client"

import { useT } from "@lib/i18n/provider"
import { BILLING_DESCRIPTOR } from "@lib/brand"
import { FlyingBox, Receipt, ShieldCheck } from "@medusajs/icons"

/** Small privacy trust block shown in the PDP buy column. */
const PrivacyHighlights = () => {
  const t = useT()

  const highlights = [
    {
      icon: FlyingBox,
      title: t("product.privacyHighlights.discreetPackagingTitle"),
      body: t("product.privacyHighlights.discreetPackagingBody"),
    },
    {
      icon: Receipt,
      title: t("product.privacyHighlights.neutralBillingTitle"),
      body: t("product.privacyHighlights.neutralBillingBody", {
        billingDescriptor: BILLING_DESCRIPTOR,
      }),
    },
    {
      icon: ShieldCheck,
      title: t("product.privacyHighlights.bodySafeTitle"),
      body: t("product.privacyHighlights.bodySafeBody"),
    },
  ]

  return (
    <div
      className="flex flex-col gap-4 rounded-card bg-surface-subtle p-5"
      data-testid="privacy-highlights"
    >
      {highlights.map(({ icon: Icon, title, body }) => (
        <div key={title} className="flex items-start gap-3">
          <span className="mt-0.5 text-accent">
            <Icon />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">{title}</p>
            <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">
              {body}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}

export default PrivacyHighlights
