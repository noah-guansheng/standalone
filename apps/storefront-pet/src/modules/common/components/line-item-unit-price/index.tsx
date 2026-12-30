import { convertToLocale, toNumber } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

type LineItemUnitPriceProps = {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  style?: "default" | "tight"
  currencyCode: string
}

const LineItemUnitPrice = ({
  item,
  style = "default",
  currencyCode,
}: LineItemUnitPriceProps) => {
  const total = toNumber(item.total)
  const original_total = toNumber(item.original_total)
  const hasReducedPrice = total < original_total

  const percentage_diff =
    original_total > 0
      ? Math.round(((original_total - total) / original_total) * 100)
      : 0

  return (
    <div className="flex h-full flex-col justify-center text-sm text-ink-soft">
      {hasReducedPrice && (
        <>
          <p>
            {style === "default" && (
              <span className="text-ink-faint">Original: </span>
            )}
            <span
              className="text-ink-faint line-through"
              data-testid="product-unit-original-price"
            >
              {convertToLocale({
                amount: original_total / (item.quantity || 1),
                currency_code: currencyCode,
              })}
            </span>
          </p>
          {style === "default" && (
            <span className="text-accent">-{percentage_diff}%</span>
          )}
        </>
      )}
      <span
        className={clx({
          "text-accent": hasReducedPrice,
        })}
        data-testid="product-unit-price"
      >
        {convertToLocale({
          amount: total / (item.quantity || 1),
          currency_code: currencyCode,
        })}
      </span>
    </div>
  )
}

export default LineItemUnitPrice
