import { MedusaError, ProductStatus } from "@medusajs/framework/utils"

import {
  listingHandle,
  listingHandleForOfferId,
  listingPrices,
  mapDropshipListing,
  storefrontPriceCurrencies,
} from "../map-dropship-listing"

describe("listingHandleForOfferId", () => {
  it("prefixes a numeric offer id", () => {
    expect(listingHandleForOfferId("709527371507")).toBe("import-709527371507")
  })

  it("hashes a non-ascii offer id", () => {
    expect(listingHandleForOfferId("测试")).toMatch(/^import-[a-f0-9]{10}$/)
  })
})

describe("listingHandle", () => {
  it("uses a custom SEO slug when provided", () => {
    expect(listingHandle("709527371507", "Quiet Massage Stone")).toBe(
      "quiet-massage-stone"
    )
  })

  it("falls back to import handle when the custom slug is empty", () => {
    expect(listingHandle("709527371507", "--")).toBe("import-709527371507")
  })
})

describe("listingPrices", () => {
  it("writes the same amount for every storefront currency", () => {
    expect(listingPrices(12.5, ["eur"])).toEqual([
      { amount: 12.5, currency_code: "eur" },
      { amount: 12.5, currency_code: "usd" },
    ])
  })

  it("always includes eur and usd", () => {
    expect(storefrontPriceCurrencies([])).toEqual(["eur", "usd"])
  })
})

describe("mapDropshipListing", () => {
  const base = {
    offer_id: "709527371507",
    title: "Quiet massage stone",
    variants: [{ price: 12.5, title: "60ml", sku: "SKU-60" }],
  }

  it("maps a 1688-shaped payload to a draft dropship product", () => {
    const mapped = mapDropshipListing({
      ...base,
      description: "Body-safe silicone",
      subtitle: "Quiet bedside companion",
      handle: "quiet-massage-stone",
      material: "Body-safe silicone",
      thumbnail: "https://cbu01.alicdn.com/img/example.jpg",
      origin_url: "https://detail.1688.com/offer/709527371507.html",
      seo_title: "Quiet massage stone | Xandria",
      seo_description: "Body-safe silicone. Discreet packaging.",
      sales_channel_name: "Default Sales Channel",
    })

    expect(mapped.handle).toBe("quiet-massage-stone")
    expect(mapped.product.status).toBe(ProductStatus.DRAFT)
    expect(mapped.product.external_id).toBe("709527371507")
    expect(mapped.product.subtitle).toBe("Quiet bedside companion")
    expect(mapped.product.material).toBe("Body-safe silicone")
    expect(mapped.product.metadata).toMatchObject({
      fulfillment_mode: "dropship",
      source: "1688",
      offer_id: "709527371507",
      seo_title: "Quiet massage stone | Xandria",
    })
    expect(mapped.product.variants[0].prices[0]).toEqual({
      amount: 12.5,
      currency_code: "eur",
    })
    expect(mapped.product.variants[0].manage_inventory).toBe(false)
    expect(mapped.sales_channel_name).toBe("Default Sales Channel")
  })

  it("rejects a payload with no variants", () => {
    expect(() =>
      mapDropshipListing({ offer_id: "1", title: "Item", variants: [] })
    ).toThrow(MedusaError)
  })

  it("rejects a missing offer_id", () => {
    expect(() =>
      mapDropshipListing({ title: "Item", variants: [{ price: 1 }] })
    ).toThrow(MedusaError)
  })
})
