import {MedusaError} from "@medusajs/framework/utils"

import { BRAND_NAME } from "../templates/layout"
import { renderEmailTemplate } from "../templates"
import type {
  OrderConfirmationEmailData,
  OrderShippedEmailData,
} from "../templates/types"

const CONFIRMATION: OrderConfirmationEmailData = {
  order_id: "order_01TEST",
  display_id: "11",
  email: "guest.order@example.com",
  currency_code: "eur",
  items: [
    {
      title: "Lilt Curve Wand",
      variant_title: "Standard",
      quantity: 1,
      unit_price: 129,
      total: 129,
    },
  ],
  subtotal: 129,
  shipping_total: 10,
  tax_total: 0,
  total: 139,
  shipping_address: {
    first_name: "Ada",
    last_name: "Guest",
    address_1: "12 Wellness Lane",
    city: "Copenhagen",
    postal_code: "2100",
    country_code: "dk",
  },
  order_url: "http://localhost:8000/dk/order/order_01TEST/confirmed",
}

const SHIPPED: OrderShippedEmailData = {
  order_id: "order_01TEST",
  display_id: "11",
  email: "guest.order@example.com",
  currency_code: "eur",
  items: CONFIRMATION.items,
  carrier: "Standard Shipping",
  tracking_number: null,
  tracking_url: null,
  estimated_delivery: "Most parcels arrive within 7 to 15 business days after the carrier scan.",
  tracking_placeholder:
    "We'll email tracking when the carrier scans the parcel.",
  order_url: CONFIRMATION.order_url,
}

describe("renderEmailTemplate", () => {
  it("renders a branded confirmation with item subtotal distinct from total", () => {
    const rendered = renderEmailTemplate("order-confirmation", {
      ...CONFIRMATION,
    })

    expect(rendered.subject).toContain(BRAND_NAME)
    expect(rendered.subject).toContain("#11")
    expect(rendered.html).toContain("Lilt Curve Wand")
    expect(rendered.html).toContain("neutral billing descriptor")
    expect(rendered.html).toContain("€129.00")
    expect(rendered.html).toContain("€139.00")
    expect(rendered.text).toContain("discreet, unlabeled packaging")
  })

  it("renders shipped tracking placeholder when no label exists", () => {
    const rendered = renderEmailTemplate("order-shipped", { ...SHIPPED })

    expect(rendered.subject).toContain("on its way")
    expect(rendered.html).toContain("Standard Shipping")
    expect(rendered.html).toContain("We&#39;ll email tracking")
  })

  it("rejects an unknown template with MedusaError", () => {
    expect(() => renderEmailTemplate("order-refunded", { order_id: "x" })).toThrow(
      MedusaError
    )
  })

  it("rejects missing order_id with MedusaError", () => {
    expect(() => renderEmailTemplate("order-confirmation", {})).toThrow(
      MedusaError
    )
  })

  it("renders an email verification OTP without requiring order_id", () => {
    const rendered = renderEmailTemplate("email-verification", {
      code: "042917",
      expires_minutes: 10,
    })

    expect(rendered.subject).toContain(BRAND_NAME)
    expect(rendered.subject.toLowerCase()).toContain("verification code")
    expect(rendered.html).toContain("042917")
    expect(rendered.text).toContain("042917")
    expect(rendered.html).toContain("10")
    expect(rendered.html).not.toContain("\u2014")
    expect(rendered.text).not.toContain("\u2014")
  })

  it("rejects email-verification without a code", () => {
    expect(() =>
      renderEmailTemplate("email-verification", { expires_minutes: 10 })
    ).toThrow(MedusaError)
  })

  it("renders a support request without requiring order_id", () => {
    const rendered = renderEmailTemplate("support-request", {
      name: "Ada",
      email: "ada@example.com",
      message: "Where is my parcel?",
      topic: "shipping",
      storefront: "xandria",
    })

    expect(rendered.subject).toContain("Ada")
    expect(rendered.html).toContain("ada@example.com")
    expect(rendered.html).toContain("Where is my parcel?")
    expect(rendered.html).toContain("xandria")
    expect(rendered.html).not.toContain("\u2014")
    expect(rendered.text).not.toContain("\u2014")
  })

  it("rejects support-request without a message", () => {
    expect(() =>
      renderEmailTemplate("support-request", {
        name: "Ada",
        email: "ada@example.com",
      })
    ).toThrow(MedusaError)
  })

  it("renders an admin invite with the accept link", () => {
    const rendered = renderEmailTemplate("invite", {
      invite_url: "https://admin.golinkcarousel.com/app/invite?token=tok_abc",
    })

    expect(rendered.subject).toContain(BRAND_NAME)
    expect(rendered.subject.toLowerCase()).toContain("invited")
    expect(rendered.html).toContain(
      "https://admin.golinkcarousel.com/app/invite?token=tok_abc"
    )
    expect(rendered.html).toContain("Accept invite")
    expect(rendered.text).toContain(
      "https://admin.golinkcarousel.com/app/invite?token=tok_abc"
    )
    expect(rendered.html).not.toContain("\u2014")
    expect(rendered.text).not.toContain("\u2014")
  })

  it("rejects invite without invite_url", () => {
    expect(() => renderEmailTemplate("invite", {})).toThrow(MedusaError)
  })
})
