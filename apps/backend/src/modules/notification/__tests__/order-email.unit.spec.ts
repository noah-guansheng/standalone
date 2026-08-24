import {
  mapOrderConfirmationData,
  mapOrderShippedData,
} from "../order-email"

const SAMPLE_ORDER = {
  id: "order_01TEST",
  display_id: 11,
  email: "guest.order@example.com",
  currency_code: "eur",
  total: 139,
  subtotal: 139,
  item_subtotal: 139,
  item_total: 139,
  shipping_total: 10,
  tax_total: 0,
  items: [
    {
      id: "item_1",
      title: "Standard",
      product_title: "Lilt Curve Wand",
      variant_title: "Standard",
      quantity: 1,
      unit_price: 129,
      total: 129,
    },
  ],
  shipping_address: {
    first_name: "Ada",
    last_name: "Guest",
    address_1: "12 Wellness Lane",
    city: "Copenhagen",
    postal_code: "2100",
    country_code: "dk",
  },
}

describe("mapOrderConfirmationData", () => {
  it("uses line-item totals for subtotal instead of order.subtotal", () => {
    const payload = mapOrderConfirmationData(SAMPLE_ORDER)

    expect(payload.subtotal).toBe(129)
    expect(payload.shipping_total).toBe(10)
    expect(payload.tax_total).toBe(0)
    expect(payload.total).toBe(139)
    expect(payload.items[0]).toMatchObject({
      title: "Lilt Curve Wand",
      variant_title: "Standard",
      total: 129,
    })
  })

  it("keeps a zero tax total instead of falling through", () => {
    const payload = mapOrderConfirmationData({
      ...SAMPLE_ORDER,
      tax_total: 0,
    })
    expect(payload.tax_total).toBe(0)
  })

  it("reads BigNumber-shaped amounts via numeric", () => {
    const payload = mapOrderConfirmationData({
      ...SAMPLE_ORDER,
      items: [],
      item_subtotal: { numeric: 42 },
      shipping_total: { value: "8.5" },
      total: { numeric: 50.5 },
    })
    expect(payload.subtotal).toBe(42)
    expect(payload.shipping_total).toBe(8.5)
    expect(payload.total).toBe(50.5)
  })

  it("prefers product.title when product_title is missing", () => {
    const payload = mapOrderConfirmationData({
      ...SAMPLE_ORDER,
      items: [
        {
          title: "Standard",
          product: { title: "Lilt Curve Wand" },
          variant_title: "Standard",
          quantity: 1,
          total: 129,
        },
      ],
    })
    expect(payload.items[0].title).toBe("Lilt Curve Wand")
  })

  it("builds a storefront confirmation URL", () => {
    const payload = mapOrderConfirmationData(SAMPLE_ORDER)
    expect(payload.order_url).toBe(
      "http://localhost:8000/dk/order/order_01TEST/confirmed"
    )
  })
})

describe("mapOrderShippedData", () => {
  it("copies tracking from the first fulfillment label", () => {
    const payload = mapOrderShippedData(SAMPLE_ORDER, {
      id: "ful_1",
      labels: [
        {
          tracking_number: "TRACK-1",
          tracking_url: "https://carrier.example/TRACK-1",
        },
      ],
      shipping_option: { name: "Standard Shipping" },
    })

    expect(payload.carrier).toBe("Standard Shipping")
    expect(payload.tracking_number).toBe("TRACK-1")
    expect(payload.tracking_url).toBe("https://carrier.example/TRACK-1")
    expect(payload.items[0].title).toBe("Lilt Curve Wand")
  })
})
