import { getBaseURL } from "@lib/util/env"

/** Absolute canonical URL for a storefront path, e.g. `/dk/store`. */
export function canonicalURL(path: string): string {
  const base = getBaseURL().replace(/\/$/, "")
  return `${base}${path.startsWith("/") ? path : `/${path}`}`
}
