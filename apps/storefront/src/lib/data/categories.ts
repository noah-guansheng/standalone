import { sdk } from "@lib/config"
import { HttpTypes } from "@medusajs/types"
import { CATALOG_FETCH_CACHE } from "./catalog-cache"
import { getCacheOptions } from "./cookies"
import { toPublicCategory } from "@lib/util/public-catalog"

// Never request `*products` here: the Store API returns every linked product
// (drafts included, with status + internal metadata) and ignores sales channel.
const CATEGORY_LIST_FIELDS =
  "*category_children, *parent_category, *parent_category.parent_category, metadata"
const CATEGORY_DETAIL_FIELDS = "*category_children, metadata"

/**
 * Store `/store/product-categories` is not sales-channel scoped. Adult
 * categories have no `metadata.channel` (or any value other than "pet").
 */
function isAdultStorefrontCategory(
  category: HttpTypes.StoreProductCategory
) {
  return category.metadata?.channel !== "pet"
}

export const listCategories = async (query?: Record<string, unknown>) => {
  const next = {
    ...(await getCacheOptions("categories")),
  }

  const limit = query?.limit || 100

  return sdk.client
    .fetch<{ product_categories: HttpTypes.StoreProductCategory[] }>(
      "/store/product-categories",
      {
        query: {
          limit,
          ...query,
          fields: CATEGORY_LIST_FIELDS,
        },
        next,
        cache: CATALOG_FETCH_CACHE,
      }
    )
    .then(({ product_categories }) =>
      product_categories.filter(isAdultStorefrontCategory).map(toPublicCategory)
    )
}

export const getCategoryByHandle = async (categoryHandle: string[]) => {
  const handle = `${categoryHandle.join("/")}`

  const next = {
    ...(await getCacheOptions("categories")),
  }

  return sdk.client
    .fetch<HttpTypes.StoreProductCategoryListResponse>(
      `/store/product-categories`,
      {
        query: {
          handle,
          fields: CATEGORY_DETAIL_FIELDS,
        },
        next,
        cache: CATALOG_FETCH_CACHE,
      }
    )
    .then(({ product_categories }) => {
      const category = product_categories[0]
      if (!category || !isAdultStorefrontCategory(category)) {
        return undefined
      }
      return toPublicCategory(category)
    })
}
