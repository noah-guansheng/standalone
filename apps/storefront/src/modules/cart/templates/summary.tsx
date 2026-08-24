"use client"

import Button from "@modules/common/components/design-system/button"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { useT } from "@lib/i18n/provider"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart }: SummaryProps) => {
  const t = useT()
  const step = getCheckoutStep(cart)

  return (
    <div className="flex flex-col gap-y-5 rounded-card border border-hairline bg-surface-elevated p-6">
      <h2
        className="font-display text-xl font-medium text-ink"
        data-testid="summary-heading"
      >
        {t("cart.summary.heading")}
      </h2>
      <DiscountCode cart={cart} />
      <Divider />
      <CartTotals totals={cart} />
      <LocalizedClientLink
        href={"/checkout?step=" + step}
        data-testid="checkout-button"
      >
        <Button className="w-full">{t("cart.summary.goToCheckout")}</Button>
      </LocalizedClientLink>
      <p className="text-center text-xs text-ink-faint">
        {t("cart.summary.privacyNote")}
      </p>
    </div>
  )
}

export default Summary
