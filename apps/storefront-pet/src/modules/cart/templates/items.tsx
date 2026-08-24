import repeat from "@lib/util/repeat"
import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

import Item from "@modules/cart/components/item"
import SkeletonLineItem from "@modules/skeletons/components/skeleton-line-item"

type ItemsTemplateProps = {
  cart?: HttpTypes.StoreCart
}

const ItemsTemplate = async ({ cart }: ItemsTemplateProps) => {
  const t = await getT()
  const items = cart?.items
  const count = items?.reduce((acc, item) => acc + item.quantity, 0) ?? 0

  return (
    <div>
      <div className="flex items-baseline justify-between pb-6">
        <h1
          className="font-display text-3xl font-medium text-ink"
          data-testid="cart-heading"
        >
          {t("cart.items.heading")}
        </h1>
        {count > 0 && (
          <span className="text-sm text-ink-soft">
            {count === 1
              ? t("cart.items.itemCountOne", { count })
              : t("cart.items.itemCountMany", { count })}
          </span>
        )}
      </div>
      <div className="flex flex-col gap-y-4" data-testid="cart-items">
        {items
          ? items
              .sort((a, b) => {
                return (a.created_at ?? "") > (b.created_at ?? "") ? -1 : 1
              })
              .map((item) => {
                return (
                  <Item
                    key={item.id}
                    item={item}
                    currencyCode={cart?.currency_code}
                  />
                )
              })
          : repeat(5).map((i) => {
              return <SkeletonLineItem key={i} />
            })}
      </div>
    </div>
  )
}

export default ItemsTemplate
