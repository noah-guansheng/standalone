import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { retrieveStoreStory } from "../../../../lib/journal/story-ops"

type StoreJournalRequest = MedusaRequest & {
  publishable_key_context?: { sales_channel_ids?: string[] }
}

export async function GET(req: StoreJournalRequest, res: MedusaResponse) {
  const { handle } = req.params as { handle: string }
  const channelIds = req.publishable_key_context?.sales_channel_ids ?? []
  const story = await retrieveStoreStory(req.scope, handle, channelIds)
  res.status(200).json({ story })
}
