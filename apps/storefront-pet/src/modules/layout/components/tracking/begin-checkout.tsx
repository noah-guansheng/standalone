"use client"

import { trackBeginCheckout } from "@lib/analytics/data-layer"
import { useEffect, useRef } from "react"

export default function BeginCheckoutEvent({
  value,
  currency,
}: {
  value?: number
  currency?: string
}) {
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) {
      return
    }
    sent.current = true
    trackBeginCheckout({ value, currency })
  }, [value, currency])

  return null
}
