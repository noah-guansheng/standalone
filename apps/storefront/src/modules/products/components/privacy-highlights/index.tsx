"use client"

import { useT } from "@lib/i18n/provider"
import { FlyingBox, Receipt, ShieldCheck } from "@medusajs/icons"

/** Small privacy trust block shown in the PDP buy column. */
const PrivacyHighlights = ({
  hideBodySafe = false,
}: {
  /** Hide the "Body-safe materials" item for products it does not apply to (e.g. paper packaging). */
  hideBodySafe?: boolean
}) => {
  const t = useT()

  const highlights = [
    {
      key: "discreet",
      icon: FlyingBox,
      title: t("product.privacyHighlights.discreetPackagingTitle"),
      body: t("product.privacyHighlights.discreetPackagingBody"),
    },
    {
      key: "billing",
      icon: Receipt,
      title: t("product.privacyHighlights.neutralBillingTitle"),
      body: t("product.privacyHighlights.neutralBillingBody"),
    },
    {
      key: "bodySafe",
      icon: ShieldCheck,
      title: t("product.privacyHighlights.bodySafeTitle"),
      body: t("product.privacyHighlights.bodySafeBody"),
    },
  ].filter(({ key }) => !(hideBodySafe && key === "bodySafe"))

  return (
    <div
      className="flex flex-col gap-4 rounded-card bg-surface-subtle p-5"
      data-testid="privacy-highlights"
    >
      {highlights.map(({ key, icon: Icon, title, body }) => (
        <div key={key} className="flex items-start gap-3">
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
