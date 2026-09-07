import { MedusaError } from "@medusajs/framework/utils"

import ResendNotificationProviderService from "../providers/resend/service"

const logger = {
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}

describe("ResendNotificationProviderService", () => {
  const originalFetch = global.fetch

  afterEach(() => {
    global.fetch = originalFetch
    jest.clearAllMocks()
  })

  it("identifies as resend", () => {
    expect(ResendNotificationProviderService.identifier).toBe("resend")
  })

  it("rejects a missing recipient", async () => {
    const provider = new ResendNotificationProviderService(
      { logger: logger as never },
      { api_key: "re_test" }
    )

    await expect(
      provider.send({
        to: "",
        channel: "email",
        template: "order-confirmation",
        data: { order_id: "order_01TEST" },
      } as never)
    ).rejects.toBeInstanceOf(MedusaError)
  })

  it("posts to Resend when an API key is configured", async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: "email_123" }),
    })
    global.fetch = fetchMock as unknown as typeof fetch

    const provider = new ResendNotificationProviderService(
      { logger: logger as never },
      {
        api_key: "re_test",
        from: "Xandria <orders@mail.shopxandria.com>",
      }
    )

    const result = await provider.send({
      to: "guest.order@example.com",
      channel: "email",
      template: "order-confirmation",
      data: {
        order_id: "order_01TEST",
        display_id: "11",
        email: "guest.order@example.com",
        currency_code: "eur",
        items: [],
        subtotal: 0,
        shipping_total: 0,
        tax_total: 0,
        total: 0,
        order_url: "http://localhost:8000/dk/order/order_01TEST/confirmed",
      },
    } as never)

    expect(result).toEqual({ id: "email_123" })
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("https://api.resend.com/emails")
    expect(init.method).toBe("POST")
    expect((init.headers as Record<string, string>).Authorization).toBe(
      "Bearer re_test"
    )
    const infoMessages = logger.info.mock.calls.map((call) => String(call[0]))
    expect(infoMessages.some((msg) => msg.includes("order-confirmation"))).toBe(
      true
    )
    expect(
      infoMessages.some((msg) => msg.includes("guest.order@example.com"))
    ).toBe(false)
  })

  it("wraps a Resend HTTP error as MedusaError", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ message: "invalid API key" }),
    }) as unknown as typeof fetch

    const provider = new ResendNotificationProviderService(
      { logger: logger as never },
      { api_key: "re_bad" }
    )

    await expect(
      provider.send({
        to: "guest.order@example.com",
        channel: "email",
        template: "order-confirmation",
        content: { html: "<p>hi</p>", subject: "Hi", text: "hi" },
      } as never)
    ).rejects.toBeInstanceOf(MedusaError)
  })
})
