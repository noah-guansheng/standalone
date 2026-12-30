"use client"

import { convertToLocale, toNumber } from "@lib/util/money"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"

import Divider from "@modules/common/components/divider"

type ShippingDetailsProps = {
  order: HttpTypes.StoreOrder
}

const ShippingDetails = ({ order }: ShippingDetailsProps) => {
  const t = useT()

  return (
    <div>
      <h2 className="font-display my-6 text-xl font-medium text-ink">
        {t("order.shippingDetails.heading")}
      </h2>
      <div className="flex flex-col gap-y-6 small:flex-row small:items-start small:gap-x-8">
        <div
          className="flex flex-col small:w-1/3"
          data-testid="shipping-address-summary"
        >
          <span className="mb-1 text-sm font-semibold text-ink">
            {t("order.shippingDetails.shippingAddress")}
          </span>
          <span className="text-sm text-ink-soft">
            {order.shipping_address?.first_name}{" "}
            {order.shipping_address?.last_name}
          </span>
          <span className="text-sm text-ink-soft">
            {order.shipping_address?.address_1}{" "}
            {order.shipping_address?.address_2}
          </span>
          <span className="text-sm text-ink-soft">
            {order.shipping_address?.postal_code},{" "}
            {order.shipping_address?.city}
          </span>
          <span className="text-sm text-ink-soft">
            {order.shipping_address?.country_code?.toUpperCase()}
          </span>
        </div>

        <div
          className="flex flex-col small:w-1/3"
          data-testid="shipping-contact-summary"
        >
          <span className="mb-1 text-sm font-semibold text-ink">
            {t("order.shippingDetails.contact")}
          </span>
          <span className="text-sm text-ink-soft">
            {order.shipping_address?.phone}
          </span>
          <span className="text-sm text-ink-soft">{order.email}</span>
        </div>

        <div
          className="flex flex-col small:w-1/3"
          data-testid="shipping-method-summary"
        >
          <span className="mb-1 text-sm font-semibold text-ink">
            {t("order.shippingDetails.method")}
          </span>
          <span className="text-sm text-ink-soft">
            {(order.shipping_methods?.[0] as { name?: string })?.name} (
            {convertToLocale({
              amount: toNumber(order.shipping_methods?.[0].total),
              currency_code: order.currency_code,
            })}
            )
          </span>
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default ShippingDetails
