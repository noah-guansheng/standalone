/**
 * Idempotent wellness catalog seed (~36 products / ~50 variants).
 *
 * Replaces the clothing demo products. Does not touch regions, payment
 * providers, or the admin user.
 *
 * Run from apps/backend:
 *   npm run seed:products
 *
 * Re-runs skip existing handles (no duplicates) and only create missing
 * inventory levels.
 */

import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductTagsWorkflow,
  createProductTypesWorkflow,
  createProductsWorkflow,
  updateProductCategoriesWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  BESTSELLERS_HANDLE,
  CATALOG_CATEGORIES,
  CATALOG_PRODUCTS,
  catalogImages,
  catalogPrices,
  DEMO_CATEGORY_HANDLES,
  DEMO_PRODUCT_HANDLES,
  type CatalogProduct,
} from "./catalog-data"

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
  }) => Promise<{ data: Record<string, unknown>[] }>
}

type Logger = {
  info: (message: string) => void
}

const BATCH_SIZE = 8

export default async function productCatalogSeed({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as Logger
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as Query

  logger.info("Starting wellness catalog seed...")

  const salesChannelId = await resolveDefaultSalesChannelId(query, logger)
  const shippingProfileId = await resolveShippingProfileId(query, logger)
  const stockLocationId = await resolveStockLocationId(query, logger)

  await hideDemoCatalog(container, query, logger)
  const categoryIdsByHandle = await ensureCategories(container, query, logger)
  const typeIdsByValue = await ensureProductTypes(container, query, logger)
  const tagIdsByValue = await ensureProductTags(container, query, logger)
  const bestsellersId = await ensureBestsellersCollection(
    container,
    query,
    logger
  )

  const products = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  })
  const existingHandles = new Set(
    products.data
      .map((product) => product.handle as string | undefined)
      .filter((handle): handle is string => Boolean(handle))
  )

  const toCreate = CATALOG_PRODUCTS.filter(
    (product) => !existingHandles.has(product.handle)
  )
  logger.info(
    `${existingHandles.size} products already present; creating ${toCreate.length} missing catalog products.`
  )

  for (let index = 0; index < toCreate.length; index += BATCH_SIZE) {
    const batch = toCreate.slice(index, index + BATCH_SIZE)
    await createProductsWorkflow(container).run({
      input: {
        products: batch.map((product) =>
          toWorkflowProduct(product, {
            salesChannelId,
            shippingProfileId,
            categoryIdsByHandle,
            typeIdsByValue,
            tagIdsByValue,
            bestsellersId,
          })
        ),
      },
    })
    logger.info(
      `Created products ${index + 1}-${Math.min(index + BATCH_SIZE, toCreate.length)} of ${toCreate.length}.`
    )
  }

  await ensureInventoryLevels(container, query, logger, stockLocationId)

  const finalProducts = await query.graph({
    entity: "product",
    fields: ["id", "handle", "variants.id"],
  })
  const variantCount = finalProducts.data.reduce((sum, product) => {
    const variants = product.variants as { id: string }[] | undefined
    return sum + (variants?.length ?? 0)
  }, 0)
  logger.info(
    `Catalog seed finished: ${finalProducts.data.length} products, ${variantCount} variants.`
  )
}

async function resolveDefaultSalesChannelId(query: Query, logger: Logger) {
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const preferred =
    data.find((channel) => channel.name === "Default Sales Channel") ?? data[0]
  if (!preferred) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No sales channel found. Run the initial data seed first."
    )
  }
  logger.info(`Using sales channel ${String(preferred.id)}`)
  return String(preferred.id)
}

async function resolveShippingProfileId(query: Query, logger: Logger) {
  const { data } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  if (!data[0]) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No shipping profile found. Run the initial data seed first."
    )
  }
  logger.info(`Using shipping profile ${String(data[0].id)}`)
  return String(data[0].id)
}

async function resolveStockLocationId(query: Query, logger: Logger) {
  const { data } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  })
  if (!data[0]) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No stock location found. Run the initial data seed first."
    )
  }
  logger.info(`Using stock location ${String(data[0].id)}`)
  return String(data[0].id)
}

async function hideDemoCatalog(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "status"],
  })
  const demoProducts = products.filter((product) =>
    DEMO_PRODUCT_HANDLES.includes(
      product.handle as (typeof DEMO_PRODUCT_HANDLES)[number]
    )
  )
  const publishedDemoIds = demoProducts
    .filter((product) => product.status !== "draft")
    .map((product) => String(product.id))

  if (publishedDemoIds.length) {
    // Previous test orders leave inventory reservations, so hard-delete
    // fails. Unpublish + drop sales channels instead; Store API will hide them.
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: publishedDemoIds },
        update: {
          status: ProductStatus.DRAFT,
          sales_channels: [],
        },
      },
    })
    logger.info(
      `Unpublished ${publishedDemoIds.length} demo clothing products (reservations block delete).`
    )
  } else {
    logger.info("No published demo clothing products to hide.")
  }

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle", "is_active", "is_internal"],
  })
  const demoCategoryIds = categories
    .filter((category) =>
      DEMO_CATEGORY_HANDLES.includes(
        category.handle as (typeof DEMO_CATEGORY_HANDLES)[number]
      )
    )
    .filter(
      (category) => category.is_active !== false || category.is_internal !== true
    )
    .map((category) => String(category.id))

  if (demoCategoryIds.length) {
    await updateProductCategoriesWorkflow(container).run({
      input: {
        selector: { id: demoCategoryIds },
        update: {
          is_active: false,
          is_internal: true,
        },
      },
    })
    logger.info(
      `Hid ${demoCategoryIds.length} demo clothing categories from the storefront.`
    )
  } else {
    logger.info("No demo clothing categories to hide.")
  }
}

async function ensureCategories(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: existing } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle"],
  })
  const idsByHandle = new Map(
    existing
      .filter((category) => category.handle)
      .map((category) => [String(category.handle), String(category.id)])
  )

  // Rename legacy restrained-display category slug away from an explicit handle.
  const legacyVibratorsId = idsByHandle.get("vibrators")
  if (legacyVibratorsId && !idsByHandle.has("personal-massagers")) {
    const personalMassagers = CATALOG_CATEGORIES.find(
      (category) => category.handle === "personal-massagers"
    )
    await updateProductCategoriesWorkflow(container).run({
      input: {
        selector: { id: legacyVibratorsId },
        update: {
          handle: "personal-massagers",
          name: personalMassagers?.name ?? "Personal Massagers",
          description:
            personalMassagers?.description ??
            "Quiet personal massagers for solo wellness routines.",
        },
      },
    })
    idsByHandle.delete("vibrators")
    idsByHandle.set("personal-massagers", legacyVibratorsId)
    logger.info(
      "Renamed category handle vibrators -> personal-massagers."
    )
  } else if (legacyVibratorsId && idsByHandle.has("personal-massagers")) {
    await updateProductCategoriesWorkflow(container).run({
      input: {
        selector: { id: legacyVibratorsId },
        update: {
          is_active: false,
          is_internal: true,
        },
      },
    })
    logger.info(
      "Deactivated legacy vibrators category; personal-massagers already exists."
    )
  }

  const missingParents = CATALOG_CATEGORIES.filter(
    (category) => !category.parentHandle && !idsByHandle.has(category.handle)
  )
  if (missingParents.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingParents.map((category) => ({
          name: category.name,
          handle: category.handle,
          description: category.description,
          is_active: true,
        })),
      },
    })
    for (const created of result) {
      if (created.handle) {
        idsByHandle.set(created.handle, created.id)
      }
    }
    logger.info(`Created ${missingParents.length} top-level categories.`)
  }

  const missingChildren = CATALOG_CATEGORIES.filter(
    (category) => category.parentHandle && !idsByHandle.has(category.handle)
  )
  if (missingChildren.length) {
    const { result } = await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingChildren.map((category) => {
          const parentId = idsByHandle.get(category.parentHandle!)
          if (!parentId) {
            throw new MedusaError(
              MedusaError.Types.INVALID_DATA,
              `Missing parent category ${category.parentHandle} for ${category.handle}`
            )
          }
          return {
            name: category.name,
            handle: category.handle,
            description: category.description,
            is_active: true,
            parent_category_id: parentId,
          }
        }),
      },
    })
    for (const created of result) {
      if (created.handle) {
        idsByHandle.set(created.handle, created.id)
      }
    }
    logger.info(`Created ${missingChildren.length} child categories.`)
  }

  return idsByHandle
}

async function ensureProductTypes(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: existing } = await query.graph({
    entity: "product_type",
    fields: ["id", "value"],
  })
  const idsByValue = new Map(
    existing
      .filter((type) => type.value)
      .map((type) => [String(type.value), String(type.id)])
  )
  const missing = [
    ...new Set(CATALOG_PRODUCTS.map((product) => product.type)),
  ].filter((value) => !idsByValue.has(value))

  if (missing.length) {
    const { result } = await createProductTypesWorkflow(container).run({
      input: {
        product_types: missing.map((value) => ({ value })),
      },
    })
    for (const created of result) {
      idsByValue.set(created.value, created.id)
    }
    logger.info(`Created ${missing.length} product types.`)
  }

  return idsByValue
}

async function ensureProductTags(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: existing } = await query.graph({
    entity: "product_tag",
    fields: ["id", "value"],
  })
  const idsByValue = new Map(
    existing
      .filter((tag) => tag.value)
      .map((tag) => [String(tag.value), String(tag.id)])
  )
  const missing = [
    ...new Set(CATALOG_PRODUCTS.flatMap((product) => product.tags)),
  ].filter((value) => !idsByValue.has(value))

  if (missing.length) {
    const { result } = await createProductTagsWorkflow(container).run({
      input: {
        product_tags: missing.map((value) => ({ value })),
      },
    })
    for (const created of result) {
      idsByValue.set(created.value, created.id)
    }
    logger.info(`Created ${missing.length} product tags.`)
  }

  return idsByValue
}

async function ensureBestsellersCollection(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: existing } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle"],
  })
  const found = existing.find(
    (collection) => collection.handle === BESTSELLERS_HANDLE
  )
  if (found) {
    logger.info(`Using existing bestsellers collection ${String(found.id)}`)
    return String(found.id)
  }

  const { result } = await createCollectionsWorkflow(container).run({
    input: {
      collections: [
        {
          title: "Bestsellers",
          handle: BESTSELLERS_HANDLE,
        },
      ],
    },
  })
  logger.info(`Created bestsellers collection ${result[0].id}`)
  return result[0].id
}

function toWorkflowProduct(
  product: CatalogProduct,
  context: {
    salesChannelId: string
    shippingProfileId: string
    categoryIdsByHandle: Map<string, string>
    typeIdsByValue: Map<string, string>
    tagIdsByValue: Map<string, string>
    bestsellersId: string
  }
) {
  const categoryId = context.categoryIdsByHandle.get(product.categoryHandle)
  if (!categoryId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Unknown category handle ${product.categoryHandle}`
    )
  }
  const typeId = context.typeIdsByValue.get(product.type)
  if (!typeId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Unknown product type ${product.type}`
    )
  }

  const metadata: Record<string, string> = {
    fulfillment_mode: product.fulfillment,
  }
  if (product.supplier) {
    metadata.dropship_supplier = product.supplier
  }

  return {
    title: product.title,
    handle: product.handle,
    description: product.description,
    status: ProductStatus.PUBLISHED,
    material: product.material,
    origin_country: product.origin,
    weight: product.weight,
    length: product.length,
    width: product.width,
    height: product.height,
    type_id: typeId,
    category_ids: [categoryId],
    tag_ids: product.tags
      .map((tag) => context.tagIdsByValue.get(tag))
      .filter((id): id is string => Boolean(id)),
    collection_id: product.isBestseller ? context.bestsellersId : undefined,
    shipping_profile_id: context.shippingProfileId,
    thumbnail: catalogImages(product.handle)[0].url,
    images: catalogImages(product.handle),
    metadata,
    options: [
      {
        title: product.optionTitle,
        values: product.optionValues,
      },
    ],
    variants: product.variants.map((variant) => ({
      title: variant.title,
      sku: variant.sku,
      options: variant.options,
      manage_inventory: true,
      prices: catalogPrices(variant.eur),
    })),
    sales_channels: [{ id: context.salesChannelId }],
  }
}

async function ensureInventoryLevels(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger,
  stockLocationId: string
) {
  const stockBySku = new Map(
    CATALOG_PRODUCTS.flatMap((product) =>
      product.variants.map((variant) => [variant.sku, variant.stock] as const)
    )
  )

  const { data: items } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku", "location_levels.location_id"],
  })

  const missing = items.filter((item) => {
    const levels = (item.location_levels as
      | { location_id: string }[]
      | undefined) ?? []
    return !levels.some((level) => level.location_id === stockLocationId)
  })

  if (!missing.length) {
    logger.info("All inventory items already have a stock location level.")
    return
  }

  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: missing.map((item) => ({
        inventory_item_id: String(item.id),
        location_id: stockLocationId,
        stocked_quantity: stockBySku.get(String(item.sku ?? "")) ?? 999,
      })),
    },
  })
  logger.info(`Created ${missing.length} inventory levels.`)
}
