import { MedusaError } from "@medusajs/framework/utils"

import { deriveEmbedUrl } from "./embed"
import { assertJournalVideoFile, assertProductionVideoStorage } from "./file-storage"
import type { PublishStoryInput, StoryType } from "./types"

function requiredText(value: string | null | undefined, label: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${label} is required to publish.`
    )
  }
  return value.trim()
}

function normalizeType(value: PublishStoryInput["type"]): StoryType {
  if (value === "article" || value === "video") {
    return value
  }
  throw new MedusaError(
    MedusaError.Types.INVALID_DATA,
    "Story type must be article or video."
  )
}

export function assertStoryPublishable(input: PublishStoryInput): void {
  requiredText(input.title, "Title")
  requiredText(input.handle, "Handle")
  requiredText(input.seo_title, "SEO title")
  requiredText(input.seo_description, "SEO description")
  requiredText(input.body, "Body")
  requiredText(input.cover_file_id, "Cover image")

  const productIds = (input.product_ids ?? []).filter(Boolean)
  if (!productIds.length) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Publish requires at least one linked product."
    )
  }

  const type = normalizeType(input.type)
  const videoFileId = input.video_file_id?.trim() || null
  const embedUrl = input.embed_url?.trim() || null

  if (type === "article") {
    if (videoFileId || embedUrl) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Article stories cannot include video or an embed URL."
      )
    }
    return
  }

  if (input.channel_kind === "adult") {
    if (!videoFileId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Adult video stories require an uploaded mp4 or webm file."
      )
    }
    if (embedUrl) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Adult video stories cannot use a third-party embed URL."
      )
    }
    assertJournalVideoFile({
      bytes: input.video_bytes,
      mime: input.video_mime,
    })
    assertProductionVideoStorage({
      hasUploadedVideo: true,
      nodeEnv: input.node_env,
      s3Configured: input.s3_configured,
    })
    return
  }

  if (!videoFileId && !embedUrl) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Pet video stories require an uploaded file or a YouTube or Vimeo link."
    )
  }
  if (embedUrl && !deriveEmbedUrl(embedUrl)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Embed URL must be a YouTube or Vimeo link."
    )
  }
  if (videoFileId) {
    assertJournalVideoFile({
      bytes: input.video_bytes,
      mime: input.video_mime,
    })
    assertProductionVideoStorage({
      hasUploadedVideo: true,
      nodeEnv: input.node_env,
      s3Configured: input.s3_configured,
    })
  }
}
