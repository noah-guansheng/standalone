import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { listStoreStories } from "../../../lib/journal/story-ops"

type StoreJournalRequest = MedusaRequest & {
  publishable_key_context?: { sales_channel_ids?: string[] }
}

export async function GET(req: StoreJournalRequest, res: MedusaResponse) {
  const query = req.query as {
    limit?: string
    offset?: string
    product_id?: string
  }
  const channelIds = req.publishable_key_context?.sales_channel_ids ?? []
  const result = await listStoreStories(req.scope, {
    channelIds,
    limit: parseCount(query.limit, 20),
    offset: parseCount(query.offset, 0),
    productId: typeof query.product_id === "string" ? query.product_id : undefined,
  })
  res.status(200).json(result)
}

function parseCount(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}
