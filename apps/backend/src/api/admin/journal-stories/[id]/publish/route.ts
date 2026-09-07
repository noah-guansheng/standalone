import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { publishAdminStory } from "../../../../../lib/journal/story-ops"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params as { id: string }
  const story = await publishAdminStory(req.scope, id)
  res.status(200).json({ story })
}
