import { MedusaError } from "@medusajs/framework/utils"

import { renderEmailVerification } from "./email-verification"
import { renderOrderConfirmation } from "./order-confirmation"
import { renderOrderShipped } from "./order-shipped"
import type {
  EmailVerificationData,
  OrderConfirmationEmailData,
  OrderShippedEmailData,
  RenderedEmail,
} from "./types"

export const EMAIL_TEMPLATES = {
  "order-confirmation": "order-confirmation",
  "order-shipped": "order-shipped",
  "email-verification": "email-verification",
} as const

export type EmailTemplateName = keyof typeof EMAIL_TEMPLATES

function requireOrderTemplateData<T extends { order_id: string }>(
  template: string,
  data: Record<string, unknown> | null | undefined
): T {
  if (!data || typeof data.order_id !== "string" || !data.order_id) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Email template "${template}" is missing order_id in data.`
    )
  }
  return data as unknown as T
}

function requireEmailVerificationData(
  template: string,
  data: Record<string, unknown> | null | undefined
): EmailVerificationData {
  const code = typeof data?.code === "string" ? data.code.trim() : ""
  const expiresMinutes = data?.expires_minutes
  if (!code) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Email template "${template}" is missing code in data.`
    )
  }
  if (typeof expiresMinutes !== "number" || !Number.isFinite(expiresMinutes)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Email template "${template}" is missing expires_minutes in data.`
    )
  }
  return { code, expires_minutes: expiresMinutes }
}

export function renderEmailTemplate(
  template: string,
  data: Record<string, unknown> | null | undefined
): RenderedEmail {
  switch (template) {
    case EMAIL_TEMPLATES["order-confirmation"]:
      return renderOrderConfirmation(
        requireOrderTemplateData<OrderConfirmationEmailData>(template, data)
      )
    case EMAIL_TEMPLATES["order-shipped"]:
      return renderOrderShipped(
        requireOrderTemplateData<OrderShippedEmailData>(template, data)
      )
    case EMAIL_TEMPLATES["email-verification"]:
      return renderEmailVerification(requireEmailVerificationData(template, data))
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Unknown email template "${template}". Expected one of: ${Object.keys(EMAIL_TEMPLATES).join(", ")}.`
      )
  }
}

export type {
  EmailVerificationData,
  OrderConfirmationEmailData,
  OrderShippedEmailData,
  RenderedEmail,
}
export { renderEmailVerification, renderOrderConfirmation, renderOrderShipped }
