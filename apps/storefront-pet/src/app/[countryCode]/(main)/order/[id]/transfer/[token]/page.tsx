import { getT } from "@lib/i18n/server"
import TransferActions from "@modules/order/components/transfer-actions"
import TransferImage from "@modules/order/components/transfer-image"

export default async function TransferPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>
}) {
  const { id, token } = await params
  const t = await getT()

  return (
    <div className="mx-auto mt-10 mb-20 flex w-4/5 flex-col items-start gap-y-4 small:w-2/5">
      <TransferImage />
      <div className="flex flex-col gap-y-6">
        <h1 className="font-display text-2xl font-medium text-ink">
          {t("order.transfer.requestTitle", { id })}
        </h1>
        <p className="text-sm leading-6 text-ink-soft">
          {t("order.transfer.requestDescription", { id })}
        </p>
        <div className="h-px w-full bg-hairline" />
        <p className="text-sm leading-6 text-ink-soft">
          {t("order.transfer.requestAcceptNote")}
        </p>
        <p className="text-sm leading-6 text-ink-soft">
          {t("order.transfer.requestDeclineNote")}
        </p>
        <div className="h-px w-full bg-hairline" />
        <TransferActions id={id} token={token} />
      </div>
    </div>
  )
}
