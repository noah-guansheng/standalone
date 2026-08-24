import EmptyState from "@modules/common/components/empty-state"
import { getT } from "@lib/i18n/server"

const EmptyCartMessage = async () => {
  const t = await getT()

  return (
    <div className="py-16" data-testid="empty-cart-message">
      <EmptyState
        title={t("cart.empty.title")}
        description={t("cart.empty.description")}
        actionHref="/store"
        actionLabel={t("cart.empty.actionLabel")}
      />
    </div>
  )
}

export default EmptyCartMessage
