/**
 * Process-wide overlay for Admin-saved settings. Env is the fallback.
 * Hydrated from the store-settings module on boot and after Admin saves.
 */

import {
  STORE_SETTING_BY_KEY,
  STORE_SETTING_DEFINITIONS,
} from "../../modules/store-settings/catalog"

const overlay = new Map<string, string>()

export function hydrateStoreSettingsRuntime(
  values: Record<string, string>
): void {
  overlay.clear()
  for (const [key, value] of Object.entries(values)) {
    if (value) {
      overlay.set(key, value)
    }
  }
}

export function runtimeSetting(key: string): string {
  const definition = STORE_SETTING_BY_KEY[key]
  const fromAdmin = overlay.get(key)?.trim() ?? ""
  if (fromAdmin) {
    return fromAdmin
  }
  if (!definition) {
    return ""
  }
  if (key === "nowpayments_adult_api_key") {
    return (
      process.env.NOWPAYMENTS_ADULT_API_KEY?.trim() ||
      process.env.NOWPAYMENTS_API_KEY?.trim() ||
      ""
    )
  }
  if (key === "nowpayments_adult_ipn_secret") {
    return (
      process.env.NOWPAYMENTS_ADULT_IPN_SECRET?.trim() ||
      process.env.NOWPAYMENTS_IPN_SECRET?.trim() ||
      ""
    )
  }
  return process.env[definition.env]?.trim() || ""
}

export function runtimeEnvAlias(envName: string): string {
  const definition = STORE_SETTING_DEFINITIONS.find((item) => item.env === envName)
  if (!definition) {
    return process.env[envName]?.trim() || ""
  }
  return runtimeSetting(definition.key)
}

export function hasRuntimeSecret(key: string): boolean {
  return Boolean(runtimeSetting(key))
}
