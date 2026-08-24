import { declineTransferRequest } from "@lib/data/orders"
import { getT } from "@lib/i18n/server"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params

  const { success, error } = await declineTransferRequest(id, token)
  const t = await getT()

  return (
    <div className="mx-auto mt-10 mb-20 flex w-4/5 flex-col items-start gap-y-4 small:w-2/5">
      <TransferImage />
      <div className="flex flex-col gap-y-6">
        {success && (
          <>
            <h1 className="font-display text-2xl font-medium text-ink">
              {t("order.transfer.declineSuccess")}
            </h1>
            <p className="text-sm leading-6 text-ink-soft">
              {t("order.transfer.declineSuccessDescription", { id })}
            </p>
          </>
        )}
        {!success && (
          <>
            <p className="text-sm leading-6 text-ink-soft">
              {t("order.transfer.declineError")}
            </p>
            {error && (
              <p className="text-sm text-error">
                {t("order.transfer.errorMessage", { error })}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
