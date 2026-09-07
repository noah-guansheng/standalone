import { MedusaError } from "@medusajs/framework/utils"

import { completeSupportChat, parseChatMessages } from "../complete-chat"
import {
  ADULT_FALLBACK_REPLY,
  PET_FALLBACK_REPLY,
  isPetSalesChannelName,
} from "../prompts"

describe("parseChatMessages", () => {
  it("accepts a single user message", () => {
    expect(parseChatMessages([{ role: "user", content: "Hello" }])).toEqual([
      { role: "user", content: "Hello" },
    ])
  })

  it("rejects an empty list", () => {
    expect(() => parseChatMessages([])).toThrow(MedusaError)
  })

  it("rejects when the last message is not from the shopper", () => {
    expect(() =>
      parseChatMessages([
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Hello" },
      ])
    ).toThrow(MedusaError)
  })
})

describe("completeSupportChat", () => {
  it("returns the adult canned reply when no API key is set", async () => {
    const result = await completeSupportChat({
      messages: [{ role: "user", content: "Where is my order?" }],
      channel: "adult",
    })
    expect(result.source).toBe("fallback")
    expect(result.reply).toBe(ADULT_FALLBACK_REPLY)
  })

  it("returns the pet canned reply when no API key is set", async () => {
    const result = await completeSupportChat({
      messages: [{ role: "user", content: "When will food ship?" }],
      channel: "pet",
    })
    expect(result.source).toBe("fallback")
    expect(result.reply).toBe(PET_FALLBACK_REPLY)
  })

  it("uses the model reply when the provider returns content", async () => {
    const fetchImpl = jest.fn(async () => {
      return {
        ok: true,
        json: async () => ({
          choices: [{ message: { content: "  Ships in plain packaging.  " } }],
        }),
      }
    }) as unknown as typeof fetch

    const result = await completeSupportChat({
      messages: [{ role: "user", content: "Is packing discreet?" }],
      channel: "adult",
      apiKey: "sk-test",
      fetchImpl,
    })

    expect(result.source).toBe("model")
    expect(result.reply).toBe("Ships in plain packaging.")
    expect(fetchImpl).toHaveBeenCalledTimes(1)
  })

  it("falls back when the provider returns a non-OK status", async () => {
    const fetchImpl = jest.fn(async () => {
      return { ok: false, json: async () => ({}) }
    }) as unknown as typeof fetch

    const result = await completeSupportChat({
      messages: [{ role: "user", content: "Hello" }],
      channel: "adult",
      apiKey: "sk-test",
      fetchImpl,
    })

    expect(result.source).toBe("fallback")
    expect(result.reply).toBe(ADULT_FALLBACK_REPLY)
  })

  it("treats Pet Storefront as the pet channel", () => {
    expect(isPetSalesChannelName("Pet Storefront")).toBe(true)
    expect(isPetSalesChannelName("Default Sales Channel")).toBe(false)
  })
})
