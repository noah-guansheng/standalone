"use client"

import { XMark } from "@medusajs/icons"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OrderDetails from "@modules/order/components/order-details"
import OrderSummary from "@modules/order/components/order-summary"
import ShippingDetails from "@modules/order/components/shipping-details"
import React from "react"

type OrderDetailsTemplateProps = {
  order: HttpTypes.StoreOrder
}

const OrderDetailsTemplate: React.FC<OrderDetailsTemplateProps> = ({
  order,
}) => {
  const t = useT()

  return (
    <div className="flex flex-col justify-center gap-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="font-display text-2xl font-medium text-ink">
          {t("order.details.heading")}
        </h1>
        <LocalizedClientLink
          href="/account/orders"
          className="flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink"
          data-testid="back-to-overview-button"
        >
          <XMark /> {t("order.details.backToOverview")}
        </LocalizedClientLink>
      </div>
      <div
        className="flex h-full w-full flex-col gap-4 rounded-card border border-hairline bg-surface-elevated p-6 small:p-8"
        data-testid="order-details-container"
      >
        <OrderDetails order={order} showStatus />
        <Items order={order} />
        <ShippingDetails order={order} />
        <OrderSummary order={order} />
        <Help />
      </div>
    </div>
  )
}

export default OrderDetailsTemplate
