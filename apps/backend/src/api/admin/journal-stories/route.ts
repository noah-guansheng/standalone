import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { MedusaError } from "@medusajs/framework/utils"

import {
  createAdminStory,
  listAdminStories,
  type StoryWriteInput,
} from "../../../lib/journal/story-ops"
import type { StoryStatus } from "../../../lib/journal/types"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.query as {
    limit?: string
    offset?: string
    status?: string
  }
  const status =
    query.status === "draft" || query.status === "published"
      ? (query.status as StoryStatus)
      : undefined
  const result = await listAdminStories(req.scope, {
    limit: parseCount(query.limit, 20),
    offset: parseCount(query.offset, 0),
    status,
  })
  res.status(200).json(result)
}

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const story = await createAdminStory(req.scope, parseWriteBody(req.body))
  res.status(201).json({ story })
}

function parseCount(value: string | undefined, fallback: number): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback
}

function parseWriteBody(body: unknown): StoryWriteInput {
  if (!body || typeof body !== "object") {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid story payload.")
  }
  return body as StoryWriteInput
}
