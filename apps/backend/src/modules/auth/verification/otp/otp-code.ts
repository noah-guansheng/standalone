import { createHash, randomInt } from "node:crypto"

import { MedusaError } from "@medusajs/framework/utils"

export const OTP_CODE_PROVIDER = "otp"
export const DEFAULT_OTP_DIGITS = 6
export const DEFAULT_OTP_TTL_SECONDS = 600

export function generateOtpCode(digits = DEFAULT_OTP_DIGITS): string {
  if (!Number.isInteger(digits) || digits < 4 || digits > 8) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "OTP digits must be an integer between 4 and 8."
    )
  }
  const max = 10 ** digits
  return String(randomInt(0, max)).padStart(digits, "0")
}

export function hashOtpCode(code: string): string {
  return createHash("sha256").update(code).digest("hex")
}
