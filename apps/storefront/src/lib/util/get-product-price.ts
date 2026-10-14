import { HttpTypes } from "@medusajs/types"
import { getPercentageDiff } from "./get-percentage-diff"
import { convertToLocale } from "./money"
import { isVariantPurchasable } from "./product-availability"

const variantAmount = (
  variant?: HttpTypes.StoreProductVariant | null
): number | null => {
  const amount = variant?.calculated_price?.calculated_amount
  return typeof amount === "number" ? amount : null
}

const pricedVariants = (product: HttpTypes.StoreProduct) =>
  (product.variants ?? []).filter((variant) => variantAmount(variant) != null)

/**
 * First variant the PDP buy box will select (purchasable + priced),
 * otherwise the cheapest priced variant. List / Featured cards must use
 * this same pick so the amount cannot drift from the PDP.
 */
export const getDefaultPricedVariant = (
  product: HttpTypes.StoreProduct
): HttpTypes.StoreProductVariant | undefined => {
  const variants = pricedVariants(product)
  if (!variants.length) {
    return undefined
  }

  const purchasable = variants.find((variant) => isVariantPurchasable(variant))
  if (purchasable) {
    return purchasable
  }

  return [...variants].sort(
    (a, b) => (variantAmount(a) ?? 0) - (variantAmount(b) ?? 0)
  )[0]
}

export const getPricesForVariant = (
  variant?: HttpTypes.StoreProductVariant | null
) => {
  const calculatedAmount = variant?.calculated_price?.calculated_amount
  const originalAmount = variant?.calculated_price?.original_amount
  const currencyCode = variant?.calculated_price?.currency_code
  const priceListType =
    variant?.calculated_price?.calculated_price?.price_list_type

  // Default Medusa prices send price_list_type: null. That is not a missing
  // price; requiring it dropped every regular SKU and left cards blank or
  // bound to a neighboring sale row.
  if (calculatedAmount == null || !currencyCode) {
    return null
  }

  const original = originalAmount == null ? calculatedAmount : originalAmount

  return {
    calculated_price_number: calculatedAmount,
    calculated_price: convertToLocale({
      amount: calculatedAmount,
      currency_code: currencyCode,
    }),
    original_price_number: original,
    original_price: convertToLocale({
      amount: original,
      currency_code: currencyCode,
    }),
    currency_code: currencyCode,
    price_type: priceListType ?? "default",
    percentage_diff: getPercentageDiff(original, calculatedAmount),
  }
}

export function getProductPrice({
  product,
  variantId,
}: {
  product: HttpTypes.StoreProduct
  variantId?: string
}) {
  if (!product || !product.id) {
    throw new Error("No product provided")
  }

  const cheapestPrice = () => {
    if (!product.variants?.length) {
      return null
    }

    const cheapestVariant = [...pricedVariants(product)].sort((a, b) => {
      return (variantAmount(a) ?? 0) - (variantAmount(b) ?? 0)
    })[0]

    return getPricesForVariant(cheapestVariant)
  }

  const defaultPrice = () => getPricesForVariant(getDefaultPricedVariant(product))

  const variantPrice = () => {
    if (!product || !variantId) {
      return null
    }

    const variant = product.variants?.find(
      (v) => v.id === variantId || v.sku === variantId
    )

    if (!variant) {
      return null
    }

    return getPricesForVariant(variant)
  }

  return {
    product,
    cheapestPrice: cheapestPrice(),
    defaultPrice: defaultPrice(),
    variantPrice: variantPrice(),
  }
}
