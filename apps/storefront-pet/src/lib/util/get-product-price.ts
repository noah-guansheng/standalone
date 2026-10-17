import type { HttpTypes } from "@medusajs/types"
import { getPercentageDiff } from "./get-percentage-diff"
import { convertToLocale } from "./money"

export const getPricesForVariant = (
  variant?: HttpTypes.StoreProductVariant | null
) => {
  const calculatedAmount = variant?.calculated_price?.calculated_amount
  const originalAmount = variant?.calculated_price?.original_amount
  const currencyCode = variant?.calculated_price?.currency_code
  const priceListType =
    variant?.calculated_price?.calculated_price?.price_list_type

  // Default region prices have amount + currency with price_list_type null.
  // Requiring a list type hides PDP/list prices; cart still shows line items.
  if (calculatedAmount == null || !currencyCode) {
    return null
  }

  const original = originalAmount ?? calculatedAmount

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
    price_type: priceListType ?? "",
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
    if (!product || !product.variants?.length) {
      return null
    }

    const cheapestVariant = product.variants
      .filter((v) => v.calculated_price?.calculated_amount != null)
      .sort((a, b) => {
        return (
          (a.calculated_price?.calculated_amount ?? 0) -
          (b.calculated_price?.calculated_amount ?? 0)
        )
      })[0]

    return getPricesForVariant(cheapestVariant)
  }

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
    variantPrice: variantPrice(),
  }
}
