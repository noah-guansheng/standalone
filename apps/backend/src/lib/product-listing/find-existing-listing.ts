import { MedusaError } from "@medusajs/framework/utils"

import { listingHandleForOfferId } from "./map-dropship-listing"

export type ExistingListing = {
  id: string
  handle: string
  status: string
  external_id?: string | null
  metadata?: Record<string, unknown> | null
  variants?: { id: string; sku?: string | null }[]
}

export function isSameOffer(product: ExistingListing, offerId: string): boolean {
  if (product.external_id === offerId) {
    return true
  }
  if (product.metadata?.offer_id === offerId) {
    return true
  }
  return product.handle === listingHandleForOfferId(offerId)
}

export function assertDraftListing(status: string, offerId: string): void {
  if (status.toLowerCase() === "draft") {
    return
  }
  throw new MedusaError(
    MedusaError.Types.NOT_ALLOWED,
    `Offer ${offerId} is already ${status}. Ingest cannot change a live product.`
  )
}

export function attachVariantIds<
  T extends { sku?: string; options?: Record<string, string> }
>(
  mappedVariants: T[],
  existing: { id: string; sku?: string | null }[]
): (T & { id?: string })[] {
  const remaining = [...existing]
  return mappedVariants.map((variant) => {
    let found: { id: string; sku?: string | null } | undefined
    if (variant.sku) {
      const index = remaining.findIndex((item) => item.sku === variant.sku)
      if (index >= 0) {
        found = remaining.splice(index, 1)[0]
      }
    }
    if (!found && remaining.length) {
      found = remaining.shift()
    }
    return found ? { ...variant, id: found.id } : variant
  })
}

export function listingLookupHandles(
  offerId: string,
  mappedHandle: string
): string[] {
  return [...new Set([listingHandleForOfferId(offerId), mappedHandle])]
}
