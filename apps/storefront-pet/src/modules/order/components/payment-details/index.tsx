"use client"

import { Container } from "@modules/common/components/ui"

import { getPaymentInfo, isStripeLike } from "@lib/constants"
import Divider from "@modules/common/components/divider"
import { useT } from "@lib/i18n/provider"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type PaymentDetailsProps = {
  order: HttpTypes.StoreOrder
}

const PaymentDetails = ({ order }: PaymentDetailsProps) => {
  const t = useT()
  const payment = order.payment_collections?.[0].payments?.[0]
  const paymentInfo = payment ? getPaymentInfo(payment.provider_id) : undefined
  const titleKey = paymentInfo?.title

  return (
    <div>
      <h2 className="font-display my-6 text-xl font-medium text-ink">
        {t("order.paymentDetails.heading")}
      </h2>
      <div>
        {payment && (
          <div className="flex w-full flex-col items-start gap-y-6 small:flex-row small:gap-x-1">
            <div className="flex flex-col small:w-1/3">
              <span className="mb-1 text-sm font-semibold text-ink">
                {t("order.paymentDetails.paymentMethod")}
              </span>
              <span
                className="text-sm text-ink-soft"
                data-testid="payment-method"
              >
                {titleKey
                  ? t(`checkout.payment.paymentTitles.${titleKey}`)
                  : payment.provider_id}
              </span>
            </div>
            <div className="flex flex-col small:w-2/3">
              <span className="mb-1 text-sm font-semibold text-ink">
                {t("order.paymentDetails.paymentDetails")}
              </span>
              <div className="flex items-center gap-2 text-sm text-ink-soft">
                <Container className="flex h-7 w-fit items-center rounded-card bg-surface-subtle p-2">
                  {paymentInfo?.icon}
                </Container>
                <span data-testid="payment-amount">
                  {isStripeLike(payment.provider_id) && payment.data?.card_last4
                    ? `**** **** **** ${payment.data.card_last4}`
                    : t("order.details.paidAt", {
                        amount: convertToLocale({
                          amount: payment.amount,
                          currency_code: order.currency_code,
                        }),
                        date: new Date(payment.created_at ?? "").toLocaleString(),
                      })}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <Divider className="mt-8" />
    </div>
  )
}

export default PaymentDetails
