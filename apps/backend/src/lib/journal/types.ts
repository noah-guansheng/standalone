export type StoryType = "article" | "video"
export type StoryStatus = "draft" | "published"
export type StoryChannelKind = "adult" | "pet"

export type PublishStoryInput = {
  title?: string | null
  handle?: string | null
  seo_title?: string | null
  seo_description?: string | null
  body?: string | null
  cover_file_id?: string | null
  type?: StoryType | string | null
  video_file_id?: string | null
  embed_url?: string | null
  product_ids?: string[] | null
  channel_kind: StoryChannelKind
  node_env?: string | null
  s3_configured?: boolean
  video_bytes?: number | null
  video_mime?: string | null
}

export const JOURNAL_VIDEO_MAX_BYTES = 100 * 1024 * 1024
export const JOURNAL_VIDEO_MIME_TYPES = ["video/mp4", "video/webm"] as const
