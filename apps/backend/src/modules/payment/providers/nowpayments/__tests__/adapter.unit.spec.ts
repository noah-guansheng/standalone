import { ChannelError } from "../../_adapter/types"
import { NowpaymentsAdapter } from "../adapter"
import type { NowpaymentsHttpClient, NowpaymentsPayment } from "../client"
import { buildNowpaymentsProviderRegistrations } from "../channels"

function finishedPayment(): NowpaymentsPayment {
  return {
    payment_id: "pay_1",
    payment_status: "finished",
    invoice_id: "inv_1",
    order_id: "payses_01TEST",
    price_amount: 24.9,
    price_currency: "eur",
  }
}

function mockClient(overrides?: Partial<NowpaymentsHttpClient>): NowpaymentsHttpClient {
  return {
    createInvoice: jest.fn(async () => ({
      id: "inv_1",
      invoice_url: "https://nowpayments.io/payment/?iid=inv_1",
      order_id: "payses_01TEST",
    })),
    getPayment: jest.fn(async () => finishedPayment()),
    ...overrides,
  }
}

function adapter(client: NowpaymentsHttpClient) {
  return new NowpaymentsAdapter(
    {
      options: {
        api_key: "key",
        ipn_secret: "secret",
        ipn_callback_url: "https://api.example.com/hooks/payment/nowpayments_adult",
        success_url: "https://shopxandria.com/dk/checkout?step=review&np=return",
        channel: "adult",
      },
    },
    { client }
  )
}

const sessionData = {
  invoice_id: "inv_1",
  invoice_url: "https://nowpayments.io/payment/?iid=inv_1",
  amount: 24.9,
  currency: "eur",
  status: "requires_action" as const,
  order_id: "payses_01TEST",
  updated_at: 1,
}

describe("NowpaymentsAdapter", () => {
  it("creates a hosted invoice and keeps checkout in requires_action", async () => {
    const client = mockClient()
    const result = await adapter(client).initiate({
      amount: 24.9,
      currency_code: "eur",
      context: { session_id: "payses_01TEST", cart_id: "cart_01" },
    })

    expect(result.status).toBe("requires_action")
    expect(result.data.invoice_url).toBe(
      "https://nowpayments.io/payment/?iid=inv_1"
    )
    expect(client.createInvoice).toHaveBeenCalledWith(
      expect.objectContaining({
        price_amount: 24.9,
        price_currency: "eur",
        order_id: "payses_01TEST",
        ipn_callback_url:
          "https://api.example.com/hooks/payment/nowpayments_adult",
        is_fixed_rate: true,
      })
    )
  })

  it("rejects initiate without session_id", async () => {
    await expect(
      adapter(mockClient()).initiate({
        amount: 24.9,
        currency_code: "eur",
        context: { cart_id: "cart_01" },
      })
    ).rejects.toBeInstanceOf(ChannelError)
  })

  it("does not capture authorize while the customer is still paying", async () => {
    const client = mockClient({
      getPayment: jest.fn(async () => ({
        ...finishedPayment(),
        payment_status: "waiting",
      })),
    })
    await expect(
      adapter(client).authorize({
        data: { ...sessionData, payment_id: "pay_1" },
        amount: 24.9,
        currency_code: "eur",
      })
    ).rejects.toThrow(/not confirmed yet/)
  })

  it("authorizes as captured once NOWPayments reports finished", async () => {
    const result = await adapter(mockClient()).authorize({
      data: { ...sessionData, payment_id: "pay_1" },
      amount: 24.9,
      currency_code: "eur",
    })
    expect(result.status).toBe("captured")
    expect(result.data.payment_id).toBe("pay_1")
  })

  it("is idempotent for a second capture", async () => {
    const result = await adapter(mockClient()).capture({
      data: { ...sessionData, status: "captured", payment_id: "pay_1" },
      amount: 24.9,
      currency_code: "eur",
    })
    expect(result.status).toBe("captured")
  })

  it("parses a finished IPN using order_id as session_id", async () => {
    const event = await adapter(mockClient()).parseWebhookEvent({
      payment_id: 99,
      invoice_id: "inv_1",
      payment_status: "finished",
      order_id: "payses_01TEST",
      price_amount: 24.9,
    })
    expect(event.event).toBe("payment.captured")
    expect(event.session_id).toBe("payses_01TEST")
    expect(event.intent_id).toBe("99")
  })

  it("throws when an IPN is missing session correlation", async () => {
    await expect(
      adapter(mockClient()).parseWebhookEvent({
        payment_id: "pay_1",
        payment_status: "finished",
      })
    ).rejects.toBeInstanceOf(ChannelError)
  })
})

describe("buildNowpaymentsProviderRegistrations", () => {
  it("registers adult and pet when both keys exist", () => {
    const providers = buildNowpaymentsProviderRegistrations({
      NOWPAYMENTS_ADULT_API_KEY: "adult-key",
      NOWPAYMENTS_ADULT_IPN_SECRET: "adult-secret",
      NOWPAYMENTS_PET_API_KEY: "pet-key",
      NOWPAYMENTS_PET_IPN_SECRET: "pet-secret",
      BACKEND_PUBLIC_URL: "https://api.example.com",
      STOREFRONT_URL: "https://shopxandria.com",
      PET_STOREFRONT_URL: "https://thehappytail.shop",
    })
    expect(providers.map((provider) => provider.id)).toEqual(["adult", "pet"])
    expect(providers[0].options.ipn_callback_url).toBe(
      "https://api.example.com/hooks/payment/nowpayments_adult"
    )
    expect(providers[1].options.ipn_callback_url).toBe(
      "https://api.example.com/hooks/payment/nowpayments_pet"
    )
  })

  it("falls back to NOWPAYMENTS_API_KEY for the adult channel", () => {
    const providers = buildNowpaymentsProviderRegistrations({
      NOWPAYMENTS_API_KEY: "shared-key",
      NOWPAYMENTS_IPN_SECRET: "shared-secret",
    })
    expect(providers).toHaveLength(2)
    expect(providers[0].id).toBe("adult")
    expect(providers[0].options.api_key).toBe("shared-key")
    expect(providers[1].id).toBe("pet")
    expect(providers[1].options.api_key).toBe("")
  })

  it("always registers adult and pet so Admin can fill keys later", () => {
    const providers = buildNowpaymentsProviderRegistrations({})
    expect(providers.map((provider) => provider.id)).toEqual(["adult", "pet"])
    expect(providers[0].options.api_key).toBe("")
    expect(providers[1].options.api_key).toBe("")
  })
})
