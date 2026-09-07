import { createHash } from "node:crypto"
import { parse } from "csv-parse/sync"

const HANDLE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DEFAULT_VARIANT_TITLE = "Default"

const ID_PREFIX = {
  product: "prod",
  variant: "variant",
  type: "ptyp",
  collection: "pcol",
  tag: "ptag",
  salesChannel: "sc",
  shippingProfile: "sp",
} as const

export type ProductImportSanitizeOptions = {
  salesChannelId?: string
  shippingProfileId?: string
}

export type ProductImportSanitizeStats = {
  rowCount: number
  clearedProductIds: number
  filledVariantTitles: number
  slugifiedHandles: number
  assignedSalesChannels: number
  forcedDraft: number
}

export type ProductImportSanitizeResult = {
  csv: string
  changed: boolean
  stats: ProductImportSanitizeStats
}

export type ProductImportCsvEncoding = "utf-8" | "utf-16le" | "gb18030"

export type ProductImportCsvDecode = {
  text: string
  encoding: ProductImportCsvEncoding
}

/**
 * 1688 / Excel-on-Windows dumps are often GBK/GB18030 without a BOM.
 * Decoding those bytes as UTF-8 stores mojibake in product titles.
 */
export function decodeProductImportCsv(buffer: Buffer): ProductImportCsvDecode {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xef &&
    buffer[1] === 0xbb &&
    buffer[2] === 0xbf
  ) {
    return { text: buffer.subarray(3).toString("utf8"), encoding: "utf-8" }
  }

  if (buffer.length >= 2 && buffer[0] === 0xff && buffer[1] === 0xfe) {
    return {
      text: buffer.subarray(2).toString("utf16le"),
      encoding: "utf-16le",
    }
  }

  try {
    return {
      text: new TextDecoder("utf-8", { fatal: true }).decode(buffer),
      encoding: "utf-8",
    }
  } catch {
    return {
      text: new TextDecoder("gb18030").decode(buffer),
      encoding: "gb18030",
    }
  }
}

/**
 * Rewrite a Medusa Admin product CSV so 1688 / wholesale dumps can create
 * products instead of 500ing on missing variant titles or updating a
 * non-existent `product_id` that is actually a Chinese handle.
 */
export function sanitizeProductImportCsv(
  input: string,
  options: ProductImportSanitizeOptions = {}
): ProductImportSanitizeResult {
  const parsed = parse(input, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_column_count: true,
    relax_quotes: true,
  }) as Record<string, string>[]

  const stats: ProductImportSanitizeStats = {
    rowCount: parsed.length,
    clearedProductIds: 0,
    filledVariantTitles: 0,
    slugifiedHandles: 0,
    assignedSalesChannels: 0,
    forcedDraft: 0,
  }

  if (!parsed.length) {
    return { csv: input, changed: false, stats }
  }

  const headers = Object.keys(parsed[0])
  const handleByProductKey = new Map<string, string>()
  const usedHandles = new Set<string>()

  const rows = parsed.map((row, index) => {
    const next = { ...row }
    const originalId = readColumn(next, "Product Id")
    const originalHandle = readColumn(next, "Product Handle")
    const productKey =
      originalId || originalHandle || readColumn(next, "Product External Id") || `row-${index}`

    if (originalId && !isMedusaId(originalId, ID_PREFIX.product)) {
      writeColumn(next, "Product Id", "", headers)
      stats.clearedProductIds += 1
    }

    const variantId = readColumn(next, "Variant Id")
    if (variantId && !isMedusaId(variantId, ID_PREFIX.variant)) {
      writeColumn(next, "Variant Id", "", headers)
    }

    clearUnlessMedusaId(next, "Product Type Id", ID_PREFIX.type, headers)
    clearUnlessMedusaId(next, "Product Collection Id", ID_PREFIX.collection, headers)
    clearUnlessMedusaId(next, "Product Tag 1", ID_PREFIX.tag, headers)

    const existingHandle = readColumn(next, "Product Handle")
    if (!existingHandle || !HANDLE_PATTERN.test(existingHandle)) {
      let handle = handleByProductKey.get(productKey)
      if (!handle) {
        handle = uniqueHandle(
          buildHandle(next, index),
          usedHandles
        )
        handleByProductKey.set(productKey, handle)
        usedHandles.add(handle)
      }
      writeColumn(next, "Product Handle", handle, headers)
      stats.slugifiedHandles += 1
    } else {
      handleByProductKey.set(productKey, existingHandle)
      usedHandles.add(existingHandle)
    }

    if (!readColumn(next, "Variant Title")) {
      writeColumn(
        next,
        "Variant Title",
        fallbackVariantTitle(next),
        headers
      )
      stats.filledVariantTitles += 1
    }

    if (!readColumn(next, "Product Title")) {
      writeColumn(
        next,
        "Product Title",
        readColumn(next, "Product Handle") || `Imported product ${index + 1}`,
        headers
      )
    }

    const salesChannel = readColumn(next, "Product Sales Channel 1")
    if (
      options.salesChannelId &&
      (!salesChannel || !isMedusaId(salesChannel, ID_PREFIX.salesChannel))
    ) {
      writeColumn(next, "Product Sales Channel 1", options.salesChannelId, headers)
      stats.assignedSalesChannels += 1
    } else if (salesChannel && !isMedusaId(salesChannel, ID_PREFIX.salesChannel)) {
      writeColumn(next, "Product Sales Channel 1", "", headers)
    }

    const shippingProfile = readColumn(next, "Shipping Profile Id")
    if (
      options.shippingProfileId &&
      (!shippingProfile || !isMedusaId(shippingProfile, ID_PREFIX.shippingProfile))
    ) {
      writeColumn(next, "Shipping Profile Id", options.shippingProfileId, headers)
    } else if (
      shippingProfile &&
      !isMedusaId(shippingProfile, ID_PREFIX.shippingProfile)
    ) {
      writeColumn(next, "Shipping Profile Id", "", headers)
    }

    const isCreate = !isMedusaId(
      readColumn(next, "Product Id"),
      ID_PREFIX.product
    )
    if (isCreate) {
      const status = readColumn(next, "Product Status").toLowerCase()
      if (status !== "draft") {
        writeColumn(next, "Product Status", "draft", headers)
        stats.forcedDraft += 1
      }
    }
    const manageInventory = readColumn(next, "Variant Manage Inventory")
    const allowBackorder = readColumn(next, "Variant Allow Backorder")
    if (
      isCreate &&
      isTruthy(manageInventory) &&
      !isTruthy(allowBackorder)
    ) {
      writeColumn(next, "Variant Allow Backorder", "TRUE", headers)
    }

    return next
  })

  const csv = stringifyCsv(headers, rows)
  const changed = csv !== input
  return { csv, changed, stats }
}

export function isMedusaId(value: string, prefix: string): boolean {
  return new RegExp(`^${prefix}_[0-9A-Z]+$`, "i").test(value.trim())
}

function clearUnlessMedusaId(
  row: Record<string, string>,
  column: string,
  prefix: string,
  headers: string[]
) {
  const value = readColumn(row, column)
  if (value && !isMedusaId(value, prefix)) {
    writeColumn(row, column, "", headers)
  }
}

function fallbackVariantTitle(row: Record<string, string>): string {
  return (
    readColumn(row, "Variant Option 1 Value") ||
    readColumn(row, "Variant SKU") ||
    readColumn(row, "Product Title") ||
    DEFAULT_VARIANT_TITLE
  )
}

function buildHandle(row: Record<string, string>, index: number): string {
  const seed =
    readColumn(row, "Product External Id") ||
    readColumn(row, "Variant SKU") ||
    readColumn(row, "Product Handle") ||
    readColumn(row, "Product Title") ||
    `product-${index + 1}`
  const ascii = seed
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
  if (ascii.length >= 2) {
    return `import-${ascii}`
  }
  const digest = createHash("sha1").update(seed).digest("hex").slice(0, 10)
  return `import-${digest}`
}

function uniqueHandle(candidate: string, used: Set<string>): string {
  if (!used.has(candidate)) {
    return candidate
  }
  let suffix = 2
  while (used.has(`${candidate}-${suffix}`)) {
    suffix += 1
  }
  return `${candidate}-${suffix}`
}

function readColumn(row: Record<string, string>, name: string): string {
  const target = name.toLowerCase()
  const key = Object.keys(row).find((column) => column.toLowerCase() === target)
  if (!key) {
    return ""
  }
  return String(row[key] ?? "").trim()
}

function writeColumn(
  row: Record<string, string>,
  name: string,
  value: string,
  headers: string[]
) {
  const target = name.toLowerCase()
  const existing = Object.keys(row).find((column) => column.toLowerCase() === target)
  if (existing) {
    row[existing] = value
    return
  }
  const header = headers.find((column) => column.toLowerCase() === target) ?? name
  row[header] = value
  if (!headers.includes(header)) {
    headers.push(header)
  }
}

function isTruthy(value: string): boolean {
  return ["true", "1", "yes"].includes(value.trim().toLowerCase())
}

function stringifyCsv(
  headers: string[],
  rows: Record<string, string>[]
): string {
  const lines = [headers.map(escapeCsvCell).join(",")]
  for (const row of rows) {
    lines.push(headers.map((header) => escapeCsvCell(row[header] ?? "")).join(","))
  }
  return `${lines.join("\n")}\n`
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}
