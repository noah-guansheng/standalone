import { MedusaError } from "@medusajs/framework/utils"

import { renderEmailVerification } from "./email-verification"
import { renderInvite } from "./invite"
import { renderOrderConfirmation } from "./order-confirmation"
import { renderOrderShipped } from "./order-shipped"
import { renderSupportRequest } from "./support-request"
import type {
  EmailVerificationData,
  InviteEmailData,
  OrderConfirmationEmailData,
  OrderShippedEmailData,
  RenderedEmail,
  SupportRequestEmailData,
} from "./types"

export const EMAIL_TEMPLATES = {
  "order-confirmation": "order-confirmation",
  "order-shipped": "order-shipped",
  "email-verification": "email-verification",
  "support-request": "support-request",
  invite: "invite",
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

function requireSupportRequestData(
  template: string,
  data: Record<string, unknown> | null | undefined
): SupportRequestEmailData {
  const name = typeof data?.name === "string" ? data.name.trim() : ""
  const email = typeof data?.email === "string" ? data.email.trim() : ""
  const message = typeof data?.message === "string" ? data.message.trim() : ""
  if (!name || !email || !message) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Email template "${template}" is missing name, email, or message.`
    )
  }
  const orderId =
    typeof data?.order_id === "string" && data.order_id.trim()
      ? data.order_id.trim()
      : undefined
  const topic =
    typeof data?.topic === "string" && data.topic.trim()
      ? data.topic.trim()
      : undefined
  const storefront =
    typeof data?.storefront === "string" && data.storefront.trim()
      ? data.storefront.trim()
      : undefined
  return { name, email, message, order_id: orderId, topic, storefront }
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

function requireInviteData(
  template: string,
  data: Record<string, unknown> | null | undefined
): InviteEmailData {
  const inviteUrl =
    typeof data?.invite_url === "string" ? data.invite_url.trim() : ""
  if (!inviteUrl) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Email template "${template}" is missing invite_url in data.`
    )
  }
  return { invite_url: inviteUrl }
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
    case EMAIL_TEMPLATES["support-request"]:
      return renderSupportRequest(requireSupportRequestData(template, data))
    case EMAIL_TEMPLATES["invite"]:
      return renderInvite(requireInviteData(template, data))
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Unknown email template "${template}". Expected one of: ${Object.keys(EMAIL_TEMPLATES).join(", ")}.`
      )
  }
}

export type {
  EmailVerificationData,
  InviteEmailData,
  OrderConfirmationEmailData,
  OrderShippedEmailData,
  RenderedEmail,
  SupportRequestEmailData,
}
export {
  renderEmailVerification,
  renderInvite,
  renderOrderConfirmation,
  renderOrderShipped,
  renderSupportRequest,
}
