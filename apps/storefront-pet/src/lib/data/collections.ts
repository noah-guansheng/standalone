"use server"

import { FEATURED_COLLECTION_HANDLE } from "@lib/brand"
import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { CATALOG_FETCH_CACHE } from "./catalog-cache"
import { getCacheOptions } from "./cookies"

/**
 * Store `/store/collections` is not sales-channel scoped. Keep the Rowan
 * picks collection (and any collection tagged `metadata.channel === "pet"`).
 */
function isPetStorefrontCollection(collection: HttpTypes.StoreCollection) {
  return (
    collection.handle === FEATURED_COLLECTION_HANDLE ||
    collection.metadata?.channel === "pet"
  )
}

function withCollectionMetadataFields(fields?: string) {
  if (!fields) {
    return "id, handle, title, metadata"
  }
  if (/(^|[,\s])metadata([,\s]|$)/.test(fields)) {
    return fields
  }
  return `${fields}, metadata`
}

export const retrieveCollection = async (id: string) => {
  const next = {
    ...(await getCacheOptions("collections")),
  }

  return await sdk.client
    .fetch<{ collection: HttpTypes.StoreCollection }>(
      `/store/collections/${id}`,
      {
        query: { fields: "id, handle, title, metadata" },
        next,
        cache: CATALOG_FETCH_CACHE,
      }
    )
    .then(({ collection }) =>
      collection && isPetStorefrontCollection(collection)
        ? collection
        : null
    )
}

export const listCollections = async (
  queryParams: Record<string, string> = {}
): Promise<{ collections: HttpTypes.StoreCollection[]; count: number }> => {
  const next = {
    ...(await getCacheOptions("collections")),
  }

  queryParams.limit = queryParams.limit || "100"
  queryParams.offset = queryParams.offset || "0"
  queryParams.fields = withCollectionMetadataFields(queryParams.fields)

  return await sdk.client
    .fetch<{ collections: HttpTypes.StoreCollection[]; count: number }>(
      "/store/collections",
      {
        query: queryParams,
        next,
        cache: CATALOG_FETCH_CACHE,
      }
    )
    .then(({ collections }) => {
      const petCollections = collections.filter(isPetStorefrontCollection)
      return { collections: petCollections, count: petCollections.length }
    })
}

export const getCollectionByHandle = async (
  handle: string
): Promise<HttpTypes.StoreCollection | null> => {
  const next = {
    ...(await getCacheOptions("collections")),
  }

  return await sdk.client
    .fetch<HttpTypes.StoreCollectionListResponse>(`/store/collections`, {
      query: { handle, fields: "*products, metadata" },
      next,
      cache: CATALOG_FETCH_CACHE,
    })
    .then(({ collections }) => {
      const collection = collections[0]
      if (!collection || !isPetStorefrontCollection(collection)) {
        return null
      }
      return collection
    })
}
