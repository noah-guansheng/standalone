import { MedusaError } from "@medusajs/framework/utils"

import {
  DEFAULT_OTP_DIGITS,
  generateOtpCode,
  hashOtpCode,
} from "../otp-code"

describe("generateOtpCode", () => {
  it("returns a zero-padded 6-digit string", () => {
    for (let i = 0; i < 40; i++) {
      const code = generateOtpCode()
      expect(code).toMatch(/^\d{6}$/)
      expect(code).toHaveLength(DEFAULT_OTP_DIGITS)
    }
  })

  it("honors a custom digit length", () => {
    const code = generateOtpCode(4)
    expect(code).toMatch(/^\d{4}$/)
  })

  it("rejects a digit length outside 4-8", () => {
    expect(() => generateOtpCode(3)).toThrow(MedusaError)
    expect(() => generateOtpCode(9)).toThrow(MedusaError)
  })
})

describe("hashOtpCode", () => {
  it("is a stable sha256 hex digest and does not echo the code", () => {
    const code = "042917"
    const digest = hashOtpCode(code)
    expect(digest).toHaveLength(64)
    expect(digest).toMatch(/^[a-f0-9]+$/)
    expect(digest).not.toContain(code)
    expect(hashOtpCode(code)).toEqual(digest)
    expect(hashOtpCode("042918")).not.toEqual(digest)
  })
})
