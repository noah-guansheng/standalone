import { HttpTypes } from "@medusajs/types"

export type OfferAvailability = "InStock" | "OutOfStock" | "PreOrder"

type StockVariant = Pick<
  HttpTypes.StoreProductVariant,
  "manage_inventory" | "allow_backorder" | "inventory_quantity"
>

/**
 * Matches the PDP add-to-cart rules in product-actions so JSON-LD
 * availability cannot disagree with the buy button.
 */
export function isVariantPurchasable(variant?: StockVariant | null): boolean {
  if (!variant) {
    return false
  }
  if (!variant.manage_inventory) {
    return true
  }
  if (variant.allow_backorder) {
    return true
  }
  return (variant.inventory_quantity || 0) > 0
}

export function productOfferAvailability(
  product: Pick<HttpTypes.StoreProduct, "variants">
): OfferAvailability {
  const variants = product.variants ?? []
  const hasOnHand = variants.some((variant) => {
    if (!variant?.manage_inventory) {
      return true
    }
    return (variant.inventory_quantity || 0) > 0
  })
  if (hasOnHand) {
    return "InStock"
  }
  if (variants.some((variant) => variant?.allow_backorder)) {
    return "PreOrder"
  }
  return "OutOfStock"
}
