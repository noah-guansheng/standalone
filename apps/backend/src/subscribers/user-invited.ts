import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"

import { runtimeEnvAlias } from "../lib/store-settings/runtime"
import { EMAIL_TEMPLATES } from "../modules/notification/templates"

const DEFAULT_BACKEND_URL = "http://localhost:9000"
const DEFAULT_ADMIN_PATH = "/app"

type InviteRecord = {
  id: string
  email?: string | null
  token?: string | null
}

type InviteSubscriberContainer = {
  resolve: (key: string) => unknown
}

function resolveInviteUrl(
  container: InviteSubscriberContainer,
  token: string
): string {
  const config = container.resolve(
    ContainerRegistrationKeys.CONFIG_MODULE
  ) as { admin?: { path?: string } } | undefined
  const adminPath =
    typeof config?.admin?.path === "string" && config.admin.path
      ? config.admin.path
      : DEFAULT_ADMIN_PATH
  const origin =
    runtimeEnvAlias("BACKEND_PUBLIC_URL") || DEFAULT_BACKEND_URL
  const base = origin.endsWith("/") ? origin.slice(0, -1) : origin
  const path = adminPath.startsWith("/") ? adminPath : `/${adminPath}`
  return `${base}${path}/invite?token=${encodeURIComponent(token)}`
}

export default async function userInvitedHandler({
  event: { data, name },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    error: (message: string) => void
  }

  try {
    const inviteId = data?.id
    if (!inviteId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "invite event payload is missing id."
      )
    }

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: invites } = await query.graph({
      entity: "invite",
      fields: ["id", "email", "token"],
      filters: { id: inviteId },
    })

    const invite = (invites as InviteRecord[] | undefined)?.[0]
    if (!invite) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Invite ${inviteId} was not found; invite email skipped.`
      )
    }

    const email = invite.email?.trim()
    const token = invite.token?.trim()
    if (!email || !token) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Invite ${inviteId} is missing email or token; invite email skipped.`
      )
    }

    const notification: INotificationModuleService = container.resolve(
      Modules.NOTIFICATION
    )
    // No idempotency_key on purpose: a resent invite must go out again,
    // and the notification module would swallow the resend on a repeated key.
    await notification.createNotifications({
      to: email,
      channel: "email",
      template: EMAIL_TEMPLATES["invite"],
      trigger_type: name,
      resource_id: invite.id,
      resource_type: "invite",
      data: { invite_url: resolveInviteUrl(container, token) },
    })

    logger.info(`[email] user-invite queued for invite ${invite.id}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[email] user-invite failed: ${message}`)
  }
}

export const config: SubscriberConfig = {
  event: ["invite.created", "invite.resent"],
}
