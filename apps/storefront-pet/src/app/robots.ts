import { MetadataRoute } from "next"

import { getBaseURL } from "@lib/util/env"

/**
 * Adult store crawl policy: the whole site is indexable (standard for the
 * category); nothing sensitive is server-rendered behind auth. Sitemap is
 * advertised so crawlers discover product and category URLs.
 */
export default function robots(): MetadataRoute.Robots {
  const baseURL = getBaseURL()

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Personal/authenticated areas live under the market prefix, e.g.
        // /dk/account. Wildcards block them across every market.
        disallow: ["/*/account", "/*/checkout", "/*/cart", "/*/order"],
      },
    ],
    sitemap: `${baseURL}/sitemap.xml`,
  }
}
