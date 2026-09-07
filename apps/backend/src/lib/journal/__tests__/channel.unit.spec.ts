import {
  isAdultStoryChannel,
  storyChannelKind,
  storyVisibleToChannels,
} from "../channel"

describe("journal channel rule", () => {
  it("treats Pet Storefront as pet", () => {
    expect(storyChannelKind("Pet Storefront")).toBe("pet")
    expect(isAdultStoryChannel("Pet Storefront")).toBe(false)
  })

  it("treats Default Sales Channel as adult", () => {
    expect(storyChannelKind("Default Sales Channel")).toBe("adult")
    expect(isAdultStoryChannel("Default Sales Channel")).toBe(true)
  })

  it("scopes a story to the publishable key channels", () => {
    expect(storyVisibleToChannels("sc_adult", ["sc_adult"])).toBe(true)
    expect(storyVisibleToChannels("sc_pet", ["sc_adult"])).toBe(false)
    expect(storyVisibleToChannels(null, ["sc_adult"])).toBe(false)
  })
})
