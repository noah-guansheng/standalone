import { BRAND_NAME } from "@lib/brand"
import { canonicalURL } from "./canonical"

export type BreadcrumbItem = {
  name: string
  path: string
}

/**
 * schema.org Organization for the site (home page + globally injected).
 */
export function buildOrganization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BRAND_NAME,
    url: canonicalURL("/"),
    logo: canonicalURL("/favicon.ico"),
  }
}

/**
 * schema.org BreadcrumbList built from an ordered path of crumbs.
 */
export function buildBreadcrumbs(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: canonicalURL(item.path),
    })),
  }
}

type ProductJsonLdInput = {
  product: {
    title?: string | null
    handle?: string | null
    description?: string | null
    thumbnail?: string | null
    images?: ({ url?: string | null } | null)[] | null
  }
  countryCode: string
  price?: {
    amount: number
    currencyCode: string
  } | null
  inStock: boolean
}

/**
 * schema.org Product with offers (price + availability) for PDPs.
 */
export function buildProductJsonLd({
  product,
  countryCode,
  price,
  inStock,
}: ProductJsonLdInput) {
  const images =
    product.images?.map((image) => image?.url).filter(Boolean) ?? []

  const json: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title ?? "",
    url: canonicalURL(`/${countryCode}/products/${product.handle}`),
    brand: {
      "@type": "Brand",
      name: BRAND_NAME,
    },
  }

  if (product.description) {
    json.description = product.description
  }

  if (images.length) {
    json.image = images
  } else if (product.thumbnail) {
    json.image = [product.thumbnail]
  }

  if (price) {
    json.offers = {
      "@type": "Offer",
      price: price.amount,
      priceCurrency: price.currencyCode.toUpperCase(),
      availability: inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    }
  }

  return json
}
