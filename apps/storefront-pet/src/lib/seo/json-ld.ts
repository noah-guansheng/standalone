import { BRAND_NAME } from "@lib/brand"
import type { OfferAvailability } from "@lib/util/product-availability"
import { clipMetaDescription, plainText } from "@lib/util/product-seo"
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

export function buildFaqPage(items: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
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
  inStock?: boolean
  availability?: OfferAvailability
}

/**
 * schema.org Product with offers (price + availability) for PDPs.
 */
export function buildProductJsonLd({
  product,
  countryCode,
  price,
  inStock,
  availability,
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
    // Descriptions can run to thousands of chars (spec/safety text);
    // keep the leading summary so the JSON-LD payload stays lean.
    json.description = clipMetaDescription(
      plainText(product.description),
      500
    )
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
      availability: `https://schema.org/${
        availability ?? (inStock ? "InStock" : "OutOfStock")
      }`,
    }
  }

  return json
}

type ArticleJsonLdInput = {
  headline: string
  description?: string | null
  image?: string | null
  datePublished?: string | null
  dateModified?: string | null
  url: string
  brand: string
}

export function buildArticleJsonLd({
  headline,
  description,
  image,
  datePublished,
  dateModified,
  url,
  brand,
}: ArticleJsonLdInput) {
  const json: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    mainEntityOfPage: url,
    author: {
      "@type": "Organization",
      name: brand,
    },
  }
  if (description) {
    json.description = description
  }
  if (image) {
    json.image = [image]
  }
  if (datePublished) {
    json.datePublished = datePublished
  }
  if (dateModified) {
    json.dateModified = dateModified
  }
  return json
}

type VideoObjectJsonLdInput = {
  name: string
  description?: string | null
  thumbnailUrl?: string | null
  contentUrl?: string | null
  embedUrl?: string | null
  uploadDate?: string | null
}

export function buildVideoObjectJsonLd({
  name,
  description,
  thumbnailUrl,
  contentUrl,
  embedUrl,
  uploadDate,
}: VideoObjectJsonLdInput) {
  const json: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name,
  }
  if (description) {
    json.description = description
  }
  if (thumbnailUrl) {
    json.thumbnailUrl = thumbnailUrl
  }
  if (contentUrl) {
    json.contentUrl = contentUrl
  }
  if (embedUrl) {
    json.embedUrl = embedUrl
  }
  if (uploadDate) {
    json.uploadDate = uploadDate
  }
  return json
}
