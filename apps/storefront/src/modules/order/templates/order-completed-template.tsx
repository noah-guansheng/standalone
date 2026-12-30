import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { cookies as nextCookies } from "next/headers"

import Button from "@modules/common/components/design-system/button"
import CartTotals from "@modules/common/components/cart-totals"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Help from "@modules/order/components/help"
import Items from "@modules/order/components/items"
import OnboardingCta from "@modules/order/components/onboarding-cta"
import OrderDetails from "@modules/order/components/order-details"
import ShippingDetails from "@modules/order/components/shipping-details"
import PaymentDetails from "@modules/order/components/payment-details"
import { CheckCircleSolid } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { toNumber } from "@lib/util/money"
import PurchaseEvent from "@modules/layout/components/tracking/purchase-event"

type OrderCompletedTemplateProps = {
  order: HttpTypes.StoreOrder
}

const formatStatus = (str: string) => {
  const formatted = str.split("_").join(" ")

  return formatted.slice(0, 1).toUpperCase() + formatted.slice(1)
}

export default async function OrderCompletedTemplate({
  order,
}: OrderCompletedTemplateProps) {
  const cookies = await nextCookies()
  const t = await getT()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  return (
    <div className="min-h-[calc(100vh-64px)] py-12 small:py-16">
      <PurchaseEvent
        transactionId={order.id}
        value={toNumber(order.total) || undefined}
        currency={order.currency_code}
      />
      <div className="content-container flex w-full max-w-4xl flex-col items-center gap-y-10">
        {isOnboarding && <OnboardingCta orderId={order.id} />}
        <div className="flex flex-col items-center text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-accent-soft text-accent">
            <CheckCircleSolid className="h-8 w-8" />
          </span>
          <h1
            className="font-display mt-6 text-3xl font-medium text-ink"
            data-testid="order-complete-heading"
          >
            {t("order.completed.heading")}
          </h1>
          <p className="mt-3 max-w-md text-sm text-ink-soft">
            {t("order.completed.subheading", { orderId: order.display_id })}
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 small:flex-row">
            <LocalizedClientLink href="/store" data-testid="continue-shopping-button">
              <Button>{t("order.completed.continueShopping")}</Button>
            </LocalizedClientLink>
            <LocalizedClientLink
              href={`/account/orders/details/${order.id}`}
              data-testid="view-order-button"
            >
              <Button variant="secondary">
                {t("order.completed.viewOrderDetails")}
              </Button>
            </LocalizedClientLink>
          </div>
        </div>
        <div
          className="flex w-full flex-col gap-y-8 rounded-card border border-hairline bg-surface-elevated p-6 small:p-10"
          data-testid="order-complete-container"
        >
          <div className="grid grid-cols-1 gap-4 small:grid-cols-3">
            <div className="rounded-card bg-surface-subtle px-4 py-3 text-left">
              <span className="block text-xs font-medium uppercase tracking-wide text-ink-faint">
                {t("order.completed.orderNumber")}
              </span>
              <span className="mt-1 block font-display text-lg font-semibold text-ink">
                {BRAND_NAME}-{order.display_id}
              </span>
            </div>
            <div className="rounded-card bg-surface-subtle px-4 py-3 text-left">
              <span className="block text-xs font-medium uppercase tracking-wide text-ink-faint">
                {t("order.completed.paymentStatus")}
              </span>
              <span
                className="mt-1 block font-display text-lg font-semibold text-ink"
                data-testid="order-payment-status"
              >
                {formatStatus(order.payment_status)}
              </span>
            </div>
            <div className="rounded-card bg-surface-subtle px-4 py-3 text-left">
              <span className="block text-xs font-medium uppercase tracking-wide text-ink-faint">
                {t("order.completed.orderStatus")}
              </span>
              <span
                className="mt-1 block font-display text-lg font-semibold text-ink"
                data-testid="order-status"
              >
                {formatStatus(order.fulfillment_status)}
              </span>
            </div>
          </div>
          <OrderDetails order={order} />
          <h2 className="font-display text-xl font-medium text-ink">
            {t("order.completed.summary")}
          </h2>
          <Items order={order} />
          <CartTotals totals={order} />
          <ShippingDetails order={order} />
          <PaymentDetails order={order} />
          <Help />
        </div>
      </div>
    </div>
  )
}
