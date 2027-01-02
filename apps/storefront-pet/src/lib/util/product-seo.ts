const META_DESCRIPTION_MAX = 160
// Below this length a meta description is too thin to stand on its own;
// one factual service sentence is appended (no product claims invented).
const META_DESCRIPTION_MIN = 120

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

export function productSeoMetadata(
  product: {
    title?: string | null
    description?: string | null
    metadata?: Record<string, unknown> | null
    categories?: { description?: string | null }[] | null
  },
  options?: { descriptionSuffix?: string }
): { title?: string; description?: string } {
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
  const base = fromSeo || fromBody || fromCategory
  // Thin descriptions (one short sentence, common on CJ-sourced listings)
  // get one factual service sentence appended so the meta description is
  // not just a fragment. The suffix states a store-level service fact,
  // never a product parameter, and the result is still clipped to 160 chars.
  const suffix = options?.descriptionSuffix?.trim()
  const completed =
    base && suffix && base.length < META_DESCRIPTION_MIN
      ? `${base} ${suffix}`
      : base
  const description = clipMetaDescription(completed)
  return { title, description: description || undefined }
}
