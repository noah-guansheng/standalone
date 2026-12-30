"use client"
import { RadioGroup } from "@headlessui/react"
import { isMockGateway, isNowpayments, isStripeLike, paymentInfoMap } from "@lib/constants"
import { initiatePaymentSession, placeOrder } from "@lib/data/cart"
import { useT } from "@lib/i18n/provider"
import { convertToLocale, toNumber } from "@lib/util/money"
import { CheckCircleSolid, CreditCard } from "@medusajs/icons"
import ErrorMessage from "@modules/checkout/components/error-message"
import MockGatewayContainer from "@modules/checkout/components/payment-container/mock-container"
import NowpaymentsContainer from "@modules/checkout/components/payment-container/nowpayments-container"
import PaymentContainer, {
  StripeCardContainer,
} from "@modules/checkout/components/payment-container"
import Divider from "@modules/common/components/divider"
import {
  Button,
  Container,
  clx,
} from "@modules/common/components/ui"
import { HttpTypes } from "@medusajs/types"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useEffect, useState } from "react"

const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const t = useT()
  const activeSession = cart.payment_collection?.payment_sessions?.find(
    (paymentSession) => paymentSession.status === "pending"
  )

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cardBrand, setCardBrand] = useState<string | null>(null)
  const [cardComplete, setCardComplete] = useState(false)
  const [isConfirmingMock, setIsConfirmingMock] = useState(false)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
    activeSession?.provider_id ?? ""
  )

  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()

  const isOpen = searchParams.get("step") === "payment"

  const setPaymentMethod = async (method: string) => {
    setError(null)
    setSelectedPaymentMethod(method)
    if (isStripeLike(method)) {
      await initiatePaymentSession(cart, {
        provider_id: method,
      })
    }
  }

  const paidByGiftcard = !!(
    (cart as unknown as Record<string, unknown>)?.gift_cards && ((cart as unknown as Record<string, unknown>)?.gift_cards as unknown[])?.length > 0 && toNumber(cart?.total) === 0
  )

  const paymentReady =
    (activeSession && (cart?.shipping_methods?.length ?? 0) !== 0) || paidByGiftcard

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams)
      params.set(name, value)

      return params.toString()
    },
    [searchParams]
  )

  const handleEdit = () => {
    router.push(pathname + "?" + createQueryString("step", "payment"), {
      scroll: false,
    })
  }

  const handleSubmit = async () => {
    setIsLoading(true)
    try {
      const shouldInputCard =
        isStripeLike(selectedPaymentMethod) && !activeSession

      const checkActiveSession =
        activeSession?.provider_id === selectedPaymentMethod

      if (!checkActiveSession) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }

      if (!shouldInputCard) {
        return router.push(
          pathname + "?" + createQueryString("step", "review"),
          {
            scroll: false,
          }
        )
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Mock gateway checkout: plays the part of the hosted gateway page. It
   * initiates the payment session (`initiatePayment` on `pp_mock`) and
   * completes the cart: the provider auto-authorizes and captures, then the
   * order is created. `placeOrder` redirects to the confirmation page.
   */
  const handleMockConfirmPayment = async () => {
    setError(null)
    setIsConfirmingMock(true)
    try {
      if (activeSession?.provider_id !== selectedPaymentMethod) {
        await initiatePaymentSession(cart, {
          provider_id: selectedPaymentMethod,
        })
      }
      await placeOrder()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setIsConfirmingMock(false)
    }
  }

  useEffect(() => {
    setError(null)
  }, [isOpen])

  return (
    <div className="bg-surface-elevated">
      <div className="mb-6 flex flex-row items-center justify-between">
        <h2
          className={clx(
            "font-display flex flex-row items-baseline gap-x-2 text-2xl font-medium text-ink",
            {
              "opacity-50 pointer-events-none select-none":
                !isOpen && !paymentReady,
            }
          )}
        >
          {t("checkout.steps.payment")}
          {!isOpen && paymentReady && (
            <CheckCircleSolid className="text-accent" />
          )}
        </h2>
        {!isOpen && paymentReady && (
          <button
            onClick={handleEdit}
            className="text-sm font-medium text-accent transition-colors hover:text-accent-deep"
            data-testid="edit-payment-button"
          >
            {t("checkout.steps.edit")}
          </button>
        )}
      </div>
      <div>
        <div className={isOpen ? "block" : "hidden"}>
          {!paidByGiftcard && availablePaymentMethods?.length && (
            <>
              <RadioGroup
                value={selectedPaymentMethod}
                onChange={(value: string) => setPaymentMethod(value)}
              >
                {availablePaymentMethods.map((paymentMethod) => (
                  <div key={paymentMethod.id}>
                    {isStripeLike(paymentMethod.id) ? (
                      <StripeCardContainer
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                        paymentInfoMap={paymentInfoMap}
                        setCardBrand={setCardBrand}
                        setError={setError}
                        setCardComplete={setCardComplete}
                      />
                    ) : isMockGateway(paymentMethod.id) ? (
                      <MockGatewayContainer
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                        paymentInfoMap={paymentInfoMap}
                        totalLabel={convertToLocale({
                          amount: cart.total,
                          currency_code: cart.currency_code,
                        })}
                        onConfirmPayment={handleMockConfirmPayment}
                        isConfirming={isConfirmingMock}
                      />
                    ) : isNowpayments(paymentMethod.id) ? (
                      <NowpaymentsContainer
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                        paymentInfoMap={paymentInfoMap}
                      />
                    ) : (
                      <PaymentContainer
                        paymentInfoMap={paymentInfoMap}
                        paymentProviderId={paymentMethod.id}
                        selectedPaymentOptionId={selectedPaymentMethod}
                      />
                    )}
                  </div>
                ))}
              </RadioGroup>
            </>
          )}

          {paidByGiftcard && (
            <div className="flex w-full flex-col small:w-1/3">
              <span className="mb-1 text-sm font-semibold text-ink">
                {t("checkout.payment.paymentMethod")}
              </span>
              <span
                className="text-sm text-ink-soft"
                data-testid="payment-method-summary"
              >
                {t("checkout.payment.giftCard")}
              </span>
            </div>
          )}

          <ErrorMessage
            error={error}
            data-testid="payment-method-error-message"
          />

          <Button
            size="large"
            className="mt-6"
            onClick={handleSubmit}
            isLoading={isLoading}
            disabled={
              (isStripeLike(selectedPaymentMethod) && !cardComplete) ||
              (!selectedPaymentMethod && !paidByGiftcard)
            }
            data-testid="submit-payment-button"
          >
            {!activeSession && isStripeLike(selectedPaymentMethod)
              ? ` ${t("checkout.payment.enterCardDetails")}`
              : t("checkout.payment.continueToReview")}
          </Button>
        </div>

        <div className={isOpen ? "hidden" : "block"}>
          {cart && paymentReady && activeSession ? (
            <div className="flex w-full items-start gap-x-1">
              <div className="flex w-1/3 flex-col">
                <span className="mb-1 text-sm font-semibold text-ink">
                  {t("checkout.payment.paymentMethod")}
                </span>
                <span
                  className="text-sm text-ink-soft"
                  data-testid="payment-method-summary"
                >
                  {t(
                    `checkout.payment.paymentTitles.${
                      paymentInfoMap[activeSession?.provider_id]?.title ??
                      (isNowpayments(activeSession?.provider_id) ? "crypto" : "")
                    }`
                  ) || activeSession?.provider_id}
                </span>
              </div>
              <div className="flex w-1/3 flex-col">
                <span className="mb-1 text-sm font-semibold text-ink">
                  {t("checkout.payment.paymentDetails")}
                </span>
                <div
                  className="flex items-center gap-2 text-sm text-ink-soft"
                  data-testid="payment-details-summary"
                >
                  <Container className="flex h-7 w-fit items-center rounded-card bg-surface-subtle p-2">
                    {paymentInfoMap[selectedPaymentMethod]?.icon || (
                      <CreditCard />
                    )}
                  </Container>
                  <span>
                    {isStripeLike(selectedPaymentMethod) && cardBrand
                      ? cardBrand
                      : t("checkout.payment.anotherStepWillAppear")}
                  </span>
                </div>
              </div>
            </div>
          ) : paidByGiftcard ? (
            <div className="flex w-1/3 flex-col">
              <span className="mb-1 text-sm font-semibold text-ink">
                {t("checkout.payment.paymentMethod")}
              </span>
              <span
                className="text-sm text-ink-soft"
                data-testid="payment-method-summary"
              >
                {t("checkout.payment.giftCard")}
              </span>
            </div>
          ) : null}
        </div>
      </div>
      <Divider className="mt-8" />
    </div>
  )
}

export default Payment
