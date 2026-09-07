"use client"

import { useT } from "@lib/i18n/provider"
import { BILLING_DESCRIPTOR } from "@lib/brand"
import { FlyingBox, Receipt, ShieldCheck } from "@medusajs/icons"

/** Small trust block shown in the PDP buy column. */
const TrustHighlights = () => {
  const t = useT()

  const highlights = [
    {
      icon: FlyingBox,
      title: t("product.trustHighlights.trackedPackagingTitle"),
      body: t("product.trustHighlights.trackedPackagingBody"),
    },
    {
      icon: Receipt,
      title: t("product.trustHighlights.clearBillingTitle"),
      body: t("product.trustHighlights.clearBillingBody", {
        billingDescriptor: BILLING_DESCRIPTOR,
      }),
    },
    {
      icon: ShieldCheck,
      title: t("product.trustHighlights.vetInformedTitle"),
      body: t("product.trustHighlights.vetInformedBody"),
    },
  ]

  return (
    <div
      className="flex flex-col gap-4 rounded-card bg-surface-subtle p-5"
      data-testid="trust-highlights"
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

export default TrustHighlights
