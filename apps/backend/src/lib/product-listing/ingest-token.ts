import { createHash, timingSafeEqual } from "node:crypto"

import { MedusaError } from "@medusajs/framework/utils"

export const DROPSHIP_INGEST_TOKEN_ENV = "DROPSHIP_INGEST_TOKEN"
export const DROPSHIP_INGEST_HEADER = "x-dropship-token"

const MIN_TOKEN_LENGTH = 32

export function readIngestToken(
  authorization: string | string[] | undefined,
  dropshipHeader: string | string[] | undefined
): string | undefined {
  const bearer = firstHeader(authorization)
  if (bearer) {
    const match = /^Bearer\s+(\S+)/i.exec(bearer.trim())
    if (match?.[1]) {
      return match[1]
    }
  }
  const headerToken = firstHeader(dropshipHeader)
  return headerToken?.trim() || undefined
}

export function assertDropshipIngestToken(input: {
  provided?: string
  expected?: string
}): void {
  const expected = input.expected?.trim()
  if (!expected || expected.length < MIN_TOKEN_LENGTH) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Dropship ingest is not configured."
    )
  }
  const provided = input.provided?.trim()
  if (!provided || !tokensEqual(provided, expected)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "Invalid dropship ingest token."
    )
  }
}

function tokensEqual(left: string, right: string): boolean {
  const leftDigest = createHash("sha256").update(left).digest()
  const rightDigest = createHash("sha256").update(right).digest()
  return timingSafeEqual(leftDigest, rightDigest)
}

function firstHeader(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) {
    return value[0]
  }
  return value
}
