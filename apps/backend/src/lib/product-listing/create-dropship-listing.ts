import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import {
  createProductsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"

import {
  assertDraftListing,
  attachVariantIds,
  isSameOffer,
  listingLookupHandles,
  type ExistingListing,
} from "./find-existing-listing"
import {
  listingPrices,
  mapDropshipListing,
  storefrontPriceCurrencies,
  type MappedDropshipListing,
} from "./map-dropship-listing"

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
    filters?: Record<string, unknown>
  }) => Promise<{ data: Record<string, unknown>[] }>
}

type Logger = {
  info: (message: string) => void
}

const DEFAULT_SALES_CHANNEL_NAME = "Default Sales Channel"

const EXISTING_FIELDS = [
  "id",
  "handle",
  "status",
  "external_id",
  "metadata",
  "variants.id",
  "variants.sku",
]

export async function createDropshipListing(
  req: MedusaRequest,
  res: MedusaResponse
) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as Query
  const mapped = mapDropshipListing(req.body)
  const priced = await withRegionPrices(query, mapped)

  const existing = await findExistingListing(query, mapped)
  if (existing) {
    if (!isSameOffer(existing, mapped.offer_id)) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Handle ${mapped.handle} is already used.`
      )
    }
    assertDraftListing(String(existing.status), mapped.offer_id)
    const updated = await updateDraftListing(req, existing, priced)
    logger.info(
      `[product-listing] updated draft id=${updated.id} handle=${mapped.handle} offer_id=${mapped.offer_id}`
    )
    res.status(200).json({
      product: {
        id: updated.id,
        handle: mapped.handle,
        status: "draft",
        offer_id: mapped.offer_id,
        updated: true,
      },
    })
    return
  }

  const salesChannelId = await resolveSalesChannelId(query, mapped)
  const shippingProfileId = await resolveShippingProfileId(query)

  const { result } = await createProductsWorkflow(req.scope).run({
    input: {
      products: [
        {
          ...priced.product,
          shipping_profile_id: shippingProfileId,
          sales_channels: [{ id: salesChannelId }],
        },
      ],
    },
  })

  const created = result[0]
  logger.info(
    `[product-listing] created draft id=${created?.id} handle=${mapped.handle} offer_id=${mapped.offer_id}`
  )

  res.status(201).json({
    product: {
      id: created?.id,
      handle: mapped.handle,
      status: "draft",
      offer_id: mapped.offer_id,
      updated: false,
    },
  })
}

async function updateDraftListing(
  req: MedusaRequest,
  existing: ExistingListing,
  mapped: MappedDropshipListing
): Promise<{ id: string }> {
  const variants = attachVariantIds(
    mapped.product.variants,
    existing.variants ?? []
  ).map((variant) => ({
    id: variant.id,
    title: variant.title,
    sku: variant.sku,
    manage_inventory: variant.manage_inventory,
    allow_backorder: variant.allow_backorder,
    prices: variant.prices,
  }))

  const update: Record<string, unknown> = {
    title: mapped.product.title,
    handle: mapped.product.handle,
    discountable: mapped.product.discountable,
    external_id: mapped.product.external_id,
    metadata: mapped.product.metadata,
    variants,
  }
  if (mapped.product.subtitle) {
    update.subtitle = mapped.product.subtitle
  }
  if (mapped.product.description) {
    update.description = mapped.product.description
  }
  if (mapped.product.origin_country) {
    update.origin_country = mapped.product.origin_country
  }
  if (mapped.product.material) {
    update.material = mapped.product.material
  }
  if (mapped.product.weight != null) {
    update.weight = mapped.product.weight
  }
  if (mapped.product.length != null) {
    update.length = mapped.product.length
  }
  if (mapped.product.width != null) {
    update.width = mapped.product.width
  }
  if (mapped.product.height != null) {
    update.height = mapped.product.height
  }
  if (mapped.product.thumbnail) {
    update.thumbnail = mapped.product.thumbnail
  }
  if (mapped.product.images?.length) {
    update.images = mapped.product.images
  }

  const { result } = await updateProductsWorkflow(req.scope).run({
    input: {
      selector: { id: existing.id },
      update,
    },
  })

  const updated = Array.isArray(result) ? result[0] : result
  return { id: String(updated?.id ?? existing.id) }
}

async function findExistingListing(
  query: Query,
  mapped: MappedDropshipListing
): Promise<ExistingListing | undefined> {
  const { data: byExternal } = await query.graph({
    entity: "product",
    fields: EXISTING_FIELDS,
    filters: { external_id: mapped.offer_id },
  })
  const externalHit = asExistingListing(byExternal[0])
  if (externalHit) {
    return externalHit
  }

  for (const handle of listingLookupHandles(mapped.offer_id, mapped.handle)) {
    const { data } = await query.graph({
      entity: "product",
      fields: EXISTING_FIELDS,
      filters: { handle },
    })
    const hit = asExistingListing(data[0])
    if (hit) {
      return hit
    }
  }
  return undefined
}

function asExistingListing(value: Record<string, unknown> | undefined): ExistingListing | undefined {
  if (!value || typeof value.id !== "string" || typeof value.handle !== "string") {
    return undefined
  }
  const variants = Array.isArray(value.variants)
    ? value.variants.flatMap((item) => {
        if (!item || typeof item !== "object") {
          return []
        }
        const record = item as Record<string, unknown>
        if (typeof record.id !== "string") {
          return []
        }
        return [
          {
            id: record.id,
            sku: typeof record.sku === "string" ? record.sku : null,
          },
        ]
      })
    : []
  return {
    id: value.id,
    handle: value.handle,
    status: typeof value.status === "string" ? value.status : "draft",
    external_id: typeof value.external_id === "string" ? value.external_id : null,
    metadata:
      value.metadata && typeof value.metadata === "object"
        ? (value.metadata as Record<string, unknown>)
        : null,
    variants,
  }
}

async function withRegionPrices(
  query: Query,
  mapped: MappedDropshipListing
): Promise<MappedDropshipListing> {
  const { data } = await query.graph({
    entity: "region",
    fields: ["currency_code"],
  })
  const regionCodes = data.flatMap((region) =>
    typeof region.currency_code === "string" ? [region.currency_code] : []
  )
  const currencies = storefrontPriceCurrencies(regionCodes)
  return {
    ...mapped,
    product: {
      ...mapped.product,
      variants: mapped.product.variants.map((variant) => ({
        ...variant,
        prices: listingPrices(variant.prices[0].amount, currencies),
      })),
    },
  }
}

async function resolveSalesChannelId(
  query: Query,
  mapped: ReturnType<typeof mapDropshipListing>
): Promise<string> {
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  if (mapped.sales_channel_id) {
    const match = data.find((channel) => channel.id === mapped.sales_channel_id)
    if (!match) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Sales channel ${mapped.sales_channel_id} was not found.`
      )
    }
    return String(match.id)
  }
  if (mapped.sales_channel_name) {
    const match = data.find(
      (channel) =>
        typeof channel.name === "string" &&
        channel.name.toLowerCase() === mapped.sales_channel_name!.toLowerCase()
    )
    if (!match) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Sales channel named ${mapped.sales_channel_name} was not found.`
      )
    }
    return String(match.id)
  }
  const preferred =
    data.find((channel) => channel.name === DEFAULT_SALES_CHANNEL_NAME) ?? data[0]
  if (!preferred) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "No sales channel found."
    )
  }
  return String(preferred.id)
}

async function resolveShippingProfileId(query: Query): Promise<string | undefined> {
  const { data } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  return data[0] ? String(data[0].id) : undefined
}
