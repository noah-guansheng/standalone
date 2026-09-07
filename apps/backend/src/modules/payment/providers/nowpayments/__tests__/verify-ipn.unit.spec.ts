import { createHmac } from "node:crypto"

import {
  sortIpnObject,
  verifyNowpaymentsIpn,
} from "../verify-ipn"

describe("verifyNowpaymentsIpn", () => {
  const secret = "ipn-secret-test"
  const body = {
    payment_id: 123,
    payment_status: "finished",
    order_id: "payses_01TEST",
    price_amount: 24.9,
    fee: { currency: "usdt", serviceFee: 0.1 },
  }
  const raw = JSON.stringify(body)
  const signature = createHmac("sha512", secret)
    .update(JSON.stringify(sortIpnObject(JSON.parse(raw))))
    .digest("hex")

  it("accepts a matching x-nowpayments-sig", () => {
    expect(
      verifyNowpaymentsIpn(secret, { "x-nowpayments-sig": signature }, raw)
    ).toBe(true)
  })

  it("rejects a tampered body", () => {
    const tampered = JSON.stringify({ ...body, payment_status: "waiting" })
    expect(
      verifyNowpaymentsIpn(secret, { "x-nowpayments-sig": signature }, tampered)
    ).toBe(false)
  })

  it("rejects a missing secret or header", () => {
    expect(verifyNowpaymentsIpn("", { "x-nowpayments-sig": signature }, raw)).toBe(
      false
    )
    expect(verifyNowpaymentsIpn(secret, {}, raw)).toBe(false)
  })
})
