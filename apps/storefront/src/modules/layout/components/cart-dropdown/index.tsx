"use client"

import {
  Popover,
  PopoverButton,
  PopoverPanel,
  Transition,
} from "@headlessui/react"
import { convertToLocale } from "@lib/util/money"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"
import { ShoppingCart } from "@medusajs/icons"
import DeleteButton from "@modules/common/components/delete-button"
import Button from "@modules/common/components/design-system/button"
import LineItemOptions from "@modules/common/components/line-item-options"
import LineItemPrice from "@modules/common/components/line-item-price"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import QuantityStepper from "@modules/common/components/quantity-stepper"
import Thumbnail from "@modules/products/components/thumbnail"
import { usePathname } from "next/navigation"
import { Fragment, useCallback, useEffect, useRef, useState } from "react"

const CartDropdown = ({
  cart: cartState,
}: {
  cart?: HttpTypes.StoreCart | null
}) => {
  const t = useT()
  const [activeTimer, setActiveTimer] = useState<NodeJS.Timer | undefined>(
    undefined
  )
  const [cartDropdownOpen, setCartDropdownOpen] = useState(false)

  const open = useCallback(() => setCartDropdownOpen(true), [])
  const close = useCallback(() => setCartDropdownOpen(false), [])

  const totalItems =
    cartState?.items?.reduce((acc, item) => {
      return acc + item.quantity
    }, 0) || 0

  const subtotal = cartState?.subtotal ?? 0
  const itemRef = useRef<number>(totalItems || 0)

  const timedOpen = useCallback(() => {
    open()

    const timer = setTimeout(close, 5000)

    setActiveTimer(timer)
  }, [open, close])

  const openAndCancel = () => {
    if (activeTimer) {
      clearTimeout(activeTimer)
    }

    open()
  }

  // Clean up the timer when the component unmounts
  useEffect(() => {
    return () => {
      if (activeTimer) {
        clearTimeout(activeTimer)
      }
    }
  }, [activeTimer])

  const pathname = usePathname()

  // open cart dropdown when modifying the cart items, but only if we're not on the cart page
  useEffect(() => {
    if (itemRef.current !== totalItems && !pathname.includes("/cart")) {
      timedOpen()
    }
    itemRef.current = totalItems
  }, [totalItems, pathname, timedOpen])

  return (
    <div
      className="h-full z-50"
      onMouseEnter={openAndCancel}
      onMouseLeave={close}
    >
      <Popover className="relative h-full">
        <PopoverButton
          className="h-full"
          aria-label={t("layout.cartDropdown.cartAriaLabel", { count: totalItems })}
        >
          <LocalizedClientLink
            className="relative flex items-center gap-2 text-ink hover:text-accent transition-colors"
            href="/cart"
            aria-label={t("layout.cartDropdown.cartAriaLabel", { count: totalItems })}
            data-testid="nav-cart-link"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            {totalItems > 0 ? (
              <span
                className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-accent px-1 text-[11px] font-semibold text-accent-ink"
                data-testid="nav-cart-count"
              >
                {totalItems}
              </span>
            ) : null}
          </LocalizedClientLink>
        </PopoverButton>
        <Transition
          show={cartDropdownOpen}
          as={Fragment}
          enter="transition ease-out duration-200"
          enterFrom="opacity-0 translate-y-1"
          enterTo="opacity-100 translate-y-0"
          leave="transition ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0"
          leaveTo="opacity-0 translate-y-1"
        >
          <PopoverPanel
            static
            className="hidden small:block absolute top-[calc(100%+1px)] right-0 w-[420px] rounded-card border border-hairline bg-surface-elevated text-ink shadow-overlay"
            data-testid="nav-cart-dropdown"
          >
            <div className="p-4 flex items-center justify-center">
              <h3 className="font-display text-large-semi">
                {t("layout.cartDropdown.cart")}
              </h3>
            </div>
            {cartState && cartState.items?.length ? (
              <>
                <div className="overflow-y-scroll max-h-[402px] px-4 grid grid-cols-1 gap-y-6 no-scrollbar p-px">
                  {cartState.items
                    .sort((a, b) => {
                      return (a.created_at ?? "") > (b.created_at ?? "")
                        ? -1
                        : 1
                    })
                    .map((item) => (
                      <div
                        className="grid grid-cols-[96px_1fr] gap-x-4"
                        key={item.id}
                        data-testid="cart-item"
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
                        <div className="flex flex-col justify-between flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex min-w-0 flex-col">
                              <h3 className="text-sm font-medium leading-5 text-ink overflow-hidden text-ellipsis whitespace-nowrap">
                                <LocalizedClientLink
                                  href={`/products/${item.product_handle}`}
                                  data-testid="product-link"
                                >
                                  {item.title}
                                </LocalizedClientLink>
                              </h3>
                              <LineItemOptions
                                variant={item.variant}
                                data-testid="cart-item-variant"
                                data-value={item.variant}
                              />
                            </div>
                            <div className="flex shrink-0 justify-end">
                              <LineItemPrice
                                item={item}
                                style="tight"
                                currencyCode={cartState.currency_code}
                              />
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <QuantityStepper
                              itemId={item.id}
                              quantity={item.quantity}
                              size="small"
                              data-testid="cart-item-quantity"
                            />
                            <DeleteButton
                              id={item.id}
                              data-testid="cart-item-remove-button"
                            >
                              {t("layout.cartDropdown.remove")}
                            </DeleteButton>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="p-4 flex flex-col gap-y-3 text-small-regular">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">
                      {t("layout.cartDropdown.subtotalExcludingTaxes")}
                    </span>
                    <span
                      className="text-large-semi"
                      data-testid="cart-subtotal"
                      data-value={subtotal}
                    >
                      {convertToLocale({
                        amount: subtotal,
                        currency_code: cartState.currency_code,
                      })}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <LocalizedClientLink href="/cart" passHref>
                      <Button
                        variant="secondary"
                        className="w-full"
                        data-testid="go-to-cart-button"
                      >
                        {t("layout.cartDropdown.viewCart")}
                      </Button>
                    </LocalizedClientLink>
                    <LocalizedClientLink href="/checkout?step=address" passHref>
                      <Button className="w-full" data-testid="checkout-button">
                        {t("layout.cartDropdown.checkout")}
                      </Button>
                    </LocalizedClientLink>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <div className="flex py-16 flex-col gap-y-4 items-center justify-center">
                  <div className="bg-accent text-small-regular flex items-center justify-center w-6 h-6 rounded-pill text-accent-ink">
                    <span>0</span>
                  </div>
                  <span className="text-ink-soft">
                    {t("layout.cartDropdown.emptyMessage")}
                  </span>
                  <div>
                    <LocalizedClientLink href="/store">
                      <>
                        <span className="sr-only">
                          {t("layout.cartDropdown.emptyCtaSrOnly")}
                        </span>
                        <Button onClick={close}>
                          {t("layout.cartDropdown.emptyCta")}
                        </Button>
                      </>
                    </LocalizedClientLink>
                  </div>
                </div>
              </div>
            )}
          </PopoverPanel>
        </Transition>
      </Popover>
    </div>
  )
}

export default CartDropdown
