import { MedusaError } from "@medusajs/framework/utils"

export type SupportMessageInput = {
  name: string
  email: string
  message: string
  order_id?: string
  topic?: string
}

const MAX_MESSAGE_LENGTH = 4000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function parseSupportMessage(body: unknown): SupportMessageInput {
  if (!body || typeof body !== "object") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Support message body is required."
    )
  }

  const record = body as Record<string, unknown>
  const name = readRequiredString(record, "name", 120)
  const email = readRequiredString(record, "email", 254).toLowerCase()
  if (!EMAIL_PATTERN.test(email)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "A valid email address is required."
    )
  }
  const message = readRequiredString(record, "message", MAX_MESSAGE_LENGTH)
  const orderId = readOptionalString(record, "order_id", 64)
  const topic = readOptionalString(record, "topic", 80)

  return {
    name,
    email,
    message,
    ...(orderId ? { order_id: orderId } : {}),
    ...(topic ? { topic } : {}),
  }
}

export function resolveSupportInbox(env: NodeJS.ProcessEnv = process.env): string | null {
  const inbox = env.SUPPORT_INBOX_EMAIL?.trim()
  if (inbox) {
    return inbox
  }
  const from = env.RESEND_FROM?.trim() ?? ""
  const bracket = from.match(/<([^>]+)>/)
  if (bracket?.[1]) {
    return bracket[1].trim()
  }
  if (from.includes("@")) {
    return from
  }
  return null
}

function readRequiredString(
  record: Record<string, unknown>,
  key: string,
  maxLength: number
): string {
  const value = record[key]
  if (typeof value !== "string" || !value.trim()) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is required.`
    )
  }
  if (value.trim().length > maxLength) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is too long.`
    )
  }
  return value.trim()
}

function readOptionalString(
  record: Record<string, unknown>,
  key: string,
  maxLength: number
): string | undefined {
  const value = record[key]
  if (value == null || value === "") {
    return undefined
  }
  if (typeof value !== "string") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} must be a string.`
    )
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${key} is too long.`
    )
  }
  return trimmed || undefined
}
