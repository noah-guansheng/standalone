import {
  hasRuntimeSecret,
  hydrateStoreSettingsRuntime,
  runtimeEnvAlias,
  runtimeSetting,
} from "../runtime"

describe("store-settings runtime overlay", () => {
  const originalAdult = process.env.NOWPAYMENTS_ADULT_API_KEY
  const originalGeneric = process.env.NOWPAYMENTS_API_KEY
  const originalStorefront = process.env.STOREFRONT_URL

  afterEach(() => {
    hydrateStoreSettingsRuntime({})
    if (originalAdult === undefined) {
      delete process.env.NOWPAYMENTS_ADULT_API_KEY
    } else {
      process.env.NOWPAYMENTS_ADULT_API_KEY = originalAdult
    }
    if (originalGeneric === undefined) {
      delete process.env.NOWPAYMENTS_API_KEY
    } else {
      process.env.NOWPAYMENTS_API_KEY = originalGeneric
    }
    if (originalStorefront === undefined) {
      delete process.env.STOREFRONT_URL
    } else {
      process.env.STOREFRONT_URL = originalStorefront
    }
  })

  it("prefers Admin overlay over env", () => {
    process.env.STOREFRONT_URL = "https://from-env.example"
    hydrateStoreSettingsRuntime({
      storefront_url: "https://from-admin.example",
    })
    expect(runtimeSetting("storefront_url")).toBe("https://from-admin.example")
    expect(runtimeEnvAlias("STOREFRONT_URL")).toBe("https://from-admin.example")
  })

  it("falls back to generic NOWPayments env for the adult key", () => {
    delete process.env.NOWPAYMENTS_ADULT_API_KEY
    process.env.NOWPAYMENTS_API_KEY = "generic-key"
    hydrateStoreSettingsRuntime({})
    expect(runtimeSetting("nowpayments_adult_api_key")).toBe("generic-key")
    expect(hasRuntimeSecret("nowpayments_adult_api_key")).toBe(true)
  })

  it("treats empty overlay as unset so env still applies", () => {
    process.env.STOREFRONT_URL = "https://from-env.example"
    hydrateStoreSettingsRuntime({ storefront_url: "" })
    expect(runtimeSetting("storefront_url")).toBe("https://from-env.example")
  })
})
