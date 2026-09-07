"use client"

import { convertToLocale } from "@lib/util/money"
import { FREE_SHIPPING_THRESHOLD } from "@lib/brand"
import { useT } from "@lib/i18n/provider"
import { CheckCircleSolid, XMark } from "@medusajs/icons"
import {
  HttpTypes,
  StoreCart,
  StoreCartShippingOption,
  StorePrice,
} from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Button, clx } from "@modules/common/components/ui"
import { useState } from "react"
import { StoreFreeShippingPrice } from "types/global"

const computeTarget = (
  cart: HttpTypes.StoreCart,
  price: HttpTypes.StorePrice
) => {
  const priceRule = (price.price_rules || []).find(
    (pr) => pr.attribute === "item_total"
  )!

  const currentAmount = cart.item_total
  const targetAmount = parseFloat(priceRule.value)

  if (priceRule.operator === "gt") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount > targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount + 1 - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "gte") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount > targetAmount,
      target_remaining:
        currentAmount > targetAmount ? 0 : targetAmount - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "lt") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: targetAmount > currentAmount,
      target_remaining:
        targetAmount > currentAmount ? 0 : currentAmount + 1 - targetAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else if (priceRule.operator === "lte") {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: targetAmount > currentAmount,
      target_remaining:
        targetAmount > currentAmount ? 0 : currentAmount - targetAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  } else {
    return {
      current_amount: currentAmount,
      target_amount: targetAmount,
      target_reached: currentAmount === targetAmount,
      target_remaining:
        targetAmount > currentAmount ? 0 : targetAmount - currentAmount,
      remaining_percentage: (currentAmount / targetAmount) * 100,
    }
  }
}

export default function ShippingPriceNudge({
  variant = "inline",
  cart,
  shippingOptions,
}: {
  variant?: "popup" | "inline"
  cart: StoreCart
  shippingOptions: StoreCartShippingOption[]
}) {
  if (!cart || !shippingOptions?.length) {
    return
  }

  // Check if any shipping options have a conditional price based on item_total
  const freeShippingPrice = shippingOptions
    .map((shippingOption) => {
      const calculatedPrice = shippingOption.calculated_price

      if (!calculatedPrice) {
        return
      }

      // Get all prices that are:
      // 1. Currency code is same as the cart's
      // 2. Have a rule that is set on item_total
      const validCurrencyPrices = shippingOption.prices.filter(
        (price) =>
          price.currency_code === cart.currency_code &&
          (price.price_rules || []).some(
            (priceRule) => priceRule.attribute === "item_total"
          )
      )

      return validCurrencyPrices.map((price) => {
        return {
          ...price,
          shipping_option_id: shippingOption.id,
          ...computeTarget(cart, price),
        }
      })
    })
    .flat(1)
    .filter(Boolean)
    // We focus here entirely on free shipping, but this can be edited to handle multiple layers
    // of reduced shipping prices.
    .find((price) => price?.amount === 0)

  if (!freeShippingPrice) {
    return
  }

  if (variant === "popup") {
    return <FreeShippingPopup cart={cart} price={freeShippingPrice} />
  } else {
    return <FreeShippingInline cart={cart} price={freeShippingPrice} />
  }
}

function FreeShippingInline({
  cart,
  price,
}: {
  cart: StoreCart
  price: StorePrice & {
    target_reached: boolean
    target_remaining: number
    remaining_percentage: number
  }
}) {
  const t = useT()

  return (
    <div className="bg-surface-subtle p-2 rounded-rounded border border-hairline">
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-ink-soft">
          <div>
            {price.target_reached ? (
              <div className="flex items-center gap-1.5">
                {" "}
                <CheckCircleSolid className="text-accent inline-block" />{" "}
                {t("layout.freeShippingNudge.titleFree")}
              </div>
            ) : (
              t("layout.freeShippingNudge.titleLocked", {
                threshold: FREE_SHIPPING_THRESHOLD,
              })
            )}
          </div>

          <div
            className={clx("visible", {
              "opacity-0 invisible": price.target_reached,
            })}
          >
            {t("layout.freeShippingNudge.remainingPrefix")}{" "}
            <span className="text-ink">
              {convertToLocale({
                amount: price.target_remaining,
                currency_code: cart.currency_code,
              })}
            </span>{" "}
            {t("layout.freeShippingNudge.remainingSuffix")}
          </div>
        </div>
        <div className="flex justify-between gap-1">
          <div
            className={clx(
              "bg-gradient-to-r from-accent to-accent-deep h-1 rounded-full max-w-full duration-500 ease-in-out",
              {
                "from-accent to-accent-deep": price.target_reached,
              }
            )}
            style={{ width: `${price.remaining_percentage}%` }}
          ></div>
          <div className="bg-hairline h-1 rounded-full w-fit flex-grow"></div>
        </div>
        {!price.target_reached ? (
          <p className="text-xs leading-5 text-ink-soft">
            {t("layout.freeShippingNudge.hint", {
              threshold: FREE_SHIPPING_THRESHOLD,
            })}
          </p>
        ) : null}
      </div>
    </div>
  )
}

function FreeShippingPopup({
  cart,
  price,
}: {
  cart: StoreCart
  price: StoreFreeShippingPrice
}) {
  const t = useT()
  const [isClosed, setIsClosed] = useState(false)

  return (
    <div
      className={clx(
        "fixed bottom-5 right-5 z-10 flex flex-col items-end gap-2 transition-all duration-500 ease-in-out",
        {
          "invisible opacity-0 delay-1000": price.target_reached,
          "invisible opacity-0": isClosed,
          "visible opacity-100": !price.target_reached && !isClosed,
        }
      )}
    >
      <div>
        <Button
          className="rounded-pill border-none bg-ink p-2 shadow-none outline-none text-[15px]"
          onClick={() => setIsClosed(true)}
          aria-label={t("layout.freeShippingNudge.dismissAriaLabel")}
        >
          <XMark />
        </Button>
      </div>

      <div className="w-[400px] rounded-card border border-hairline bg-surface-elevated p-6 shadow-overlay">
        <div className="pb-4">
          <div className="space-y-3">
            <div className="flex justify-between text-[15px] text-ink-soft">
              <div>
                {price.target_reached ? (
                  <div className="flex items-center gap-1.5">
                    <CheckCircleSolid className="inline-block text-accent" />{" "}
                    {t("layout.freeShippingNudge.titleFree")}
                  </div>
                ) : (
                  t("layout.freeShippingNudge.titleLocked", {
                threshold: FREE_SHIPPING_THRESHOLD,
              })
                )}
              </div>

              <div
                className={clx("visible", {
                  "invisible opacity-0": price.target_reached,
                })}
              >
                {t("layout.freeShippingNudge.remainingPrefix")}{" "}
                <span className="text-ink">
                  {convertToLocale({
                    amount: price.target_remaining,
                    currency_code: cart.currency_code,
                  })}
                </span>{" "}
                {t("layout.freeShippingNudge.remainingSuffix")}
              </div>
            </div>
            <div className="flex justify-between gap-1">
              <div
                className="h-1.5 max-w-full rounded-full bg-gradient-to-r from-accent to-accent-deep duration-500 ease-in-out"
                style={{ width: `${price.remaining_percentage}%` }}
              ></div>
              <div className="h-1.5 w-fit flex-grow rounded-full bg-hairline"></div>
            </div>
            {!price.target_reached ? (
              <p className="text-xs leading-5 text-ink-soft">
                {t("layout.freeShippingNudge.hint", {
                  threshold: FREE_SHIPPING_THRESHOLD,
                })}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex gap-3">
          <LocalizedClientLink
            className="rounded-pill border border-hairline bg-transparent py-2.5 px-4 text-[15px] shadow-none outline-none transition-colors hover:border-accent"
            href="/cart"
          >
            {t("layout.freeShippingNudge.viewCart")}
          </LocalizedClientLink>

          <LocalizedClientLink
            className="flex-grow rounded-pill bg-accent py-2.5 px-4 text-center text-[15px] font-medium text-accent-ink shadow-none outline-none transition-colors hover:bg-accent-deep"
            href="/store"
          >
            {t("layout.freeShippingNudge.viewProducts")}
          </LocalizedClientLink>
        </div>
      </div>
    </div>
  )
}
