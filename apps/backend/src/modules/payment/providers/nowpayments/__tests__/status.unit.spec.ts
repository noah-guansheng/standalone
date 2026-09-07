import {
  channelStatusFromNowpayments,
  webhookEventFromNowpayments,
} from "../status"

describe("NOWPayments status map", () => {
  it("captures only finished payments", () => {
    expect(channelStatusFromNowpayments("finished")).toBe("captured")
    expect(channelStatusFromNowpayments("confirmed")).toBe("requires_action")
    expect(channelStatusFromNowpayments("waiting")).toBe("requires_action")
    expect(channelStatusFromNowpayments("partially_paid")).toBe(
      "requires_action"
    )
  })

  it("maps terminal failures and refunds", () => {
    expect(channelStatusFromNowpayments("failed")).toBe("failed")
    expect(channelStatusFromNowpayments("expired")).toBe("failed")
    expect(channelStatusFromNowpayments("refunded")).toBe("refunded")
  })

  it("maps webhook events for glue", () => {
    expect(webhookEventFromNowpayments("finished")).toBe("payment.captured")
    expect(webhookEventFromNowpayments("failed")).toBe("payment.failed")
    expect(webhookEventFromNowpayments("waiting")).toBe("payment.pending")
    expect(webhookEventFromNowpayments("refunded")).toBe("payment.refunded")
  })
})
