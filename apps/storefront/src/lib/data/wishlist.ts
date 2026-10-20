"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { CATALOG_FETCH_CACHE, STORE_PRODUCT_FIELDS } from "./catalog-cache"
import { getAuthHeaders, getCacheOptions } from "./cookies"
import { toPublicProduct } from "@lib/util/public-catalog"
import { getRegion } from "./regions"

/**
 * Fetches products for the browser-local wishlist. The ids come from
 * localStorage, so they may reference products that no longer exist; the
 * endpoint simply ignores unknown ids.
 */
export const listProductsByIds = async ({
  ids,
  countryCode,
}: {
  ids: string[]
  countryCode: string
}): Promise<{
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion | null
}> => {
  if (!ids.length) {
    return { products: [], region: null }
  }

  const region = await getRegion(countryCode)

  if (!region) {
    return { products: [], region: null }
  }

  const headers = {
    ...(await getAuthHeaders()),
  }

  const next = {
    ...(await getCacheOptions("products")),
  }

  const { products } = await sdk.client.fetch<{
    products: HttpTypes.StoreProduct[]
    count: number
  }>(`/store/products`, {
    method: "GET",
    query: {
      id: ids,
      limit: ids.length,
      region_id: region.id,
      fields: STORE_PRODUCT_FIELDS,
    },
    headers,
    next,
    cache: CATALOG_FETCH_CACHE,
  })

  return { products: (products ?? []).map(toPublicProduct), region }
}
