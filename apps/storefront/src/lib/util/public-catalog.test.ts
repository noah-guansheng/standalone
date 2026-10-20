import assert from "node:assert/strict"
import { test } from "node:test"

import { HttpTypes } from "@medusajs/types"

import {
  publicProductMetadata,
  toPublicCategory,
  toPublicCollection,
  toPublicProduct,
  withPublicLineItemProducts,
} from "./public-catalog"

test("publicProductMetadata keeps only SEO keys", () => {
  assert.equal(publicProductMetadata(null), null)
  assert.equal(
    publicProductMetadata({
      dropship_supplier: "hidden",
      bigbuy_sku: "BB-1",
    }),
    null
  )
  assert.deepEqual(
    publicProductMetadata({
      seo_title: "Aura Pebble",
      seo_description: "Quiet wellness",
      fulfillment_mode: "dropship",
    }),
    { seo_title: "Aura Pebble", seo_description: "Quiet wellness" }
  )
})

test("toPublicProduct drops status and ops metadata", () => {
  const product = {
    id: "prod_1",
    handle: "pjur-toy-care-spray-100",
    title: "Draft care spray",
    status: "draft",
    metadata: {
      seo_title: "Care spray",
      dropship_supplier: "secret",
      bigbuy_sku: "BB-9",
      fulfillment_mode: "dropship",
      supplier: "ops",
    },
    categories: [
      {
        id: "pcat_1",
        handle: "care",
        name: "Care",
        products: [{ handle: "nested-draft", status: "draft" }],
        metadata: { channel: "adult" },
      },
    ],
    collection: {
      id: "pcol_1",
      handle: "bestsellers",
      title: "Bestsellers",
      products: [{ handle: "nested-draft", status: "draft" }],
      metadata: { channel: "adult" },
    },
  } as unknown as HttpTypes.StoreProduct

  const publicProduct = toPublicProduct(product)

  assert.equal("status" in publicProduct, false)
  assert.deepEqual(publicProduct.metadata, { seo_title: "Care spray" })
  assert.equal("products" in (publicProduct.categories?.[0] ?? {}), false)
  assert.equal("metadata" in (publicProduct.categories?.[0] ?? {}), false)
  assert.equal("products" in (publicProduct.collection ?? {}), false)
  assert.equal("metadata" in (publicProduct.collection ?? {}), false)
})

test("toPublicCategory drops nested products and metadata, including children", () => {
  const category = {
    id: "pcat_root",
    handle: "comfort-gels",
    name: "Comfort gels",
    products: [
      { handle: "after-balm", status: "draft", metadata: { bigbuy_sku: "x" } },
    ],
    metadata: { channel: "adult" },
    category_children: [
      {
        id: "pcat_child",
        handle: "care",
        name: "Care",
        products: [{ handle: "soft-travel-pouch", status: "draft" }],
        metadata: { channel: "adult" },
      },
    ],
    parent_category: {
      id: "pcat_parent",
      handle: "store",
      name: "Store",
      products: [{ handle: "helix-pair", status: "draft" }],
      metadata: { channel: "adult" },
    },
  } as unknown as HttpTypes.StoreProductCategory

  const publicCategory = toPublicCategory(category)

  assert.equal(publicCategory.handle, "comfort-gels")
  assert.equal("products" in publicCategory, false)
  assert.equal("metadata" in publicCategory, false)
  assert.equal("products" in (publicCategory.category_children?.[0] ?? {}), false)
  assert.equal("metadata" in (publicCategory.category_children?.[0] ?? {}), false)
  assert.equal("products" in (publicCategory.parent_category ?? {}), false)
  assert.equal("metadata" in (publicCategory.parent_category ?? {}), false)
})

test("toPublicCollection drops nested products and metadata", () => {
  const collection = {
    id: "pcol_1",
    handle: "bestsellers",
    title: "Bestsellers",
    products: [{ handle: "after-balm", status: "draft" }],
    metadata: { channel: "adult" },
  } as unknown as HttpTypes.StoreCollection

  const publicCollection = toPublicCollection(collection)

  assert.equal(publicCollection.handle, "bestsellers")
  assert.equal("products" in publicCollection, false)
  assert.equal("metadata" in publicCollection, false)
})

test("withPublicLineItemProducts sanitizes embedded line-item products", () => {
  const cart = withPublicLineItemProducts({
    id: "cart_1",
    items: [
      {
        id: "item_1",
        product: {
          id: "prod_1",
          status: "published",
          metadata: {
            seo_description: "Public",
            dropship_supplier: "hidden",
          },
        },
      },
      { id: "item_2" },
    ],
  })

  const first = cart.items?.[0] as {
    product?: { status?: unknown; metadata?: Record<string, unknown> | null }
  }
  assert.equal("status" in (first.product ?? {}), false)
  assert.deepEqual(first.product?.metadata, { seo_description: "Public" })
})
