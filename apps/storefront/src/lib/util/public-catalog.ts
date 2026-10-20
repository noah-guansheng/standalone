import { HttpTypes } from "@medusajs/types"

/**
 * Customer-facing whitelist for Store API data that ends up in HTML and the
 * RSC/Next payload. Product `metadata` is an internal bag (supplier,
 * bigbuy_sku, fulfillment_mode, 1688 offer ids, ...) so only the keys listed
 * here survive. Add a key here only if it is meant to be public.
 */
export const PUBLIC_PRODUCT_METADATA_KEYS = ["seo_title", "seo_description"]

type WithMetadata = { metadata?: Record<string, unknown> | null }

export function publicProductMetadata(
  metadata?: Record<string, unknown> | null
): Record<string, unknown> | null {
  if (!metadata) {
    return null
  }
  const picked: Record<string, unknown> = {}
  for (const key of PUBLIC_PRODUCT_METADATA_KEYS) {
    if (metadata[key] !== undefined) {
      picked[key] = metadata[key]
    }
  }
  return Object.keys(picked).length ? picked : null
}

/** Strip internal product fields (non-public metadata keys, status). */
export function toPublicProduct<T extends WithMetadata>(product: T): T {
  if (!product || typeof product !== "object") {
    return product
  }
  const { status: _status, ...rest } = product as T & { status?: unknown }
  const out = {
    ...(rest as T),
    metadata: publicProductMetadata(product.metadata),
  } as T & {
    categories?: HttpTypes.StoreProductCategory[] | null
    collection?: HttpTypes.StoreCollection | null
  }
  if (Array.isArray(out.categories)) {
    out.categories = out.categories.map(toPublicCategory)
  }
  if (out.collection) {
    out.collection = toPublicCollection(out.collection)
  }
  return out
}

/**
 * Category/collection shape for rendering: never carries the linked
 * `products` list (Store API returns every linked product there, drafts
 * included, with status and metadata) nor the internal `metadata` bag.
 * Call after any metadata-based channel filtering.
 */
export function toPublicCategory(
  category: HttpTypes.StoreProductCategory
): HttpTypes.StoreProductCategory {
  if (!category || typeof category !== "object") {
    return category
  }
  const {
    products: _products,
    metadata: _metadata,
    category_children,
    parent_category,
    ...rest
  } = category as HttpTypes.StoreProductCategory & {
    products?: unknown
    metadata?: unknown
  }
  return {
    ...rest,
    category_children: Array.isArray(category_children)
      ? category_children.map(toPublicCategory)
      : category_children,
    parent_category: parent_category
      ? toPublicCategory(parent_category)
      : parent_category,
  } as HttpTypes.StoreProductCategory
}

export function toPublicCollection(
  collection: HttpTypes.StoreCollection
): HttpTypes.StoreCollection {
  if (!collection || typeof collection !== "object") {
    return collection
  }
  const {
    products: _products,
    metadata: _metadata,
    ...rest
  } = collection as HttpTypes.StoreCollection & {
    products?: unknown
    metadata?: unknown
  }
  return rest as HttpTypes.StoreCollection
}

/** Cart/order line items embed `items[].product`; strip its internal fields. */
export function withPublicLineItemProducts<
  T extends { items?: unknown[] | null } | null | undefined,
>(entity: T): T {
  if (!entity || !Array.isArray(entity.items)) {
    return entity
  }
  return {
    ...entity,
    items: entity.items.map((item) => {
      const line = item as { product?: WithMetadata | null }
      return line && line.product
        ? { ...line, product: toPublicProduct(line.product) }
        : item
    }),
  }
}
