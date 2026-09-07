/**
 * NOWPayments IPN signature: HMAC-SHA512 over a recursively key-sorted JSON body.
 * Official algorithm: https://nowpayments.io (header `x-nowpayments-sig`).
 */

import { createHmac, timingSafeEqual } from "node:crypto"

/**
 * Recursively sort object keys the way NOWPayments documents for IPN HMAC.
 * Arrays are treated as objects with numeric keys, matching their Node sample.
 */
export function sortIpnObject(value: unknown): unknown {
  if (!value || typeof value !== "object") {
    return value
  }
  const record = value as Record<string, unknown>
  return Object.keys(record)
    .sort()
    .reduce<Record<string, unknown>>((sorted, key) => {
      const child = record[key]
      sorted[key] =
        child && typeof child === "object" ? sortIpnObject(child) : child
      return sorted
    }, {})
}

export function ipnSignatureHeader(
  headers: Record<string, unknown>
): string | undefined {
  const raw =
    headers["x-nowpayments-sig"] ??
    headers["X-Nowpayments-Sig"] ??
    headers["X-NOWPAYMENTS-SIG"]
  if (Array.isArray(raw)) {
    return typeof raw[0] === "string" ? raw[0] : undefined
  }
  return typeof raw === "string" ? raw : undefined
}

/**
 * Verify an IPN body against `x-nowpayments-sig`. Returns false on any
 * mismatch, missing secret, missing header, or unparseable JSON.
 */
export function verifyNowpaymentsIpn(
  ipnSecret: string,
  headers: Record<string, unknown>,
  rawBody: string
): boolean {
  if (!ipnSecret || !rawBody) {
    return false
  }
  const signature = ipnSignatureHeader(headers)
  if (!signature) {
    return false
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(rawBody)
  } catch {
    return false
  }
  if (!parsed || typeof parsed !== "object") {
    return false
  }

  const expected = createHmac("sha512", ipnSecret)
    .update(JSON.stringify(sortIpnObject(parsed)))
    .digest("hex")

  try {
    const expectedBuf = Buffer.from(expected, "utf8")
    const givenBuf = Buffer.from(signature, "utf8")
    if (expectedBuf.length !== givenBuf.length) {
      return false
    }
    return timingSafeEqual(expectedBuf, givenBuf)
  } catch {
    return false
  }
}
