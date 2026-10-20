"use server"

import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { CATALOG_FETCH_CACHE } from "./catalog-cache"
import { getCacheOptions } from "./cookies"
import { toPublicCollection } from "@lib/util/public-catalog"

/**
 * Store `/store/collections` is not sales-channel scoped. Pet collections are
 * tagged `metadata.channel === "pet"` and must not appear on Xandria.
 */
function isAdultStorefrontCollection(collection?: HttpTypes.StoreCollection | null) {
  return Boolean(collection) && collection!.metadata?.channel !== "pet"
}

function withoutNestedProductFields(fields?: string) {
  if (!fields) {
    return undefined
  }
  const kept = fields
    .split(",")
    .map((part) => part.trim())
    .filter(
      (part) =>
        part.length > 0 &&
        part !== "*products" &&
        part !== "products" &&
        part !== "+products"
    )
  return kept.length ? kept.join(", ") : undefined
}

function withCollectionMetadataFields(fields?: string) {
  if (!fields) {
    return undefined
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
      isAdultStorefrontCollection(collection)
        ? toPublicCollection(collection)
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
  const fields = withCollectionMetadataFields(
    withoutNestedProductFields(queryParams.fields)
  )
  if (fields) {
    queryParams.fields = fields
  } else {
    delete queryParams.fields
  }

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
      const adultCollections = collections
        .filter(isAdultStorefrontCollection)
        .map(toPublicCollection)
      return { collections: adultCollections, count: adultCollections.length }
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
      // No `*products`: the Store API would embed draft products + metadata.
      query: { handle, fields: "id, handle, title, metadata" },
      next,
      cache: CATALOG_FETCH_CACHE,
    })
    .then(({ collections }) =>
      isAdultStorefrontCollection(collections[0])
        ? toPublicCollection(collections[0])
        : null
    )
}
