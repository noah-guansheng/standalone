"use client"

import { trackPurchase } from "@lib/analytics/data-layer"
import { useEffect, useRef } from "react"

export default function PurchaseEvent({
  transactionId,
  value,
  currency,
}: {
  transactionId: string
  value?: number
  currency?: string
}) {
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) {
      return
    }
    sent.current = true
    trackPurchase({ transactionId, value, currency })
  }, [transactionId, value, currency])

  return null
}
