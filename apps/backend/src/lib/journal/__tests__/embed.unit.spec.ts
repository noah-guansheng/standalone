import { MedusaError } from "@medusajs/framework/utils"

import {
  assertAllowlistedEmbedUrl,
  deriveEmbedUrl,
  isAllowlistedEmbedHost,
} from "../embed"

describe("journal embed allowlist", () => {
  it("accepts YouTube and Vimeo hosts", () => {
    expect(isAllowlistedEmbedHost("youtube.com")).toBe(true)
    expect(isAllowlistedEmbedHost("www.youtube.com")).toBe(true)
    expect(isAllowlistedEmbedHost("youtu.be")).toBe(true)
    expect(isAllowlistedEmbedHost("youtube-nocookie.com")).toBe(true)
    expect(isAllowlistedEmbedHost("vimeo.com")).toBe(true)
    expect(isAllowlistedEmbedHost("player.vimeo.com")).toBe(true)
  })

  it("rejects other hosts", () => {
    expect(isAllowlistedEmbedHost("example.com")).toBe(false)
    expect(isAllowlistedEmbedHost("tiktok.com")).toBe(false)
  })

  it("derives a YouTube watch URL", () => {
    expect(
      deriveEmbedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
    ).toBe("https://www.youtube.com/embed/dQw4w9WgXcQ")
  })

  it("derives a youtu.be URL", () => {
    expect(deriveEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube.com/embed/dQw4w9WgXcQ"
    )
  })

  it("derives a Vimeo URL", () => {
    expect(deriveEmbedUrl("https://vimeo.com/123456789")).toBe(
      "https://player.vimeo.com/video/123456789"
    )
  })

  it("returns null for a non-allowlisted URL", () => {
    expect(deriveEmbedUrl("https://example.com/watch?v=abc")).toBeNull()
  })

  it("throws MedusaError for a rejected embed", () => {
    expect(() => assertAllowlistedEmbedUrl("https://tiktok.com/x")).toThrow(
      MedusaError
    )
  })
})
