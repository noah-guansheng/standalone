const META_DESCRIPTION_MAX = 160

export function plainText(value?: string | null): string {
  if (!value) {
    return ""
  }
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function clipMetaDescription(
  value: string,
  max = META_DESCRIPTION_MAX
): string {
  if (value.length <= max) {
    return value
  }
  const budget = Math.max(70, max - 3)
  const sliced = value.slice(0, budget)
  const lastSpace = sliced.lastIndexOf(" ")
  const cut = lastSpace >= 70 ? sliced.slice(0, lastSpace) : sliced
  return `${cut.replace(/[.,;: ]+$/, "")}...`
}

export function productSeoMetadata(product: {
  title?: string | null
  description?: string | null
  metadata?: Record<string, unknown> | null
  categories?: { description?: string | null }[] | null
}): { title?: string; description?: string } {
  const meta = product.metadata
  const title =
    typeof meta?.seo_title === "string" && meta.seo_title.trim()
      ? meta.seo_title.trim()
      : undefined
  const seoDescription =
    typeof meta?.seo_description === "string" ? meta.seo_description.trim() : ""
  const fromSeo =
    seoDescription && seoDescription !== (product.title ?? "").trim()
      ? seoDescription
      : ""
  const fromBody = plainText(product.description)
  const fromCategory = plainText(
    product.categories?.find((category) => category.description)?.description
  )
  const description = clipMetaDescription(fromSeo || fromBody || fromCategory)
  return { title, description: description || undefined }
}
