"use client"

import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n/provider"
import DeleteButton from "@modules/common/components/delete-button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LineItemUnitPrice from "@modules/common/components/line-item-unit-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import QuantityStepper from "@modules/common/components/quantity-stepper"
import Thumbnail from "@modules/products/components/thumbnail"

type ItemProps = {
  item: HttpTypes.StoreCartLineItem
  type?: "full" | "preview"
  currencyCode: string
}

const Item = ({ item, type = "full", currencyCode }: ItemProps) => {
  const t = useT()

  if (type === "preview") {
    return (
      <div
        className="grid grid-cols-[80px_1fr] gap-x-4 py-4"
        data-testid="product-row"
      >
        <LocalizedClientLink
          href={`/products/${item.product_handle}`}
          className="w-20"
        >
          <Thumbnail
            thumbnail={item.thumbnail}
            images={item.variant?.product?.images}
            size="square"
            flat
          />
        </LocalizedClientLink>
        <div className="flex flex-col justify-between min-w-0">
          <div className="flex min-w-0 flex-col">
            <LocalizedClientLink
              href={`/products/${item.product_handle}`}
              className="truncate text-sm font-medium text-ink hover:text-accent transition-colors"
              data-testid="product-title"
            >
              {item.product_title}
            </LocalizedClientLink>
            <LineItemOptions variant={item.variant} data-testid="product-variant" />
          </div>
          <div className="mt-2 flex flex-col items-end">
            <span className="flex gap-x-1 text-sm text-ink-faint">
              <span>{item.quantity}x</span>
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
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className="grid grid-cols-[96px_1fr] gap-x-4 rounded-card border border-hairline bg-surface-elevated p-4 small:p-5"
      data-testid="product-row"
    >
      <LocalizedClientLink
        href={`/products/${item.product_handle}`}
        className="w-24"
      >
        <Thumbnail
          thumbnail={item.thumbnail}
          images={item.variant?.product?.images}
          size="square"
          flat
        />
      </LocalizedClientLink>
      <div className="flex min-w-0 flex-col justify-between">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col">
            <LocalizedClientLink
              href={`/products/${item.product_handle}`}
              className="text-base font-medium text-ink hover:text-accent transition-colors"
              data-testid="product-title"
            >
              {item.product_title}
            </LocalizedClientLink>
            <LineItemOptions variant={item.variant} data-testid="product-variant" />
          </div>
          <div className="hidden shrink-0 flex-col items-end small:flex">
            <LineItemUnitPrice
              item={item}
              style="tight"
              currencyCode={currencyCode}
            />
            <span className="mt-1">
              <LineItemPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </span>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <QuantityStepper
            itemId={item.id}
            quantity={item.quantity}
            data-testid="product-select-button"
          />
          <div className="flex items-center gap-x-4">
            <div className="flex flex-col items-end small:hidden">
              <LineItemPrice
                item={item}
                style="tight"
                currencyCode={currencyCode}
              />
            </div>
            <DeleteButton id={item.id} data-testid="product-delete-button">
              {t("cart.items.remove")}
            </DeleteButton>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Item
