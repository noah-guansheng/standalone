export function is1688ListingProduct(product: {
  handle?: string | null
  metadata?: Record<string, unknown> | null
}): boolean {
  if (product.metadata?.source === "1688") {
    return true
  }
  return typeof product.handle === "string" && product.handle.startsWith("import-")
}
