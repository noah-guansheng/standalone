"use client"

import { addToCart } from "@lib/data/cart"
import { useIntersection } from "@lib/hooks/use-in-view"
import { useT } from "@lib/i18n/provider"
import { trackAddToCart } from "@lib/analytics/data-layer"
import { isVariantPurchasable } from "@lib/util/product-availability"
import { getPricesForVariant } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import Divider from "@modules/common/components/divider"
import OptionSelect from "@modules/products/components/product-actions/option-select"
import WishlistToggle from "@modules/wishlist/components/wishlist-toggle"
import { isEqual } from "lodash"
import { useParams, usePathname, useSearchParams } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"
import ProductPrice from "../product-price"
import MobileActions from "./mobile-actions"
import { useRouter } from "next/navigation"

type ProductActionsProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  disabled?: boolean
}

const optionsAsKeymap = (
  variantOptions: HttpTypes.StoreProductVariant["options"]
) => {
  return variantOptions?.reduce((acc: Record<string, string>, varopt) => {
    if (varopt.option_id) acc[varopt.option_id] = varopt.value
    return acc
  }, {})
}

function firstPurchasableOptions(
  product: HttpTypes.StoreProduct
): Record<string, string | undefined> {
  if (!product.variants?.length) {
    return {}
  }
  const ready =
    product.variants.find((variant) => isVariantPurchasable(variant)) ??
    product.variants[0]
  return optionsAsKeymap(ready.options) ?? {}
}

export default function ProductActions({
  product,
  disabled,
}: ProductActionsProps) {
  const t = useT()
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [options, setOptions] = useState<Record<string, string | undefined>>(
    () => firstPurchasableOptions(product)
  )
  const [quantity, setQuantity] = useState(1)
  const [isAdding, setIsAdding] = useState(false)
  const countryCode = useParams().countryCode as string

  // Keep the first purchasable variant selected if the product payload
  // arrives empty on the first render, then hydrates with variants.
  useEffect(() => {
    if (!product.variants?.length) {
      return
    }
    setOptions((current) => {
      if (Object.keys(current).length) {
        return current
      }
      return firstPurchasableOptions(product)
    })
  }, [product])

  const selectedVariant = useMemo(() => {
    if (!product.variants || product.variants.length === 0) {
      return
    }

    return product.variants.find((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  // update the options when a variant is selected
  const setOptionValue = (optionId: string, value: string) => {
    setOptions((prev) => ({
      ...prev,
      [optionId]: value,
    }))
  }

  //check if the selected options produce a valid variant
  const isValidVariant = useMemo(() => {
    return product.variants?.some((v) => {
      const variantOptions = optionsAsKeymap(v.options)
      return isEqual(variantOptions, options)
    })
  }, [product.variants, options])

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    const value = isValidVariant ? selectedVariant?.id : null

    if (params.get("v_id") === value) {
      return
    }

    if (value) {
      params.set("v_id", value)
    } else {
      params.delete("v_id")
    }

    router.replace(pathname + "?" + params.toString())
  }, [selectedVariant, isValidVariant, router, pathname, searchParams])

  // check if the selected variant is in stock
  const inStock = useMemo(
    () => isVariantPurchasable(selectedVariant),
    [selectedVariant]
  )

  const actionsRef = useRef<HTMLDivElement>(null)

  const inView = useIntersection(actionsRef, "0px")

  // add the selected variant to the cart
  const handleAddToCart = async () => {
    if (!selectedVariant?.id) return null

    setIsAdding(true)

    try {
      await addToCart({
        variantId: selectedVariant.id,
        quantity,
        countryCode,
      })
      const price = getPricesForVariant(selectedVariant)
      trackAddToCart({
        itemId: selectedVariant.id,
        itemName: product.title ?? undefined,
        value: price ? price.calculated_price_number * quantity : undefined,
        currency: price?.currency_code,
      })
    } finally {
      setIsAdding(false)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-y-6" ref={actionsRef}>
        <div>
          {(product.variants?.length ?? 0) > 1 && (
            <div className="flex flex-col gap-y-4">
              {(product.options || []).map((option) => {
                return (
                  <div key={option.id}>
                    <OptionSelect
                      option={option}
                      current={options[option.id]}
                      updateOption={setOptionValue}
                      title={option.title ?? ""}
                      data-testid="product-options"
                      disabled={!!disabled || isAdding}
                    />
                  </div>
                )
              })}
              <Divider />
            </div>
          )}
        </div>

        <ProductPrice product={product} variant={selectedVariant} />

        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-ink">
            {t("product.actions.quantity")}
          </span>
          <div className="flex items-center rounded-pill border border-hairline bg-surface-elevated">
            <button
              type="button"
              aria-label={t("product.actions.decreaseQuantity")}
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!!disabled || quantity <= 1 || isAdding}
              className="flex h-10 w-10 items-center justify-center rounded-pill text-lg text-ink-soft transition-colors hover:text-ink disabled:opacity-40"
              data-testid="quantity-decrease"
            >
              -
            </button>
            <span
              className="w-8 text-center text-sm font-semibold text-ink"
              data-testid="quantity-value"
            >
              {quantity}
            </span>
            <button
              type="button"
              aria-label={t("product.actions.increaseQuantity")}
              onClick={() => setQuantity((q) => Math.min(10, q + 1))}
              disabled={!!disabled || quantity >= 10 || isAdding}
              className="flex h-10 w-10 items-center justify-center rounded-pill text-lg text-ink-soft transition-colors hover:text-ink disabled:opacity-40"
              data-testid="quantity-increase"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex w-full items-center gap-3">
          <Button
            onClick={handleAddToCart}
            disabled={
              !inStock ||
              !selectedVariant ||
              !!disabled ||
              isAdding ||
              !isValidVariant
            }
            variant="primary"
            className="h-12 flex-1"
            isLoading={isAdding}
            data-testid="add-product-button"
          >
            {!selectedVariant || !isValidVariant
              ? t("product.actions.selectOptions")
              : !inStock
              ? t("product.actions.outOfStock")
              : t("product.actions.addToCart")}
          </Button>
          <WishlistToggle productId={product.id} />
        </div>
        <MobileActions
          product={product}
          variant={selectedVariant}
          options={options}
          updateOptions={setOptionValue}
          inStock={inStock}
          handleAddToCart={handleAddToCart}
          isAdding={isAdding}
          show={!inView}
          optionsDisabled={!!disabled || isAdding}
        />
      </div>
    </>
  )
}
