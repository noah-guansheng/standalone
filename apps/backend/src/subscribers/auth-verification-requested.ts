import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import {
  AuthWorkflowEvents,
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"

import {
  DEFAULT_OTP_TTL_SECONDS,
  hashOtpCode,
} from "../modules/auth/verification/otp/otp-code"
import { EMAIL_TEMPLATES } from "../modules/notification/templates"

type VerificationRequestedPayload = {
  entity_id?: string
  entity_type?: string
  code_provider?: string
  auth_identity_id?: string
  code?: string
  expires_at?: string | Date
}

export default async function authVerificationRequestedHandler({
  event: { data },
  container,
}: SubscriberArgs<VerificationRequestedPayload>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    error: (message: string) => void
  }

  try {
    if (data?.entity_type !== "email") {
      return
    }

    const email = data.entity_id?.trim()
    const code = data.code?.trim()
    const authIdentityId = data.auth_identity_id
    if (!email || !code || !authIdentityId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "auth.verification_requested payload is missing email, code, or auth_identity_id."
      )
    }

    const expiresAt = data.expires_at
      ? new Date(data.expires_at).getTime()
      : NaN
    const expiresMinutes = Number.isFinite(expiresAt)
      ? Math.max(1, Math.round((expiresAt - Date.now()) / 60000))
      : Math.round(DEFAULT_OTP_TTL_SECONDS / 60)

    const notification: INotificationModuleService = container.resolve(
      Modules.NOTIFICATION
    )
    await notification.createNotifications({
      to: email,
      channel: "email",
      template: EMAIL_TEMPLATES["email-verification"],
      trigger_type: AuthWorkflowEvents.VERIFICATION_REQUESTED,
      resource_id: authIdentityId,
      resource_type: "auth_identity",
      idempotency_key: `email-verification:${authIdentityId}:${hashOtpCode(code)}`,
      data: {
        code,
        expires_minutes: expiresMinutes,
      },
    })

    logger.info(
      `[email] email-verification queued for auth identity ${authIdentityId}`
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[email] email-verification failed: ${message}`)
  }
}

export const config: SubscriberConfig = {
  event: AuthWorkflowEvents.VERIFICATION_REQUESTED,
}
