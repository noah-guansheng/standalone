/**
 * Build NOWPayments Medusa provider registrations from env.
 *
 * Two merchant accounts are first-class: `adult` -> `pp_nowpayments_adult`,
 * `pet` -> `pp_nowpayments_pet`. Both are always registered so Admin can save
 * keys later without a process restart. Empty keys fail at initiate, not at boot.
 */

export type NowpaymentsProviderRegistration = {
  resolve: string
  id: string
  options: {
    api_key: string
    ipn_secret: string
    sandbox: boolean
    channel: string
    ipn_callback_url?: string
    success_url?: string
    cancel_url?: string
  }
}

const PROVIDER_RESOLVE = "./src/modules/payment/providers/nowpayments"

function trimOrigin(value: string | undefined): string {
  return (value ?? "").replace(/\/+$/, "")
}

export function checkoutUrl(
  storefrontOrigin: string | undefined,
  step: "review" | "payment"
): string | undefined {
  const origin = trimOrigin(storefrontOrigin)
  if (!origin.startsWith("http")) {
    return undefined
  }
  const query =
    step === "review" ? "checkout?step=review&np=return" : "checkout?step=payment"
  return `${origin}/dk/${query}`
}

export function webhookUrl(
  backendOrigin: string | undefined,
  channelId: string
): string | undefined {
  const origin = trimOrigin(backendOrigin)
  if (!origin.startsWith("http")) {
    return undefined
  }
  return `${origin}/hooks/payment/nowpayments_${channelId}`
}

type ChannelSeed = {
  id: string
  apiKey: string
  ipnSecret: string
  storefrontOrigin?: string
}

/**
 * Always register adult + pet so `/hooks/payment/nowpayments_*` resolves after
 * Admin saves keys. Checkout only offers a channel after it is attached to the
 * region (Admin save does that when an API key is present).
 */
export function buildNowpaymentsProviderRegistrations(
  env: Record<string, string | undefined>
): NowpaymentsProviderRegistration[] {
  const sandbox = env.NOWPAYMENTS_SANDBOX === "true"
  const backendOrigin = env.BACKEND_PUBLIC_URL
  const adultKey = env.NOWPAYMENTS_ADULT_API_KEY || env.NOWPAYMENTS_API_KEY || ""
  const adultSecret =
    env.NOWPAYMENTS_ADULT_IPN_SECRET || env.NOWPAYMENTS_IPN_SECRET || ""
  const petKey = env.NOWPAYMENTS_PET_API_KEY || ""
  const petSecret = env.NOWPAYMENTS_PET_IPN_SECRET || ""

  const channels: ChannelSeed[] = [
    {
      id: "adult",
      apiKey: adultKey,
      ipnSecret: adultSecret,
      storefrontOrigin: env.STOREFRONT_URL,
    },
    {
      id: "pet",
      apiKey: petKey,
      ipnSecret: petSecret,
      storefrontOrigin: env.PET_STOREFRONT_URL,
    },
  ]

  return channels.map((channel) => ({
    resolve: PROVIDER_RESOLVE,
    id: channel.id,
    options: {
      api_key: channel.apiKey,
      ipn_secret: channel.ipnSecret,
      sandbox,
      channel: channel.id,
      ipn_callback_url: webhookUrl(backendOrigin, channel.id),
      success_url: checkoutUrl(channel.storefrontOrigin, "review"),
      cancel_url: checkoutUrl(channel.storefrontOrigin, "payment"),
    },
  }))
}
