import { STORE_SETTING_DEFINITIONS } from "../catalog"

describe("store-settings catalog", () => {
  it("maps each setting to a unique env alias", () => {
    const envs = STORE_SETTING_DEFINITIONS.map((item) => item.env)
    expect(new Set(envs).size).toBe(envs.length)
    const keys = STORE_SETTING_DEFINITIONS.map((item) => item.key)
    expect(new Set(keys).size).toBe(keys.length)
  })
})
