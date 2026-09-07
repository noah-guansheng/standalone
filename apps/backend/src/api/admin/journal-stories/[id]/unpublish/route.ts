import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { unpublishAdminStory } from "../../../../../lib/journal/story-ops"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params as { id: string }
  const story = await unpublishAdminStory(req.scope, id)
  res.status(200).json({ story })
}
