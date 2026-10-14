"use client"

import { clx } from "@modules/common/components/ui"

import { useT } from "@lib/i18n/provider"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"

export default function ProductPrice({
  product,
  variant,
}: {
  product: HttpTypes.StoreProduct
  variant?: HttpTypes.StoreProductVariant
}) {
  const t = useT()
  const { defaultPrice, variantPrice } = getProductPrice({
    product,
    variantId: variant?.id,
  })

  const selectedPrice = variant ? variantPrice : defaultPrice

  if (!selectedPrice) {
    return (
      <div className="block w-32 h-9 bg-surface-subtle animate-pulse rounded-soft" />
    )
  }

  return (
    <div className="flex flex-col text-ink">
      <span
        className={clx("font-display text-2xl font-medium", {
          "text-accent": selectedPrice.price_type === "sale",
        })}
      >
        {!variant && `${t("product.price.from")} `}
        <span
          data-testid="product-price"
          data-value={selectedPrice.calculated_price_number}
          data-product-handle={product.handle}
        >
          {selectedPrice.calculated_price}
        </span>
      </span>
      {selectedPrice.price_type === "sale" && (
        <div className="flex items-center gap-2 text-sm">
          <span className="text-ink-faint">{t("product.price.original")}</span>
          <span
            className="text-ink-faint line-through"
            data-testid="original-product-price"
            data-value={selectedPrice.original_price_number}
          >
            {selectedPrice.original_price}
          </span>
          <span className="rounded-pill bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent-deep">
            {t("product.price.save", {
              percent: selectedPrice.percentage_diff,
            })}
          </span>
        </div>
      )}
    </div>
  )
}
