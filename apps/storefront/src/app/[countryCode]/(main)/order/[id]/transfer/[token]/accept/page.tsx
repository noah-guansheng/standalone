import { acceptTransferRequest } from "@lib/data/orders"
import { getT } from "@lib/i18n/server"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params

  const { success, error } = await acceptTransferRequest(id, token)
  const t = await getT()

  return (
    <div className="mx-auto mt-10 mb-20 flex w-4/5 flex-col items-start gap-y-4 small:w-2/5">
      <TransferImage />
      <div className="flex flex-col gap-y-6">
        {success && (
          <>
            <h1 className="font-display text-2xl font-medium text-ink">
              {t("order.transfer.acceptSuccess")}
            </h1>
            <p className="text-sm leading-6 text-ink-soft">
              {t("order.transfer.acceptSuccessDescription", { id })}
            </p>
          </>
        )}
        {!success && (
          <>
            <p className="text-sm leading-6 text-ink-soft">
              {t("order.transfer.acceptError")}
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
