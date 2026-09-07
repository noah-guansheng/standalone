import { runtimeSetting } from "../../../../lib/store-settings/runtime"
import type { NowpaymentsAdapterOptions } from "./adapter"
import { checkoutUrl, webhookUrl } from "./channels"

/**
 * Overlay Admin-saved NOWPayments values on top of constructor options.
 * Empty overlay fields are omitted so boot/env credentials still apply.
 */
export function liveNowpaymentsOptions(
  boot: Record<string, unknown>
): NowpaymentsAdapterOptions {
  const channel = typeof boot.channel === "string" ? boot.channel : "adult"
  const isPet = channel === "pet"
  const storefront = isPet
    ? runtimeSetting("pet_storefront_url")
    : runtimeSetting("storefront_url")
  const next: NowpaymentsAdapterOptions = { channel }

  const apiKey = isPet
    ? runtimeSetting("nowpayments_pet_api_key")
    : runtimeSetting("nowpayments_adult_api_key")
  const ipnSecret = isPet
    ? runtimeSetting("nowpayments_pet_ipn_secret")
    : runtimeSetting("nowpayments_adult_ipn_secret")
  const sandboxRaw = runtimeSetting("nowpayments_sandbox")
  const backend = runtimeSetting("backend_public_url")

  if (apiKey) {
    next.api_key = apiKey
  }
  if (ipnSecret) {
    next.ipn_secret = ipnSecret
  }
  if (sandboxRaw === "true" || sandboxRaw === "false") {
    next.sandbox = sandboxRaw === "true"
  }
  const ipn = webhookUrl(backend, isPet ? "pet" : "adult")
  if (ipn) {
    next.ipn_callback_url = ipn
  }
  const success = checkoutUrl(storefront, "review")
  if (success) {
    next.success_url = success
  }
  const cancel = checkoutUrl(storefront, "payment")
  if (cancel) {
    next.cancel_url = cancel
  }
  return next
}
