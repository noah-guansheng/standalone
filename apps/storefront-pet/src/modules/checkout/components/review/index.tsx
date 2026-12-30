"use client"

import { BILLING_DESCRIPTOR, BRAND_NAME } from "@lib/brand"
import { useT } from "@lib/i18n/provider"
import { toNumber } from "@lib/util/money"
import { clx } from "@modules/common/components/ui"

import PaymentButton from "../payment-button"
import { useSearchParams } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

const Review = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const t = useT()
  const searchParams = useSearchParams()

  const isOpen = searchParams.get("step") === "review"

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && toNumber(cart?.total) === 0
  )

  const previousStepsCompleted =
    cart.shipping_address &&
    (cart.shipping_methods?.length ?? 0) > 0 &&
    (cart.payment_collection || paidByGiftcard)

  return (
    <div className="bg-surface-elevated">
      <div className="mb-6 flex flex-row items-center justify-between">
        <h2
          className={clx(
            "font-display flex flex-row items-baseline gap-x-2 text-2xl font-medium text-ink",
            {
              "opacity-50 pointer-events-none select-none": !isOpen,
            }
          )}
        >
          {t("checkout.steps.review")}
        </h2>
      </div>
      {isOpen && previousStepsCompleted && (
        <>
          <div className="mb-6 flex w-full items-start gap-x-1">
            <div className="w-full">
              <p className="text-sm text-ink-soft">
                {t("checkout.review.termsNote")}
              </p>
              <p
                className="mt-3 text-xs text-ink-faint"
                data-testid="billing-descriptor-note"
              >
                {t("checkout.review.billingDescriptorPrefix")}
                <span className="font-medium text-ink-soft">
                  {BILLING_DESCRIPTOR}
                </span>
                {t("checkout.review.billingDescriptorSuffix", {
                  brand: BRAND_NAME,
                })}
              </p>
            </div>
          </div>
          <PaymentButton cart={cart} data-testid="submit-order-button" />
        </>
      )}
    </div>
  )
}

export default Review
