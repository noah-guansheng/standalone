import { is1688ListingProduct } from "../is-1688-listing"

describe("is1688ListingProduct", () => {
  it("matches metadata.source 1688", () => {
    expect(
      is1688ListingProduct({ handle: "quiet-stone", metadata: { source: "1688" } })
    ).toBe(true)
  })

  it("matches import- handles", () => {
    expect(is1688ListingProduct({ handle: "import-709527371507" })).toBe(true)
  })

  it("rejects unrelated drafts", () => {
    expect(
      is1688ListingProduct({ handle: "aura-pebble", metadata: { fulfillment_mode: "own_stock" } })
    ).toBe(false)
  })
})
