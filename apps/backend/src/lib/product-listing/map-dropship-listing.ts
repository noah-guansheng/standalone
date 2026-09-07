import { createHash } from "node:crypto"

import { MedusaError, ProductStatus } from "@medusajs/framework/utils"

export type DropshipListingVariantInput = {
  title?: string
  sku?: string
  price: number
  option_value?: string
}

export type DropshipListingInput = {
  offer_id: string
  title: string
  description?: string
  subtitle?: string
  handle?: string
  origin_url?: string
  thumbnail?: string
  images?: string[]
  origin_country?: string
  material?: string
  weight?: number
  length?: number
  width?: number
  height?: number
  seo_title?: string
  seo_description?: string
  currency_code?: string
  option_title?: string
  variants: DropshipListingVariantInput[]
  sales_channel_id?: string
  sales_channel_name?: string
}

export type MappedDropshipListing = {
  handle: string
  offer_id: string
  sales_channel_id?: string
  sales_channel_name?: string
  product: {
    title: string
    handle: string
    subtitle?: string
    description?: string
    status: typeof ProductStatus.DRAFT
    discountable: boolean
    external_id: string
    origin_country?: string
    material?: string
    weight?: number
    length?: number
    width?: number
    height?: number
    thumbnail?: string
    images?: { url: string }[]
    metadata: Record<string, string>
    options: { title: string; values: string[] }[]
    variants: {
      title: string
      sku?: string
      options: Record<string, string>
      manage_inventory: boolean
      allow_backorder: boolean
      prices: { amount: number; currency_code: string }[]
    }[]
  }
}

const HANDLE_SLUG = /[^a-z0-9]+/g

export function listingHandleForOfferId(offerId: string): string {
  const ascii = slugHandle(offerId)
  if (ascii.length >= 2) {
    return `import-${ascii}`
  }
  const digest = createHash("sha1").update(offerId).digest("hex").slice(0, 10)
  return `import-${digest}`
}

export function listingHandle(offerId: string, custom?: string): string {
  if (custom) {
    const slug = slugHandle(custom)
    if (slug.length >= 2) {
      return slug
    }
  }
  return listingHandleForOfferId(offerId)
}

export function storefrontPriceCurrencies(regionCodes: string[]): string[] {
  const codes = new Set(
    regionCodes.map((code) => code.toLowerCase()).filter(Boolean)
  )
  codes.add("eur")
  codes.add("usd")
  return [...codes]
}

export function listingPrices(
  amount: number,
  currencyCodes: string[]
): { amount: number; currency_code: string }[] {
  return storefrontPriceCurrencies(currencyCodes).map((currency_code) => ({
    amount,
    currency_code,
  }))
}

function slugHandle(value: string): string {
  return value
    .toLowerCase()
    .replace(HANDLE_SLUG, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
}

export function mapDropshipListing(body: unknown): MappedDropshipListing {
  if (!body || typeof body !== "object") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Listing body is required."
    )
  }

  const record = body as Record<string, unknown>
  const offerId = readRequiredString(record, "offer_id", 80)
  const title = readRequiredString(record, "title", 256)
  const description = readOptionalString(record, "description", 8000)
  const subtitle = readOptionalString(record, "subtitle", 256)
  const customHandle = readOptionalString(record, "handle", 72)
  const originUrl = readOptionalString(record, "origin_url", 500)
  const thumbnail = readOptionalString(record, "thumbnail", 500)
  const originCountry = readOptionalString(record, "origin_country", 8)
  const material = readOptionalString(record, "material", 80)
  const seoTitle = readOptionalString(record, "seo_title", 70)
  const seoDescription = readOptionalString(record, "seo_description", 320)
  const currency = (
    readOptionalString(record, "currency_code", 8) || "eur"
  ).toLowerCase()
  const optionTitle = readOptionalString(record, "option_title", 40) || "Title"
  const salesChannelId = readOptionalString(record, "sales_channel_id", 64)
  const salesChannelName = readOptionalString(record, "sales_channel_name", 80)
  const weight = readOptionalNumber(record, "weight")
  const length = readOptionalNumber(record, "length")
  const width = readOptionalNumber(record, "width")
  const height = readOptionalNumber(record, "height")
  const images = readImageUrls(record.images, thumbnail)
  const variants = readVariants(record.variants, optionTitle, currency)

  const handle = listingHandle(offerId, customHandle)
  const metadata: Record<string, string> = {
    fulfillment_mode: "dropship",
    source: "1688",
    offer_id: offerId,
  }
  if (originUrl) {
    metadata.origin_url = originUrl
  }
  if (seoTitle) {
    metadata.seo_title = seoTitle
  }
  if (seoDescription) {
    metadata.seo_description = seoDescription
  }

  return {
    handle,
    offer_id: offerId,
    sales_channel_id: salesChannelId,
    sales_channel_name: salesChannelName,
    product: {
      title,
      handle,
      subtitle,
      description,
      status: ProductStatus.DRAFT,
      discountable: true,
      external_id: offerId,
      origin_country: originCountry?.toUpperCase(),
      material,
      weight,
      length,
      width,
      height,
      thumbnail: thumbnail || images[0]?.url,
      images: images.length ? images : undefined,
      metadata,
      options: [
        {
          title: optionTitle,
          values: [...new Set(variants.map((variant) => variant.options[optionTitle]))],
        },
      ],
      variants,
    },
  }
}

function readVariants(
  value: unknown,
  optionTitle: string,
  currency: string
): MappedDropshipListing["product"]["variants"] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "At least one variant with a price is required."
    )
  }
  if (value.length > 50) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "A listing may include at most 50 variants."
    )
  }

  return value.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Variant ${index} is invalid.`
      )
    }
    const record = item as Record<string, unknown>
    const price = readRequiredNumber(record, "price")
    if (price < 0) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Variant ${index} price must be zero or greater.`
      )
    }
    const optionValue =
      readOptionalString(record, "option_value", 80) ||
      readOptionalString(record, "title", 80) ||
      "Default"
    const title = readOptionalString(record, "title", 80) || optionValue
    const sku = readOptionalString(record, "sku", 64)

    return {
      title,
      sku,
      options: { [optionTitle]: optionValue },
      manage_inventory: false,
      allow_backorder: true,
      prices: [{ amount: price, currency_code: currency }],
    }
  })
}

function readImageUrls(
  value: unknown,
  thumbnail?: string
): { url: string }[] {
  const urls: string[] = []
  if (thumbnail) {
    urls.push(thumbnail)
  }
  if (value == null) {
    return urls.map((url) => ({ url }))
  }
  if (!Array.isArray(value)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "images must be an array of URLs."
    )
  }
  for (const item of value.slice(0, 12)) {
    if (typeof item !== "string" || !item.trim()) {
      continue
    }
    const url = item.trim()
    if (!urls.includes(url)) {
      urls.push(url)
    }
  }
  return urls.map((url) => ({ url }))
}

function readRequiredString(
  record: Record<string, unknown>,
  key: string,
  maxLength: number
): string {
  const value = record[key]
  if (typeof value !== "string" || !value.trim()) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is required.`
    )
  }
  if (value.trim().length > maxLength) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is too long.`
    )
  }
  return value.trim()
}

function readOptionalString(
  record: Record<string, unknown>,
  key: string,
  maxLength: number
): string | undefined {
  const value = record[key]
  if (value == null || value === "") {
    return undefined
  }
  if (typeof value !== "string") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} must be a string.`
    )
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is too long.`
    )
  }
  return trimmed || undefined
}

function readRequiredNumber(record: Record<string, unknown>, key: string): number {
  const value = record[key]
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} must be a number.`
    )
  }
  return value
}

function readOptionalNumber(
  record: Record<string, unknown>,
  key: string
): number | undefined {
  const value = record[key]
  if (value == null || value === "") {
    return undefined
  }
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} must be a number zero or greater.`
    )
  }
  return value
}
