import { Radio as RadioGroupOption } from "@headlessui/react"
import { useT } from "@lib/i18n/provider"
import { clx } from "@modules/common/components/ui"
import React, { type JSX } from "react"

import Radio from "@modules/common/components/radio"

/**
 * Checkout option for NOWPayments (`pp_nowpayments_*`).
 *
 * Selecting it shows how crypto checkout works. The review step redirects
 * the customer to the hosted invoice URL stored on the payment session.
 */
const NowpaymentsContainer: React.FC<{
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  paymentInfoMap: Record<string, { title: string; icon: JSX.Element }>
}> = ({ paymentProviderId, selectedPaymentOptionId, paymentInfoMap }) => {
  const t = useT()
  const selected = selectedPaymentOptionId === paymentProviderId
  const titleKey = paymentInfoMap[paymentProviderId]?.title ?? "crypto"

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
            {t(`checkout.payment.paymentTitles.${titleKey}`)}
          </span>
        </div>
        <span className="justify-self-end text-ink">
          {paymentInfoMap[paymentProviderId]?.icon}
        </span>
      </div>
      {selected && (
        <div className="my-4 rounded-card border border-hairline bg-surface-subtle p-4">
          <span className="text-sm font-semibold text-ink">
            {t("checkout.payment.cryptoTitle")}
          </span>
          <p className="mt-1 text-sm text-ink-soft">
            {t("checkout.payment.cryptoBody")}
          </p>
        </div>
      )}
    </RadioGroupOption>
  )
}

export default NowpaymentsContainer
