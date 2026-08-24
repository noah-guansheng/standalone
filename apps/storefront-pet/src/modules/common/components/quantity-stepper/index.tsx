"use client"

import { updateLineItem } from "@lib/data/cart"
import { useT } from "@lib/i18n/provider"
import { Spinner } from "@medusajs/icons"
import { useState } from "react"

type QuantityStepperProps = {
  itemId: string
  quantity: number
  maxQuantity?: number
  size?: "small" | "medium"
  "data-testid"?: string
}

/**
 * Inline quantity control for cart rows. Calls the updateLineItem server
 * action directly; disables itself while the update is in flight.
 */
const QuantityStepper = ({
  itemId,
  quantity,
  maxQuantity = 10,
  size = "medium",
  "data-testid": dataTestid,
}: QuantityStepperProps) => {
  const t = useT()
  const [updating, setUpdating] = useState(false)

  const change = async (next: number) => {
    const clamped = Math.min(maxQuantity, Math.max(1, next))

    if (clamped === quantity) {
      return
    }

    setUpdating(true)
    try {
      await updateLineItem({ lineId: itemId, quantity: clamped })
    } catch {
      setUpdating(false)
    }
  }

  const buttonClass = `flex items-center justify-center rounded-pill text-ink-soft transition-colors hover:text-ink disabled:opacity-40 ${
    size === "small" ? "h-7 w-7 text-sm" : "h-9 w-9 text-base"
  }`

  return (
    <div
      className={`inline-flex items-center rounded-pill border border-hairline bg-surface-elevated ${
        size === "small" ? "h-8" : "h-10"
      }`}
      data-testid={dataTestid}
    >
      <button
        type="button"
        aria-label={t("common.quantity.decrease")}
        className={buttonClass}
        onClick={() => change(quantity - 1)}
        disabled={updating || quantity <= 1}
        data-testid="quantity-decrease"
      >
        -
      </button>
      <span
        className={`min-w-7 text-center text-sm font-semibold text-ink ${
          size === "small" ? "min-w-6" : "min-w-8"
        }`}
        data-testid="quantity-value"
      >
        {updating ? (
          <Spinner className="mx-auto animate-spin" />
        ) : (
          quantity
        )}
      </span>
      <button
        type="button"
        aria-label={t("common.quantity.increase")}
        className={buttonClass}
        onClick={() => change(quantity + 1)}
        disabled={updating || quantity >= maxQuantity}
        data-testid="quantity-increase"
      >
        +
      </button>
    </div>
  )
}

export default QuantityStepper
