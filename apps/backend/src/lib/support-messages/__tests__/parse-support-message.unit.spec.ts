import { MedusaError } from "@medusajs/framework/utils"

import {
  parseSupportMessage,
  resolveSupportInbox,
} from "../parse-support-message"

describe("parseSupportMessage", () => {
  it("accepts a complete payload", () => {
    expect(
      parseSupportMessage({
        name: "Ada",
        email: "Ada@Example.com",
        message: "Where is order 12?",
        order_id: "order_01",
        topic: "shipping",
      })
    ).toEqual({
      name: "Ada",
      email: "ada@example.com",
      message: "Where is order 12?",
      order_id: "order_01",
      topic: "shipping",
    })
  })

  it("rejects a missing email", () => {
    expect(() =>
      parseSupportMessage({ name: "Ada", message: "Help" })
    ).toThrow(MedusaError)
  })

  it("rejects an invalid email", () => {
    expect(() =>
      parseSupportMessage({
        name: "Ada",
        email: "not-an-email",
        message: "Help",
      })
    ).toThrow(MedusaError)
  })
})

describe("resolveSupportInbox", () => {
  it("prefers SUPPORT_INBOX_EMAIL", () => {
    expect(
      resolveSupportInbox({
        SUPPORT_INBOX_EMAIL: "support@example.com",
        RESEND_FROM: "Xandria <orders@mail.shopxandria.com>",
      } as NodeJS.ProcessEnv)
    ).toBe("support@example.com")
  })

  it("falls back to the mailbox in RESEND_FROM", () => {
    expect(
      resolveSupportInbox({
        RESEND_FROM: "Xandria <orders@mail.shopxandria.com>",
      } as NodeJS.ProcessEnv)
    ).toBe("orders@mail.shopxandria.com")
  })

  it("returns null when no inbox can be resolved", () => {
    expect(resolveSupportInbox({} as NodeJS.ProcessEnv)).toBeNull()
  })
})
