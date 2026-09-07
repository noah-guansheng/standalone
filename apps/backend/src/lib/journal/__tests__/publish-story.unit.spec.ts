import { MedusaError } from "@medusajs/framework/utils"

import { assertStoryPublishable } from "../publish-story"
import type { PublishStoryInput } from "../types"

const base: PublishStoryInput = {
  title: "Quiet evening",
  handle: "quiet-evening",
  seo_title: "Quiet evening | Xandria",
  seo_description: "A short journal story about a quiet evening.",
  body: "Take a slow evening with a warm light nearby.",
  cover_file_id: "file_cover",
  type: "article",
  product_ids: ["prod_1"],
  channel_kind: "adult",
}

describe("assertStoryPublishable", () => {
  it("accepts a complete adult article", () => {
    expect(() => assertStoryPublishable(base)).not.toThrow()
  })

  it("rejects a missing body", () => {
    expect(() => assertStoryPublishable({ ...base, body: "   " })).toThrow(
      MedusaError
    )
  })

  it("rejects publish without products", () => {
    expect(() => assertStoryPublishable({ ...base, product_ids: [] })).toThrow(
      MedusaError
    )
  })

  it("rejects an article that still has video fields", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        video_file_id: "file_video",
      })
    ).toThrow(MedusaError)
  })

  it("rejects adult video without an uploaded file", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        embed_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      })
    ).toThrow(MedusaError)
  })

  it("rejects adult video with an embed URL even when a file is present", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        video_file_id: "file_video",
        embed_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      })
    ).toThrow(MedusaError)
  })

  it("accepts adult video with an uploaded file and empty embed", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        video_file_id: "file_video",
        embed_url: "",
        video_mime: "video/mp4",
        video_bytes: 1024,
      })
    ).not.toThrow()
  })

  it("accepts pet video with an allowlisted embed", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        channel_kind: "pet",
        type: "video",
        embed_url: "https://vimeo.com/123456789",
      })
    ).not.toThrow()
  })

  it("accepts pet video with an uploaded file", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        channel_kind: "pet",
        type: "video",
        video_file_id: "file_video",
        video_mime: "video/webm",
      })
    ).not.toThrow()
  })

  it("rejects pet video with a non-allowlisted embed and no file", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        channel_kind: "pet",
        type: "video",
        embed_url: "https://example.com/watch",
      })
    ).toThrow(MedusaError)
  })

  it("rejects production publish of an uploaded video when S3 is unset", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        video_file_id: "file_video",
        video_mime: "video/mp4",
        node_env: "production",
        s3_configured: false,
      })
    ).toThrow(MedusaError)
  })

  it("allows production publish of an uploaded video when S3 is set", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        video_file_id: "file_video",
        video_mime: "video/mp4",
        node_env: "production",
        s3_configured: true,
      })
    ).not.toThrow()
  })

  it("rejects a video larger than 100 MB", () => {
    expect(() =>
      assertStoryPublishable({
        ...base,
        type: "video",
        video_file_id: "file_video",
        video_mime: "video/mp4",
        video_bytes: 101 * 1024 * 1024,
      })
    ).toThrow(MedusaError)
  })
})
