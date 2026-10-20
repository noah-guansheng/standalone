/**
 * Catalog reads must follow Admin publish/unpublish on the next request.
 * Do not use force-cache here: tag revalidation does not reliably bust a warm
 * `.next` fetch cache after product mutations.
 */
export const CATALOG_FETCH_CACHE = "no-store" as const

/**
 * Store GET fields so PDP cards, gallery, and specs match Admin data.
 * `+metadata` is required for public SEO keys; `toPublicProduct` must run
 * before the payload is returned so ops keys never reach RSC/HTML.
 */
export const STORE_PRODUCT_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,+variants.manage_inventory,+variants.allow_backorder,*variants.images,*variants.options,*images,+thumbnail,+subtitle,+description,+material,+origin_country,+weight,+length,+width,+height,*type,*collection,+metadata,+tags,*categories,"
