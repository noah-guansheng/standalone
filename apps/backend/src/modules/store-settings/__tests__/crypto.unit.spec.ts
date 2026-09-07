import {
  decryptSettingValue,
  encryptSettingValue,
  isEncryptedSettingValue,
} from "../crypto"

describe("store-settings crypto", () => {
  const originalNodeEnv = process.env.NODE_ENV

  afterEach(() => {
    process.env.NODE_ENV = originalNodeEnv
  })

  it("round-trips a secret and prefixes the stored value", () => {
    process.env.NODE_ENV = "test"
    const stored = encryptSettingValue("re_live_secret")
    expect(isEncryptedSettingValue(stored)).toBe(true)
    expect(stored.startsWith("enc:v1:")).toBe(true)
    expect(decryptSettingValue(stored)).toBe("re_live_secret")
  })

  it("returns plaintext that was stored before encryption", () => {
    expect(decryptSettingValue("plain-legacy")).toBe("plain-legacy")
  })
})
