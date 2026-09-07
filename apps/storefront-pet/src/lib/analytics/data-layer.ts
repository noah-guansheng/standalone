type DataLayerEvent = Record<string, unknown>

export function pushDataLayer(event: DataLayerEvent) {
  if (typeof window === "undefined") {
    return
  }
  const w = window as Window & { dataLayer?: DataLayerEvent[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push(event)
}

export function trackAddToCart(payload: {
  itemId?: string
  itemName?: string
  value?: number
  currency?: string
}) {
  pushDataLayer({
    event: "add_to_cart",
    ecommerce: {
      currency: payload.currency,
      value: payload.value,
      items: [
        {
          item_id: payload.itemId,
          item_name: payload.itemName,
        },
      ],
    },
  })
}

export function trackBeginCheckout(payload: {
  value?: number
  currency?: string
}) {
  pushDataLayer({
    event: "begin_checkout",
    ecommerce: {
      currency: payload.currency,
      value: payload.value,
    },
  })
}

export function trackPurchase(payload: {
  transactionId: string
  value?: number
  currency?: string
}) {
  pushDataLayer({
    event: "purchase",
    ecommerce: {
      transaction_id: payload.transactionId,
      currency: payload.currency,
      value: payload.value,
    },
  })
}
