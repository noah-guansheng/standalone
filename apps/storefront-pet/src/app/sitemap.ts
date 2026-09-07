import { MetadataRoute } from "next"

import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listJournalStories } from "@lib/data/journal"
import { listProducts } from "@lib/data/products"
import { getBaseURL } from "@lib/util/env"
import { isRetiredProductHandle } from "@lib/util/retired-product"
import { INDEXABLE_COUNTRY_CODE } from "@lib/seo/indexable-country"

/**
 * Sitemap covering crawlable storefront URLs for the indexable market
 * (`dk`) only: home, static pages, store listing, collections, categories,
 * and every product. Other country routes stay reachable but are omitted
 * here and sent with noindex. Product and category handles come from the
 * Medusa Store API so new catalog entries appear without code changes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseURL = getBaseURL().replace(/\/$/, "")

  const [categories, collections] = await Promise.all([
    listCategories().catch(() => []),
    listCollections({ fields: "handle" })
      .then((result) => result.collections ?? [])
      .catch(() => []),
  ])

  const countryCodes = [INDEXABLE_COUNTRY_CODE]

  if (!countryCodes.length) {
    return []
  }

  const entries: MetadataRoute.Sitemap = []

  const staticPaths = [
    "",
    "store",
    "about",
    "faq",
    "shipping",
    "returns",
    "privacy-policy",
    "contact",
    "terms-of-use",
    "journal",
  ]

  for (const countryCode of countryCodes) {
    for (const path of staticPaths) {
      entries.push({
        url: `${baseURL}/${countryCode}${path ? `/${path}` : ""}`,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.7,
      })
    }

    for (const collection of collections) {
      if (!collection.handle) continue
      entries.push({
        url: `${baseURL}/${countryCode}/collections/${collection.handle}`,
        changeFrequency: "weekly",
        priority: 0.7,
      })
    }

    for (const category of categories ?? []) {
      if (!category.handle) continue
      entries.push({
        url: `${baseURL}/${countryCode}/categories/${category.handle}`,
        changeFrequency: "weekly",
        priority: 0.6,
      })
    }

    try {
      const { response } = await listProducts({
        countryCode,
        queryParams: { limit: 100, fields: "handle" },
      })

      for (const product of response.products) {
        if (!product.handle || isRetiredProductHandle(product.handle)) continue
        entries.push({
          url: `${baseURL}/${countryCode}/products/${product.handle}`,
          changeFrequency: "daily",
          priority: 0.8,
        })
      }
    } catch {
      // A failing region should not take down the whole sitemap.
    }

    try {
      const { stories } = await listJournalStories({ limit: 200 })
      for (const story of stories) {
        if (!story.handle) continue
        entries.push({
          url: `${baseURL}/${countryCode}/journal/${story.handle}`,
          changeFrequency: "weekly",
          priority: 0.6,
        })
      }
    } catch {
      // A failing journal list should not take down the whole sitemap.
    }
  }

  return entries
}
