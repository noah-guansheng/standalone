"use client"
import { setAddresses } from "@lib/data/cart"
import useToggleState from "@lib/hooks/use-toggle-state"
import { useT } from "@lib/i18n/provider"
import compareAddresses from "@lib/util/compare-addresses"
import { CheckCircleSolid, Spinner } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import Divider from "@modules/common/components/divider"
import { Text } from "@modules/common/components/ui"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useActionState } from "react"
import BillingAddress from "../billing_address"
import ErrorMessage from "../error-message"
import ShippingAddress from "../shipping-address"
import { SubmitButton } from "../submit-button"

const Addresses = ({
  cart,
  customer,
}: {
  cart: HttpTypes.StoreCart | null
  customer: HttpTypes.StoreCustomer | null
}) => {
  const t = useT()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "address"

  const { state: sameAsBilling, toggle: toggleSameAsBilling } = useToggleState(
    cart?.shipping_address && cart?.billing_address
      ? compareAddresses(cart?.shipping_address, cart?.billing_address)
      : true
  )

  const handleEdit = () => {
    router.push(pathname + "?step=address")
  }

  const [message, formAction] = useActionState(setAddresses, null)

  return (
    <div className="bg-surface-elevated">
      <div className="mb-6 flex flex-row items-center justify-between">
        <h2 className="font-display flex flex-row items-baseline gap-x-2 text-2xl font-medium text-ink">
          {t("checkout.steps.shippingAddress")}
          {!isOpen && <CheckCircleSolid className="text-accent" />}
        </h2>
        {!isOpen && cart?.shipping_address && (
          <Text>
            <button
              onClick={handleEdit}
              className="text-sm font-medium text-accent transition-colors hover:text-accent-deep"
              data-testid="edit-address-button"
            >
              {t("checkout.steps.edit")}
            </button>
          </Text>
        )}
      </div>
      {isOpen ? (
        <form action={formAction}>
          <div className="pb-8">
            <ShippingAddress
              customer={customer}
              checked={sameAsBilling}
              onChange={toggleSameAsBilling}
              cart={cart}
            />

            {!sameAsBilling && (
              <div>
                <h2 className="font-display gap-x-4 pb-6 pt-8 text-2xl font-medium text-ink">
                  {t("checkout.steps.billingAddress")}
                </h2>

                <BillingAddress cart={cart} />
              </div>
            )}
            <SubmitButton className="mt-6" data-testid="submit-address-button">
              {t("checkout.address.continueToDelivery")}
            </SubmitButton>
            <ErrorMessage error={message} data-testid="address-error-message" />
          </div>
        </form>
      ) : (
        <div>
          <div className="text-small-regular">
            {cart && cart.shipping_address ? (
              <div className="flex items-start gap-x-8">
                <div className="flex items-start gap-x-1 w-full">
                  <div
                    className="flex w-1/3 flex-col"
                    data-testid="shipping-address-summary"
                  >
                    <span className="mb-1 text-sm font-semibold text-ink">
                      {t("checkout.address.shippingAddressSummary")}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.shipping_address.first_name}{" "}
                      {cart.shipping_address.last_name}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.shipping_address.address_1}{" "}
                      {cart.shipping_address.address_2}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.shipping_address.postal_code},{" "}
                      {cart.shipping_address.city}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.shipping_address.country_code?.toUpperCase()}
                    </span>
                  </div>

                  <div
                    className="flex w-1/3 flex-col"
                    data-testid="shipping-contact-summary"
                  >
                    <span className="mb-1 text-sm font-semibold text-ink">
                      {t("checkout.address.contact")}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.shipping_address.phone}
                    </span>
                    <span className="text-sm text-ink-soft">
                      {cart.email}
                    </span>
                  </div>

                  <div
                    className="flex w-1/3 flex-col"
                    data-testid="billing-address-summary"
                  >
                    <span className="mb-1 text-sm font-semibold text-ink">
                      {t("checkout.address.billingAddressSummary")}
                    </span>

                    {sameAsBilling ? (
                      <span className="text-sm text-ink-soft">
                        {t("checkout.address.sameBillingNote")}
                      </span>
                    ) : (
                      <>
                        <span className="text-sm text-ink-soft">
                          {cart.billing_address?.first_name}{" "}
                          {cart.billing_address?.last_name}
                        </span>
                        <span className="text-sm text-ink-soft">
                          {cart.billing_address?.address_1}{" "}
                          {cart.billing_address?.address_2}
                        </span>
                        <span className="text-sm text-ink-soft">
                          {cart.billing_address?.postal_code},{" "}
                          {cart.billing_address?.city}
                        </span>
                        <span className="text-sm text-ink-soft">
                          {cart.billing_address?.country_code?.toUpperCase()}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <Spinner className="animate-spin" />
              </div>
            )}
          </div>
        </div>
      )}
      <Divider className="mt-8" />
    </div>
  )
}

export default Addresses
