import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import type { IFileModuleService } from "@medusajs/framework/types"

import {
  decodeProductImportCsv,
  sanitizeProductImportCsv,
} from "../../../../lib/product-import/sanitize-csv"

type ImportBody = {
  file_key?: string
  originalname?: string
  extension?: string
  size?: number
  mime_type?: string
}

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
  }) => Promise<{ data: Record<string, unknown>[] }>
}

type Logger = {
  info: (message: string) => void
  error: (message: string) => void
}

const DEFAULT_SALES_CHANNEL_NAME = "Default Sales Channel"

/**
 * Sanitize Admin product CSV uploads before Medusa's import workflow.
 * 1688 dumps omit variant titles and put Chinese handles in Product Id.
 */
export async function sanitizeProductImport(
  req: MedusaRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) {
  const body = (req.validatedBody ?? req.body) as ImportBody | undefined
  const fileKey = body?.file_key
  if (!fileKey) {
    return next()
  }

  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger

  try {
    const file = req.scope.resolve(Modules.FILE) as IFileModuleService
    const buffer = await file.getAsBuffer(fileKey)
    const decoded = decodeProductImportCsv(buffer)
    const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as Query
    const salesChannelId = await resolveDefaultSalesChannelId(query)
    const shippingProfileId = await resolveShippingProfileId(query)

    const result = sanitizeProductImportCsv(decoded.text, {
      salesChannelId,
      shippingProfileId,
    })

    if (!result.changed && decoded.encoding === "utf-8") {
      return next()
    }

    const utf8Csv = result.csv.startsWith("\uFEFF")
      ? result.csv
      : `\uFEFF${result.csv}`
    const created = await file.createFiles({
      filename: sanitizedFilename(body.originalname),
      mimeType: "text/csv; charset=utf-8",
      content: utf8Csv,
    })
    const createdId = Array.isArray(created) ? created[0]?.id : created.id
    if (!createdId) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        "Product import CSV rewrite did not return a file id."
      )
    }

    body.file_key = createdId
    body.size = Buffer.byteLength(utf8Csv)
    if (req.body && typeof req.body === "object") {
      ;(req.body as ImportBody).file_key = createdId
      ;(req.body as ImportBody).size = body.size
    }

    logger.info(
      `[product-import] sanitized CSV encoding=${decoded.encoding} rows=${result.stats.rowCount} clearedProductIds=${result.stats.clearedProductIds} filledVariantTitles=${result.stats.filledVariantTitles} slugifiedHandles=${result.stats.slugifiedHandles} forcedDraft=${result.stats.forcedDraft}`
    )
    return next()
  } catch (error) {
    if (error instanceof MedusaError) {
      return next(error)
    }
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[product-import] sanitize failed: ${message}`)
    return next(
      new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Product import CSV could not be read: ${message}`
      )
    )
  }
}

async function resolveDefaultSalesChannelId(
  query: Query
): Promise<string | undefined> {
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const preferred =
    data.find((channel) => channel.name === DEFAULT_SALES_CHANNEL_NAME) ??
    data[0]
  return preferred ? String(preferred.id) : undefined
}

async function resolveShippingProfileId(
  query: Query
): Promise<string | undefined> {
  const { data } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  return data[0] ? String(data[0].id) : undefined
}

function sanitizedFilename(originalname: string | undefined): string {
  const base = originalname?.trim() || "products.csv"
  return base.toLowerCase().endsWith(".csv")
    ? `sanitized-${base}`
    : `sanitized-${base}.csv`
}
