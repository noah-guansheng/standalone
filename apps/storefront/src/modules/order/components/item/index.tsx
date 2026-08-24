import { HttpTypes } from "@medusajs/types"

import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  currencyCode: string
}

const Item = ({ item, currencyCode }: ItemProps) => {
  return (
    <div
      className="grid w-full grid-cols-[64px_1fr_auto] items-center gap-x-4 py-4"
      data-testid="product-row"
    >
      <div className="flex w-16">
        <Thumbnail thumbnail={item.thumbnail} size="square" flat />
      </div>

      <div className="flex min-w-0 flex-col text-left">
        <span
          className="truncate text-sm font-medium text-ink"
          data-testid="product-name"
        >
          {item.product_title}
        </span>
        <LineItemOptions variant={item.variant} data-testid="product-variant" />
      </div>

      <span className="flex flex-col items-end justify-center">
        <span className="flex gap-x-1 text-sm text-ink-faint">
          <span data-testid="product-quantity">{item.quantity}</span>x{" "}
          <LineItemUnitPrice
            item={item}
            style="tight"
            currencyCode={currencyCode}
          />
        </span>

        <LineItemPrice
          item={item}
          style="tight"
          currencyCode={currencyCode}
        />
      </span>
    </div>
  )
}

export default Item
