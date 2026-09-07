import { cookies } from "next/headers"

import { AGE_GATE_COOKIE } from "@lib/brand"

/**
 * Server-side age gate check. Cookie is set client-side after DOB confirm;
 * presence of a non-empty value means the visitor passed the gate.
 */
export async function isAgeVerified(): Promise<boolean> {
  const jar = await cookies()
  const value = jar.get(AGE_GATE_COOKIE)?.value
  return Boolean(value && value.trim().length > 0)
}
