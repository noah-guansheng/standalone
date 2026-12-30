import { convertToLocale, toNumber } from "@lib/util/money"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"

type OrderSummaryProps = {
  order: HttpTypes.StoreOrder
}

const OrderSummary = ({ order }: OrderSummaryProps) => {
  const t = useT()
  const getAmount = (amount?: number | null) => {
    const numericAmount = toNumber(amount)
    if (!numericAmount) {
      return
    }

    return convertToLocale({
      amount: numericAmount,
      currency_code: order.currency_code,
    })
  }

  return (
    <div>
      <h2 className="font-display text-lg font-medium text-ink">
        {t("order.summary.heading")}
      </h2>
      <div className="my-2 text-sm text-ink">
        <div className="mb-2 flex items-center justify-between text-sm text-ink">
          <span>{t("order.summary.subtotal")}</span>
          <span>{getAmount(order.subtotal)}</span>
        </div>
        <div className="flex flex-col gap-y-1">
          {toNumber(order.discount_total) > 0 && (
            <div className="flex items-center justify-between">
              <span>{t("order.summary.discount")}</span>
              <span>- {getAmount(order.discount_total)}</span>
            </div>
          )}
          {toNumber(order.gift_card_total) > 0 && (
            <div className="flex items-center justify-between">
              <span>{t("order.summary.discount")}</span>
              <span>- {getAmount(order.gift_card_total)}</span>
            </div>
          )}
          <div className="flex items-center justify-between">
            <span>{t("order.summary.shipping")}</span>
            <span>{getAmount(order.shipping_total)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span>{t("order.summary.taxes")}</span>
            <span>{getAmount(order.tax_total)}</span>
          </div>
        </div>
        <div className="my-4 h-px w-full border-b border-dashed border-hairline" />
        <div className="mb-2 flex items-center justify-between text-sm font-medium text-ink">
          <span>{t("order.summary.total")}</span>
          <span>{getAmount(order.total)}</span>
        </div>
      </div>
    </div>
  )
}

export default OrderSummary
