"use server"

import { sdk } from "@lib/config"

export type JournalStoryProduct = {
  id: string
  handle: string
  title: string
  thumbnail: string | null
}

export type JournalStory = {
  id: string
  handle: string
  title: string
  subtitle: string | null
  seo_title: string
  seo_description: string
  body: string
  type: "article" | "video"
  cover_url: string | null
  video_url: string | null
  embed_url: string | null
  published_at: string | null
  products: JournalStoryProduct[]
}

export async function listJournalStories(query?: {
  limit?: number
  offset?: number
  product_id?: string
}): Promise<{ stories: JournalStory[]; count: number }> {
  try {
    return await sdk.client.fetch<{ stories: JournalStory[]; count: number }>(
      "/store/journal-stories",
      {
        method: "GET",
        query: {
          limit: query?.limit ?? 20,
          offset: query?.offset ?? 0,
          ...(query?.product_id ? { product_id: query.product_id } : {}),
        },
        cache: "no-store",
      }
    )
  } catch {
    return { stories: [], count: 0 }
  }
}

export async function retrieveJournalStory(
  handle: string
): Promise<JournalStory | null> {
  try {
    const data = await sdk.client.fetch<{ story: JournalStory }>(
      `/store/journal-stories/${handle}`,
      {
        method: "GET",
        cache: "no-store",
      }
    )
    return data.story ?? null
  } catch {
    return null
  }
}
