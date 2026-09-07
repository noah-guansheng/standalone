import { createHmac } from "node:crypto"

import { NowpaymentsPaymentProviderService } from "../index"
import { sortIpnObject } from "../verify-ipn"

describe("NowpaymentsPaymentProviderService webhooks", () => {
  const secret = "ipn-secret-test"
  const body = {
    payment_id: 123,
    payment_status: "finished",
    order_id: "payses_01TEST",
    price_amount: 24.9,
  }
  const raw = JSON.stringify(body)
  const signature = createHmac("sha512", secret)
    .update(JSON.stringify(sortIpnObject(JSON.parse(raw))))
    .digest("hex")

  function provider() {
    return new NowpaymentsPaymentProviderService(
      { logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() } },
      { api_key: "key", ipn_secret: secret, channel: "adult" }
    )
  }

  it("identifies as nowpayments", () => {
    expect(NowpaymentsPaymentProviderService.identifier).toBe("nowpayments")
  })

  it("does not capture when the IPN signature is wrong", async () => {
    const result = await provider().getWebhookActionAndData({
      data: body,
      rawData: raw,
      headers: { "x-nowpayments-sig": "deadbeef" },
    } as never)
    expect(result.action).toBe("not_supported")
  })

  it("maps a verified finished IPN to captured", async () => {
    const result = await provider().getWebhookActionAndData({
      data: body,
      rawData: raw,
      headers: { "x-nowpayments-sig": signature },
    } as never)
    expect(result.action).toBe("captured")
    expect(result.data?.session_id).toBe("payses_01TEST")
  })
})
