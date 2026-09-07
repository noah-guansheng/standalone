"use client"

import { isManual, isMockGateway, isNowpayments, isStripeLike, nowpaymentsInvoiceUrl } from "@lib/constants"
import { initiatePaymentSession, placeOrder } from "@lib/data/cart"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"
import { Button } from "@modules/common/components/ui"
import { useElements, useStripe } from "@stripe/react-stripe-js"
import { useSearchParams } from "next/navigation"
import React, { useState } from "react"
import ErrorMessage from "../error-message"

type PaymentButtonProps = {
  cart: HttpTypes.StoreCart
  "data-testid": string
}

const PaymentButton: React.FC<PaymentButtonProps> = ({
  cart,
  "data-testid": dataTestId,
}) => {
  const t = useT()
  const notReady =
    !cart ||
    !cart.shipping_address ||
    !cart.billing_address ||
    !cart.email ||
    (cart.shipping_methods?.length ?? 0) < 1

  const paymentSession = cart.payment_collection?.payment_sessions?.[0]

  switch (true) {
    case isStripeLike(paymentSession?.provider_id):
      return (
        <StripePaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    case isManual(paymentSession?.provider_id):
      return (
        <ManualTestPaymentButton notReady={notReady} data-testid={dataTestId} />
      )
    case isMockGateway(paymentSession?.provider_id):
      return (
        <MockGatewayPaymentButton
          notReady={notReady}
          data-testid={dataTestId}
        />
      )
    case isNowpayments(paymentSession?.provider_id):
      return (
        <NowpaymentsPaymentButton
          notReady={notReady}
          cart={cart}
          data-testid={dataTestId}
        />
      )
    default:
      return (
        <Button disabled>{t("checkout.payment.selectPaymentMethod")}</Button>
      )
  }
}

/**
 * The mock gateway session is initiated at the payment step; placing the
 * order authorizes (and the provider captures) it during cart completion.
 */
const MockGatewayPaymentButton = ({
  notReady,
  "data-testid": dataTestId,
}: {
  notReady: boolean
  "data-testid"?: string
}) => {
  const t = useT()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handlePayment = () => {
    setSubmitting(true)
    placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid={dataTestId}
      >
        {t("checkout.payment.placeOrder")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="mock-payment-error-message"
      />
    </>
  )
}

/**
 * Hosted NOWPayments invoice: redirect to invoice_url, then place the order
 * after NOWPayments sends the customer back (`np=return`).
 */
const NowpaymentsPaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const t = useT()
  const searchParams = useSearchParams()
  const returning = searchParams.get("np") === "return"
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const session = cart.payment_collection?.payment_sessions?.find((item) =>
    isNowpayments(item.provider_id)
  )

  const handlePayment = async () => {
    setSubmitting(true)
    setErrorMessage(null)
    try {
      if (returning) {
        await placeOrder()
        return
      }
      let invoiceUrl = nowpaymentsInvoiceUrl(
        session?.data as Record<string, unknown> | undefined
      )
      if (!invoiceUrl) {
        if (!session?.provider_id) {
          throw new Error(t("checkout.payment.selectPaymentMethod"))
        }
        const collection = (await initiatePaymentSession(cart, {
          provider_id: session.provider_id,
        })) as {
          payment_sessions?: { provider_id?: string; data?: Record<string, unknown> }[]
          payment_collection?: {
            payment_sessions?: { provider_id?: string; data?: Record<string, unknown> }[]
          }
        }
        const sessions =
          collection.payment_sessions ??
          collection.payment_collection?.payment_sessions ??
          []
        const nextSession =
          sessions.find((item) => isNowpayments(item.provider_id)) ?? sessions[0]
        invoiceUrl = nowpaymentsInvoiceUrl(nextSession?.data)
      }
      if (!invoiceUrl) {
        throw new Error(t("checkout.payment.cryptoBody"))
      }
      window.location.assign(invoiceUrl)
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : String(err))
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid={dataTestId}
      >
        {returning
          ? t("checkout.payment.placeOrder")
          : t("checkout.payment.cryptoContinue")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="nowpayments-error-message"
      />
    </>
  )
}

const StripePaymentButton = ({
  cart,
  notReady,
  "data-testid": dataTestId,
}: {
  cart: HttpTypes.StoreCart
  notReady: boolean
  "data-testid"?: string
}) => {
  const t = useT()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const stripe = useStripe()
  const elements = useElements()
  const card = elements?.getElement("card")

  const session = cart.payment_collection?.payment_sessions?.find(
    (s) => s.status === "pending"
  )

  const disabled = !stripe || !elements ? true : false

  const handlePayment = async () => {
    setSubmitting(true)

    if (!stripe || !elements || !card || !cart) {
      setSubmitting(false)
      return
    }

    await stripe
      .confirmCardPayment(session?.data.client_secret as string, {
        payment_method: {
          card: card,
          billing_details: {
            name:
              cart.billing_address?.first_name +
              " " +
              cart.billing_address?.last_name,
            address: {
              city: cart.billing_address?.city ?? undefined,
              country: cart.billing_address?.country_code ?? undefined,
              line1: cart.billing_address?.address_1 ?? undefined,
              line2: cart.billing_address?.address_2 ?? undefined,
              postal_code: cart.billing_address?.postal_code ?? undefined,
              state: cart.billing_address?.province ?? undefined,
            },
            email: cart.email,
            phone: cart.billing_address?.phone ?? undefined,
          },
        },
      })
      .then(({ error, paymentIntent }) => {
        if (error) {
          const pi = error.payment_intent

          if (
            (pi && pi.status === "requires_capture") ||
            (pi && pi.status === "succeeded")
          ) {
            onPaymentCompleted()
          }

          setErrorMessage(error.message || null)
          return
        }

        if (
          (paymentIntent && paymentIntent.status === "requires_capture") ||
          paymentIntent.status === "succeeded"
        ) {
          return onPaymentCompleted()
        }

        return
      })
  }

  return (
    <>
      <Button
        disabled={disabled || notReady}
        onClick={handlePayment}
        size="large"
        isLoading={submitting}
        data-testid={dataTestId}
      >
        {t("checkout.payment.placeOrder")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="stripe-payment-error-message"
      />
    </>
  )
}

const ManualTestPaymentButton = ({ notReady }: { notReady: boolean }) => {
  const t = useT()
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const onPaymentCompleted = async () => {
    await placeOrder()
      .catch((err) => {
        setErrorMessage(err.message)
      })
      .finally(() => {
        setSubmitting(false)
      })
  }

  const handlePayment = () => {
    setSubmitting(true)

    onPaymentCompleted()
  }

  return (
    <>
      <Button
        disabled={notReady}
        isLoading={submitting}
        onClick={handlePayment}
        size="large"
        data-testid="submit-order-button"
      >
        {t("checkout.payment.placeOrder")}
      </Button>
      <ErrorMessage
        error={errorMessage}
        data-testid="manual-payment-error-message"
      />
    </>
  )
}

export default PaymentButton
