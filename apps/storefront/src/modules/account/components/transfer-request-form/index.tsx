"use client"
import { createTransferRequest } from "@lib/data/orders"
import { useT } from "@lib/i18n/provider"
import { CheckCircleMiniSolid, XCircleSolid } from "@medusajs/icons"
import { IconButton, Input } from "@modules/common/components/ui"
import { useActionState } from "react"
// TODO: Re-add Toaster component when needed
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { useEffect, useState } from "react"

export default function TransferRequestForm() {
  const t = useT()
  const [showSuccess, setShowSuccess] = useState(false)

  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  useEffect(() => {
    if (state.success && state.order) {
      setShowSuccess(true)
    }
  }, [state.success, state.order])

  return (
    <div className="flex flex-col gap-y-4 w-full">
      <div className="grid sm:grid-cols-2 items-center gap-x-8 gap-y-4 w-full">
        <div className="flex flex-col gap-y-1">
          <h3 className="text-sm font-semibold text-ink">
            {t("order.transferRequestForm.title")}
          </h3>
          <p className="text-sm text-ink-soft">
            {t("order.transferRequestForm.description")}
          </p>
        </div>
        <form
          action={formAction}
          className="flex flex-col gap-y-1 sm:items-end"
        >
          <div className="flex flex-col gap-y-2 w-full">
            <Input
              className="w-full"
              name="order_id"
              placeholder={t("order.transferRequestForm.orderIdPlaceholder")}
            />
            <SubmitButton
              variant="secondary"
              size="small"
              className="w-fit whitespace-nowrap self-end"
            >
              {t("order.transferRequestForm.requestTransfer")}
            </SubmitButton>
          </div>
        </form>
      </div>
      {!state.success && state.error && (
        <p className="text-right text-sm text-error">
          {state.error}
        </p>
      )}
      {showSuccess && (
        <div className="flex justify-between p-4 bg-surface-subtle border border-hairline rounded-input w-full self-stretch items-center">
          <div className="flex gap-x-2 items-center">
            <CheckCircleMiniSolid className="w-4 h-4 text-accent" />
            <div className="flex flex-col gap-y-1">
              <span className="text-sm font-medium text-ink">
                {t("order.transferRequestForm.requested", {
                  id: state.order?.id,
                })}
              </span>
              <span className="text-sm text-ink-soft">
                {t("order.transferRequestForm.emailSent", {
                  email: state.order?.email,
                })}
              </span>
            </div>
          </div>
          <IconButton
            className="h-fit"
            onClick={() => setShowSuccess(false)}
            aria-label={t("order.transferRequestForm.dismissAriaLabel")}
          >
            <XCircleSolid className="w-4 h-4 text-ink-faint" />
          </IconButton>
        </div>
      )}
    </div>
  )
}
