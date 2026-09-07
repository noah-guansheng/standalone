import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  retrieveAdminStory,
  type StoryWriteInput,
  updateAdminStory,
} from "../../../../lib/journal/story-ops"

type StoryParams = { id: string }

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params as StoryParams
  const story = await retrieveAdminStory(req.scope, id)
  res.status(200).json({ story })
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params as StoryParams
  const story = await updateAdminStory(req.scope, id, parseWriteBody(req.body))
  res.status(200).json({ story })
}

function parseWriteBody(body: unknown): StoryWriteInput {
  if (!body || typeof body !== "object") {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid story payload.")
  }
  return body as StoryWriteInput
}
