"use client"

import Button from "@modules/common/components/design-system/button"

import OrderCard from "../order-card"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"

const OrderOverview = ({ orders }: { orders: HttpTypes.StoreOrder[] }) => {
  const t = useT()

  if (orders?.length) {
    return (
      <div className="flex w-full flex-col gap-y-6">
        {orders.map((o) => (
          <OrderCard key={o.id} order={o} />
        ))}
      </div>
    )
  }

  return (
    <div
      className="flex w-full flex-col items-center gap-y-3 rounded-card bg-surface-subtle px-6 py-20 text-center"
      data-testid="no-orders-container"
    >
      <h2 className="font-display text-xl font-medium text-ink">
        {t("account.ordersOverview.nothingTitle")}
      </h2>
      <p className="text-sm text-ink-soft">
        {t("account.ordersOverview.nothingDescription")}
      </p>
      <div className="mt-4">
        <LocalizedClientLink href="/store" passHref>
          <Button data-testid="continue-shopping-button">
            {t("account.ordersOverview.continueShopping")}
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default OrderOverview
