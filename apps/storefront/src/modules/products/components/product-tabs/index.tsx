"use client"

import { ArrowPath, ArrowUturnLeft, TruckFast } from "@medusajs/icons"
import { Divider } from "@modules/common/components/design-system"

import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

/**
 * Specifications and service details as grouped blocks instead of a hairline
 * table (design-system-brief 4.9). Sections with no data are omitted entirely.
 */
const ProductTabs = ({ product }: ProductTabsProps) => {
  const t = useT()
  const specs: { label: string; value: string }[] = []

  if (product.material) {
    specs.push({ label: t("product.tabs.material"), value: product.material })
  }

  if (product.type?.value) {
    specs.push({ label: t("product.tabs.type"), value: product.type.value })
  }

  if (product.origin_country) {
    specs.push({
      label: t("product.tabs.countryOfOrigin"),
      value: product.origin_country,
    })
  }

  if (product.weight) {
    specs.push({
      label: t("product.tabs.weight"),
      value: `${product.weight} g`,
    })
  }

  if (product.length && product.width && product.height) {
    specs.push({
      label: t("product.tabs.dimensions"),
      value: `${product.length} x ${product.width} x ${product.height}`,
    })
  }

  if (product.tags?.length) {
    specs.push({
      label: t("product.tabs.tags"),
      value: product.tags
        .map((tag) => tag.value)
        .filter(Boolean)
        .join(", "),
    })
  }

  return (
    <div className="flex w-full flex-col gap-6" data-testid="product-tabs">
      {specs.length > 0 && (
        <section
          aria-label={t("product.tabs.specifications")}
          className="rounded-card bg-surface-subtle p-5 small:p-6"
        >
          <h2 className="font-display text-base font-medium text-ink">
            {t("product.tabs.specifications")}
          </h2>
          <dl className="mt-4 grid grid-cols-1 gap-x-10 gap-y-4 xsmall:grid-cols-2">
            {specs.map((spec) => (
              <div key={spec.label}>
                <dt className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                  {spec.label}
                </dt>
                <dd className="mt-1 text-sm leading-6 text-ink">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <section
        aria-label={t("product.tabs.shippingAndReturns")}
        className="rounded-card bg-surface-subtle p-5 small:p-6"
      >
        <h2 className="font-display text-base font-medium text-ink">
          {t("product.tabs.shippingAndReturns")}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-y-5 small:grid-cols-3 small:gap-x-8">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-accent">
              <TruckFast />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t("product.tabs.fastDeliveryTitle")}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">
                {t("product.tabs.fastDeliveryBody")}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-accent">
              <ArrowPath />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t("product.tabs.simpleExchangesTitle")}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">
                {t("product.tabs.simpleExchangesBody")}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-accent">
              <ArrowUturnLeft />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">
                {t("product.tabs.easyReturnsTitle")}
              </p>
              <p className="mt-0.5 text-[13px] leading-5 text-ink-soft">
                {t("product.tabs.easyReturnsBody")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <Divider />
    </div>
  )
}

export default ProductTabs
