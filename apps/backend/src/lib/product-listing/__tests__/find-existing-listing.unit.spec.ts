import { MedusaError } from "@medusajs/framework/utils"

import {
  assertDraftListing,
  attachVariantIds,
  isSameOffer,
  listingLookupHandles,
} from "../find-existing-listing"

describe("isSameOffer", () => {
  it("matches external_id, metadata.offer_id, or import handle", () => {
    expect(
      isSameOffer(
        { id: "1", handle: "quiet-stone", status: "draft", external_id: "7095" },
        "7095"
      )
    ).toBe(true)
    expect(
      isSameOffer(
        {
          id: "1",
          handle: "quiet-stone",
          status: "draft",
          metadata: { offer_id: "7095" },
        },
        "7095"
      )
    ).toBe(true)
    expect(
      isSameOffer(
        { id: "1", handle: "import-7095", status: "draft" },
        "7095"
      )
    ).toBe(true)
    expect(
      isSameOffer(
        { id: "1", handle: "quiet-stone", status: "draft" },
        "7095"
      )
    ).toBe(false)
  })
})

describe("assertDraftListing", () => {
  it("allows draft and rejects published", () => {
    expect(() => assertDraftListing("draft", "1")).not.toThrow()
    expect(() => assertDraftListing("published", "1")).toThrow(MedusaError)
  })
})

describe("attachVariantIds", () => {
  it("matches by sku then by remaining order", () => {
    const attached = attachVariantIds(
      [
        { sku: "B", title: "two" },
        { sku: "A", title: "one" },
      ],
      [
        { id: "va", sku: "A" },
        { id: "vb", sku: "B" },
      ]
    )
    expect(attached[0].id).toBe("vb")
    expect(attached[1].id).toBe("va")
  })
})

describe("listingLookupHandles", () => {
  it("includes the import handle and a custom SEO handle", () => {
    expect(listingLookupHandles("7095", "quiet-stone")).toEqual([
      "import-7095",
      "quiet-stone",
    ])
  })
})
