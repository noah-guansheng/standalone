import { MetadataRoute } from "next"

import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { listProducts } from "@lib/data/products"
import { listRegions } from "@lib/data/regions"
import { getBaseURL } from "@lib/util/env"

/**
 * Sitemap covering every crawlable storefront URL: the home and static pages,
 * the store listing, collections, categories and every product, per market
 * (region country code). Product and category handles come from the Medusa
 * Store API so new catalog entries appear without code changes.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseURL = getBaseURL().replace(/\/$/, "")

  const [regions, categories, collections] = await Promise.all([
    listRegions().catch(() => []),
    listCategories().catch(() => []),
    listCollections({ fields: "handle" })
      .then((result) => result.collections ?? [])
      .catch(() => []),
  ])

  const countryCodes = Array.from(
    new Set(
      (regions ?? [])
        .flatMap((region) => region.countries ?? [])
        .map((country) => country?.iso_2)
        .filter(Boolean) as string[]
    )
  )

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
        if (!product.handle) continue
        entries.push({
          url: `${baseURL}/${countryCode}/products/${product.handle}`,
          changeFrequency: "daily",
          priority: 0.8,
        })
      }
    } catch {
      // A failing region should not take down the whole sitemap.
    }
  }

  return entries
}
