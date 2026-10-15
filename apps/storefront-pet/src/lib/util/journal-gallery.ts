import type { HttpTypes } from "@medusajs/types"

import type { JournalMarkdownImage } from "./journal-markdown"

export type JournalGallerySource = "cover" | "body" | "product"

export type JournalGalleryImage = {
  id: string
  url: string
  alt: string
  source: JournalGallerySource
}

export type JournalGalleryInput = {
  coverUrl?: string | null
  coverAlt: string
  bodyImages: JournalMarkdownImage[]
  productImages: JournalMarkdownImage[]
}

/**
 * Dedupe key ignores signed-query variants of the same file.
 */
export function normalizeJournalImageKey(url: string): string {
  try {
    const parsed = new URL(url)
    return `${parsed.protocol}//${parsed.host}${parsed.pathname}`
  } catch {
    return url.trim()
  }
}

/**
 * Merge cover, then markdown body images, then linked product gallery
 * images. First URL for a normalized key wins.
 */
export function collectJournalGalleryImages(
  input: JournalGalleryInput
): JournalGalleryImage[] {
  const images: JournalGalleryImage[] = []
  const seen = new Set<string>()

  const add = (
    url: string | null | undefined,
    alt: string,
    source: JournalGallerySource
  ) => {
    const trimmed = url?.trim()
    if (!trimmed) {
      return
    }
    const key = normalizeJournalImageKey(trimmed)
    if (!key || seen.has(key)) {
      return
    }
    seen.add(key)
    images.push({
      id: `${source}-${images.length + 1}`,
      url: trimmed,
      alt: alt.trim() || input.coverAlt,
      source,
    })
  }

  add(input.coverUrl, input.coverAlt, "cover")
  for (const image of input.bodyImages) {
    add(image.url, image.alt || input.coverAlt, "body")
  }
  for (const image of input.productImages) {
    add(image.url, image.alt || input.coverAlt, "product")
  }
  return images
}

/**
 * Prefer the full Store product gallery. Fall back to thumbnail only when
 * Medusa has no `images[]` for that product.
 */
export function productGalleryImages(
  products: HttpTypes.StoreProduct[]
): JournalMarkdownImage[] {
  const images: JournalMarkdownImage[] = []

  for (const product of products) {
    const title = product.title?.trim() || ""
    if (product.images?.length) {
      for (const image of product.images) {
        if (image.url) {
          images.push({ url: image.url, alt: title })
        }
      }
      continue
    }
    if (product.thumbnail) {
      images.push({ url: product.thumbnail, alt: title })
    }
  }

  return images
}
