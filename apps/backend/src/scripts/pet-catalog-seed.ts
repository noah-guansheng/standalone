/**
 * Idempotent pet catalog seed (~12 products) for the Rowan storefront.
 *
 * Creates a Pet Storefront sales channel and publishable key, then seeds
 * dog and cat SKUs linked only to that channel. Does not touch the adult
 * wellness catalog, regions, payment providers, or the admin user.
 *
 * Run from apps/backend:
 *   npm run seed:products-pet
 *
 * Re-runs skip existing handles, the existing channel name, and the existing
 * API key title. Inventory levels are created only for pet SKUs.
 */

import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  ProductStatus,
} from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createCollectionsWorkflow,
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductTagsWorkflow,
  createProductTypesWorkflow,
  createProductsWorkflow,
  createSalesChannelsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  linkSalesChannelsToStockLocationWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import { catalogImages, catalogPrices, type CatalogProduct } from "./catalog-data"
import {
  PET_API_KEY_TITLE,
  PET_CATALOG_CATEGORIES,
  PET_CATALOG_PRODUCTS,
  PET_SALES_CHANNEL_NAME,
  RETIRED_PET_IMPORT_HANDLES,
  ROWAN_PICKS_HANDLE,
} from "./pet-catalog-data"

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
const LOG = "[catalog:pet]"
const PET_CHANNEL_METADATA = { channel: "pet" }

export default async function petCatalogSeed({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as Logger
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as Query

  logger.info(`${LOG} Starting pet catalog seed...`)

  const salesChannelId = await ensurePetSalesChannel(container, query, logger)
  const shippingProfileId = await resolveShippingProfileId(query, logger)
  const stockLocationId = await resolveStockLocationId(query, logger)

  await linkSalesChannelsToStockLocationWorkflow(container).run({
    input: {
      id: stockLocationId,
      add: [salesChannelId],
    },
  })
  logger.info(`${LOG} Linked sales channel to stock location ${stockLocationId}`)

  await ensurePetPublishableKey(container, query, logger, salesChannelId)

  const categoryIdsByHandle = await ensureCategories(container, query, logger)
  const typeIdsByValue = await ensureProductTypes(container, query, logger)
  const tagIdsByValue = await ensureProductTags(container, query, logger)
  const rowanPicksId = await ensureRowanPicksCollection(container, query, logger)

  await hideRetiredPetImports(container, query, logger)

  const products = await query.graph({
    entity: "product",
    fields: ["id", "handle"],
  })
  const existingHandles = new Set(
    products.data
      .map((product) => product.handle as string | undefined)
      .filter((handle): handle is string => Boolean(handle))
  )

  const toCreate = PET_CATALOG_PRODUCTS.filter(
    (product) => !existingHandles.has(product.handle)
  )
  logger.info(
    `${LOG} ${existingHandles.size} products already present; creating ${toCreate.length} missing pet products.`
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
            rowanPicksId,
          })
        ),
      },
    })
    logger.info(
      `${LOG} Created products ${index + 1}-${Math.min(index + BATCH_SIZE, toCreate.length)} of ${toCreate.length}.`
    )
  }

  await syncRowanPicksMembership(container, query, logger, rowanPicksId)

  await ensureInventoryLevels(container, query, logger, stockLocationId)

  const finalProducts = await query.graph({
    entity: "product",
    fields: ["id", "handle", "variants.id"],
  })
  const petHandles = new Set(PET_CATALOG_PRODUCTS.map((product) => product.handle))
  const petRows = finalProducts.data.filter((product) =>
    petHandles.has(String(product.handle ?? ""))
  )
  const variantCount = petRows.reduce((sum, product) => {
    const variants = product.variants as { id: string }[] | undefined
    return sum + (variants?.length ?? 0)
  }, 0)
  logger.info(
    `${LOG} Catalog seed finished: ${petRows.length} pet products, ${variantCount} variants.`
  )
}

async function ensurePetSalesChannel(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const existing = data.find(
    (channel) => channel.name === PET_SALES_CHANNEL_NAME
  )
  if (existing) {
    logger.info(
      `${LOG} Using existing sales channel ${String(existing.id)} (${PET_SALES_CHANNEL_NAME})`
    )
    return String(existing.id)
  }

  const { result } = await createSalesChannelsWorkflow(container).run({
    input: {
      salesChannelsData: [
        {
          name: PET_SALES_CHANNEL_NAME,
          description: "The Happy Tail pet storefront catalog",
        },
      ],
    },
  })
  const created = result[0]
  if (!created?.id) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "Pet sales channel create returned no id."
    )
  }
  logger.info(`${LOG} Created sales channel ${created.id} (${PET_SALES_CHANNEL_NAME})`)
  return String(created.id)
}

async function ensurePetPublishableKey(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger,
  salesChannelId: string
) {
  const { data } = await query.graph({
    entity: "api_key",
    fields: ["id", "title", "type"],
  })
  const existing = data.find((key) => key.title === PET_API_KEY_TITLE)

  if (existing) {
    logger.info(
      `${LOG} Publishable API key titled "${PET_API_KEY_TITLE}" already exists (${String(existing.id)}). Token is not re-logged.`
    )
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: String(existing.id),
        add: [salesChannelId],
      },
    })
    logger.info(`${LOG} Linked sales channel to existing publishable key`)
    return
  }

  const { result } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: PET_API_KEY_TITLE,
          type: "publishable",
          created_by: "",
        },
      ],
    },
  })
  const created = result[0]
  if (!created?.id) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "Pet publishable API key create returned no id."
    )
  }

  logger.info(
    `${LOG} Created publishable API key "${PET_API_KEY_TITLE}". Set NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=${created.token}`
  )

  await linkSalesChannelsToApiKeyWorkflow(container).run({
    input: {
      id: created.id,
      add: [salesChannelId],
    },
  })
  logger.info(`${LOG} Linked sales channel to new publishable key`)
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
  logger.info(`${LOG} Using shipping profile ${String(data[0].id)}`)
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
  logger.info(`${LOG} Using stock location ${String(data[0].id)}`)
  return String(data[0].id)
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

  const missingParents = PET_CATALOG_CATEGORIES.filter(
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
          metadata: PET_CHANNEL_METADATA,
        })),
      },
    })
    for (const created of result) {
      if (created.handle) {
        idsByHandle.set(created.handle, created.id)
      }
    }
    logger.info(`${LOG} Created ${missingParents.length} top-level categories.`)
  }

  const missingChildren = PET_CATALOG_CATEGORIES.filter(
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
            metadata: PET_CHANNEL_METADATA,
          }
        }),
      },
    })
    for (const created of result) {
      if (created.handle) {
        idsByHandle.set(created.handle, created.id)
      }
    }
    logger.info(`${LOG} Created ${missingChildren.length} child categories.`)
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
    ...new Set(PET_CATALOG_PRODUCTS.map((product) => product.type)),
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
    logger.info(`${LOG} Created ${missing.length} product types.`)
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
    ...new Set(PET_CATALOG_PRODUCTS.flatMap((product) => product.tags)),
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
    logger.info(`${LOG} Created ${missing.length} product tags.`)
  }

  return idsByValue
}

async function ensureRowanPicksCollection(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: existing } = await query.graph({
    entity: "product_collection",
    fields: ["id", "handle"],
  })
  const found = existing.find(
    (collection) => collection.handle === ROWAN_PICKS_HANDLE
  )
  if (found) {
    logger.info(`${LOG} Using existing Rowan picks collection ${String(found.id)}`)
    return String(found.id)
  }

  const { result } = await createCollectionsWorkflow(container).run({
    input: {
      collections: [
        {
          title: "Happy Tail picks",
          handle: ROWAN_PICKS_HANDLE,
          metadata: PET_CHANNEL_METADATA,
        },
      ],
    },
  })
  logger.info(`${LOG} Created Rowan picks collection ${result[0].id}`)
  return result[0].id
}

function isRetiredPetHandle(handle: string): boolean {
  if (RETIRED_PET_IMPORT_HANDLES.includes(
    handle as (typeof RETIRED_PET_IMPORT_HANDLES)[number]
  )) {
    return true
  }
  return (
    handle.startsWith("import-") ||
    handle.startsWith("quiet-massage-stone-seo-draft-")
  )
}

async function hideRetiredPetImports(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger
) {
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "status"],
  })
  const unpublishedIds = products
    .filter((product) => {
      const handle = String(product.handle ?? "")
      if (!handle || !isRetiredPetHandle(handle)) {
        return false
      }
      return product.status !== "draft"
    })
    .map((product) => String(product.id))

  if (!unpublishedIds.length) {
    logger.info(`${LOG} No retired import products to unpublish.`)
    return
  }

  await updateProductsWorkflow(container).run({
    input: {
      selector: { id: unpublishedIds },
      update: {
        status: ProductStatus.DRAFT,
        sales_channels: [],
      },
    },
  })
  logger.info(
    `${LOG} Unpublished ${unpublishedIds.length} retired import products.`
  )
}

async function syncRowanPicksMembership(
  container: ExecArgs["container"],
  query: Query,
  logger: Logger,
  rowanPicksId: string
) {
  const bestsellerHandles = new Set(
    PET_CATALOG_PRODUCTS.filter((product) => product.isBestseller).map(
      (product) => product.handle
    )
  )
  const petHandles = new Set(PET_CATALOG_PRODUCTS.map((product) => product.handle))
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "collection.id"],
  })

  const addIds: string[] = []
  const removeIds: string[] = []
  for (const product of products) {
    const handle = String(product.handle ?? "")
    if (!petHandles.has(handle)) {
      continue
    }
    const collection = product.collection as { id?: string } | undefined
    const inPicks = collection?.id === rowanPicksId
    const shouldBeInPicks = bestsellerHandles.has(handle)
    if (shouldBeInPicks && !inPicks) {
      addIds.push(String(product.id))
    }
    if (!shouldBeInPicks && inPicks) {
      removeIds.push(String(product.id))
    }
  }

  if (addIds.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: addIds },
        update: { collection_id: rowanPicksId },
      },
    })
    logger.info(`${LOG} Added ${addIds.length} products to Rowan picks.`)
  }
  if (removeIds.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: removeIds },
        update: { collection_id: null },
      },
    })
    logger.info(`${LOG} Removed ${removeIds.length} products from Rowan picks.`)
  }
  if (!addIds.length && !removeIds.length) {
    logger.info(`${LOG} Rowan picks membership already matches seed data.`)
  }
}

function toWorkflowProduct(
  product: CatalogProduct,
  context: {
    salesChannelId: string
    shippingProfileId: string
    categoryIdsByHandle: Map<string, string>
    typeIdsByValue: Map<string, string>
    tagIdsByValue: Map<string, string>
    rowanPicksId: string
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
    collection_id: product.isBestseller ? context.rowanPicksId : undefined,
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
    PET_CATALOG_PRODUCTS.flatMap((product) =>
      product.variants.map((variant) => [variant.sku, variant.stock] as const)
    )
  )
  const petSkus = new Set(stockBySku.keys())

  const { data: items } = await query.graph({
    entity: "inventory_item",
    fields: ["id", "sku", "location_levels.location_id"],
  })

  const missing = items.filter((item) => {
    const sku = String(item.sku ?? "")
    if (!petSkus.has(sku)) {
      return false
    }
    const levels =
      (item.location_levels as { location_id: string }[] | undefined) ?? []
    return !levels.some((level) => level.location_id === stockLocationId)
  })

  if (!missing.length) {
    logger.info(`${LOG} All pet inventory items already have a stock location level.`)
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
  logger.info(`${LOG} Created ${missing.length} pet inventory levels.`)
}
