import { CreditCard, Paypal } from "@medusajs/icons"
import React from "react"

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
  // Add more payment providers here
}

/** Resolve the display title key for a provider id (fallback to the id). */
export const getPaymentTitleKey = (providerId?: string) =>
  (providerId && paymentInfoMap[providerId]?.title) || providerId || ""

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
