import { is1688ListingProduct } from "../../lib/product-listing/is-1688-listing"

import { adminFetch } from "./admin-fetch"

export type ProductStatus = "draft" | "proposed" | "published" | "rejected"

export type AdminProduct = {
  id: string
  title: string
  handle: string
  status: ProductStatus
  metadata?: Record<string, unknown> | null
}

type ProductListResponse = {
  products: AdminProduct[]
  count: number
}

const LIST_PAGE = 100
const BATCH_CHUNK = 50
export const MAX_BATCH_IDS = 500

export async function collectProductIds(options: {
  status?: ProductStatus
  listingsOnly?: boolean
  max?: number
}): Promise<string[]> {
  const max = options.max ?? MAX_BATCH_IDS
  const ids: string[] = []
  let offset = 0
  let total = Number.POSITIVE_INFINITY

  while (offset < total && ids.length < max) {
    const params = new URLSearchParams({
      limit: String(LIST_PAGE),
      offset: String(offset),
      fields: "id,handle,status,metadata",
      order: "-created_at",
    })
    if (options.status) {
      params.append("status[]", options.status)
    }
    const data = await adminFetch<ProductListResponse>(
      `/admin/products?${params.toString()}`
    )
    total = data.count
    const page = options.listingsOnly
      ? data.products.filter(is1688ListingProduct)
      : data.products
    for (const product of page) {
      ids.push(product.id)
      if (ids.length >= max) {
        break
      }
    }
    offset += LIST_PAGE
    if (!data.products.length) {
      break
    }
  }

  return ids
}

export async function count1688Drafts(): Promise<number> {
  return (await collectProductIds({ status: "draft", listingsOnly: true })).length
}

export async function batchSetProductStatus(
  ids: string[],
  status: Extract<ProductStatus, "draft" | "published">
): Promise<void> {
  for (let index = 0; index < ids.length; index += BATCH_CHUNK) {
    const chunk = ids.slice(index, index + BATCH_CHUNK)
    await adminFetch("/admin/products/batch", {
      method: "POST",
      body: JSON.stringify({
        update: chunk.map((id) => ({ id, status })),
      }),
    })
  }
}
