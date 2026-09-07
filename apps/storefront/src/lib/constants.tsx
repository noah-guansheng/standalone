import { CreditCard, Paypal } from "@medusajs/icons"
import React from "react"

const CryptoMark = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 16 16"
    className="h-4 w-4 fill-current"
  >
    <path d="M8 1.2A6.8 6.8 0 1 0 8 14.8 6.8 6.8 0 0 0 8 1.2Zm.4 2.4 1.7.5-.3 1.1 1.1.3-.4 1.2-1.1-.3-.2.7 1.3.4-.4 1.2-1.3-.4-.5 1.6-1.3-.4.5-1.6-1.1-.3.4-1.2 1.1.3.2-.6-1.2-.4.4-1.2 1.2.3.3-1.1 1.6.4Zm-.2 2.3-.2.7 1.2.3.2-.7-1.2-.3Zm.3 2.2-.2.6 1.3.4.2-.7-1.3-.3Z" />
  </svg>
)

/**
 * Map of payment provider_id to their title key and icon. Titles are
 * dictionary keys under `checkout.payment.paymentTitles`, resolved at render
 * time so they stay translatable. Add in any payment providers you want.
 */
export const paymentInfoMap: Record<
  string,
  { title: string; icon: React.JSX.Element }
> = {
  pp_stripe_stripe: {
    title: "creditCard",
    icon: <CreditCard />,
  },
  "pp_medusa-payments_default": {
    title: "creditCard",
    icon: <CreditCard />,
  },
  "pp_stripe-ideal_stripe": {
    title: "iDeal",
    icon: <CreditCard />,
  },
  "pp_stripe-bancontact_stripe": {
    title: "bancontact",
    icon: <CreditCard />,
  },
  pp_paypal_paypal: {
    title: "paypal",
    icon: <Paypal />,
  },
  pp_system_default: {
    title: "manualPayment",
    icon: <CreditCard />,
  },
  pp_mock: {
    title: "mockGateway",
    icon: <CreditCard />,
  },
  pp_nowpayments: {
    title: "crypto",
    icon: <CryptoMark />,
  },
  pp_nowpayments_adult: {
    title: "crypto",
    icon: <CryptoMark />,
  },
  pp_nowpayments_pet: {
    title: "crypto",
    icon: <CryptoMark />,
  },
}

export const getPaymentInfo = (providerId?: string) => {
  if (!providerId) {
    return undefined
  }
  if (paymentInfoMap[providerId]) {
    return paymentInfoMap[providerId]
  }
  if (providerId.startsWith("pp_nowpayments")) {
    return paymentInfoMap.pp_nowpayments
  }
  return undefined
}

/** Resolve the display title key for a provider id (fallback to the id). */
export const getPaymentTitleKey = (providerId?: string) =>
  getPaymentInfo(providerId)?.title || providerId || ""

// This only checks if it is native stripe or medusa payments for card payments, it ignores the other stripe-based providers
export const isStripeLike = (providerId?: string) => {
  return (
    providerId?.startsWith("pp_stripe_") || providerId?.startsWith("pp_medusa-")
  )
}

export const isPaypal = (providerId?: string) => {
  return providerId?.startsWith("pp_paypal")
}
export const isManual = (providerId?: string) => {
  return providerId?.startsWith("pp_system_default")
}

/** Mock gateway from `apps/backend/src/modules/payment/providers/mock`. */
export const isMockGateway = (providerId?: string) => {
  return providerId?.startsWith("pp_mock")
}

/** NOWPayments hosted invoice (`pp_nowpayments` / `_adult` / `_pet`). */
export const isNowpayments = (providerId?: string) => {
  return Boolean(providerId?.startsWith("pp_nowpayments"))
}

export const nowpaymentsInvoiceUrl = (
  data?: Record<string, unknown> | null
): string | null => {
  const url = data?.invoice_url
  return typeof url === "string" && url.startsWith("http") ? url : null
}

// Add currencies that don't need to be divided by 100
export const noDivisionCurrencies = [
  "krw",
  "jpy",
  "vnd",
  "clp",
  "pyg",
  "xaf",
  "xof",
  "bif",
  "djf",
  "gnf",
  "kmf",
  "mga",
  "rwf",
  "xpf",
  "htg",
  "vuv",
  "xag",
  "xdr",
  "xau",
]
