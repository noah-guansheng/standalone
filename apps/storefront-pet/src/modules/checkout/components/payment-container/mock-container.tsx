import { Radio as RadioGroupOption } from "@headlessui/react"
import { useT } from "@lib/i18n/provider"
import { Button, clx } from "@modules/common/components/ui"
import React, { type JSX } from "react"

import Radio from "@modules/common/components/radio"

/**
 * Checkout option for the mock payment gateway (`pp_mock`).
 *
 * Plays the role a hosted gateway page would play for a real channel: when
 * selected it shows a confirmation panel; confirming initiates the payment
 * session and completes the order (see `payment/index.tsx`).
 */
const MockGatewayContainer: React.FC<{
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  paymentInfoMap: Record<string, { title: string; icon: JSX.Element }>
  totalLabel: string
  onConfirmPayment: () => void
  isConfirming: boolean
}> = ({
  paymentProviderId,
  selectedPaymentOptionId,
  paymentInfoMap,
  totalLabel,
  onConfirmPayment,
  isConfirming,
}) => {
  const t = useT()
  const selected = selectedPaymentOptionId === paymentProviderId
  const titleKey = paymentInfoMap[paymentProviderId]?.title

  return (
    <RadioGroupOption
      key={paymentProviderId}
      value={paymentProviderId}
      className={clx(
        "mb-2 flex cursor-pointer flex-col gap-y-2 rounded-input border border-hairline bg-surface-elevated px-5 py-4 text-sm transition-colors hover:border-accent/50",
        {
          "border-accent": selected,
        }
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-x-3">
          <Radio checked={selected} />
          <span className="text-sm text-ink">
            {titleKey
              ? t(`checkout.payment.paymentTitles.${titleKey}`)
              : paymentProviderId}
          </span>
        </div>
        <span className="justify-self-end text-ink">
          {paymentInfoMap[paymentProviderId]?.icon}
        </span>
      </div>
      {selected && (
        <div className="my-4 transition-all duration-150 ease-in-out">
          <div className="mb-3 rounded-card border border-hairline bg-surface-subtle p-4">
            <span className="text-sm font-semibold text-ink">
              {t("checkout.payment.mockGatewayTitle")}
            </span>
            <p className="mt-1 text-sm text-ink-soft">
              {t("checkout.payment.mockGatewayBody")}
            </p>
          </div>
          <Button
            size="large"
            onClick={(event) => {
              event.stopPropagation()
              onConfirmPayment()
            }}
            isLoading={isConfirming}
            data-testid="mock-gateway-confirm-button"
          >
            {`${t("checkout.payment.mockConfirmPayment")}${
              totalLabel ? ` (${totalLabel})` : ""
            }`}
          </Button>
        </div>
      )}
    </RadioGroupOption>
  )
}

export default MockGatewayContainer
