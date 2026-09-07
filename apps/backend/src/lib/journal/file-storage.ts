import { MedusaError } from "@medusajs/framework/utils"

import { JOURNAL_VIDEO_MAX_BYTES, JOURNAL_VIDEO_MIME_TYPES } from "./types"

export function isS3FileConfigured(
  env: NodeJS.ProcessEnv = process.env
): boolean {
  return Boolean(
    env.S3_FILE_URL &&
      env.S3_ACCESS_KEY_ID &&
      env.S3_SECRET_ACCESS_KEY &&
      env.S3_REGION &&
      env.S3_BUCKET
  )
}

export function assertProductionVideoStorage(input: {
  hasUploadedVideo: boolean
  nodeEnv?: string | null
  s3Configured?: boolean
}): void {
  if (!input.hasUploadedVideo) {
    return
  }
  if (input.nodeEnv !== "production") {
    return
  }
  if (input.s3Configured) {
    return
  }
  throw new MedusaError(
    MedusaError.Types.INVALID_DATA,
    "Production video publish requires S3 file storage."
  )
}

export function assertJournalVideoFile(input: {
  bytes?: number | null
  mime?: string | null
}): void {
  if (input.mime && !JOURNAL_VIDEO_MIME_TYPES.includes(input.mime as never)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Video must be an mp4 or webm file."
    )
  }
  if (typeof input.bytes === "number" && input.bytes > JOURNAL_VIDEO_MAX_BYTES) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Video must be 100 MB or smaller."
    )
  }
}
