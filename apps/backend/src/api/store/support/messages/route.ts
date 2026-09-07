import { randomUUID } from "node:crypto"

import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { runtimeEnvAlias } from "../../../../lib/store-settings/runtime"
import {
  parseSupportMessage,
  resolveSupportInbox,
} from "../../../../lib/support-messages/parse-support-message"
import { isPetSalesChannelName } from "../../../../lib/support-chat/prompts"
import { sendSupportRequestWorkflow } from "../../../../workflows/send-support-request"

type SupportMessageRequest = MedusaRequest & {
  publishable_key_context?: { sales_channel_ids?: string[] }
}

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
    filters?: Record<string, unknown>
  }) => Promise<{ data: Record<string, unknown>[] }>
}

type Logger = {
  info: (message: string) => void
  warn: (message: string) => void
  error: (message: string) => void
}

export async function POST(req: SupportMessageRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger
  const parsed = parseSupportMessage(req.body)
  const inbox = resolveSupportInbox({
    SUPPORT_INBOX_EMAIL: runtimeEnvAlias("SUPPORT_INBOX_EMAIL"),
    RESEND_FROM: runtimeEnvAlias("RESEND_FROM"),
  } as NodeJS.ProcessEnv)
  const storefront = await resolveStorefrontLabel(req)

  if (!inbox) {
    logger.warn("[support-message] skipped send; SUPPORT_INBOX_EMAIL is not set")
    res.status(202).json({ ok: true })
    return
  }

  const resourceId = randomUUID()
  try {
    await sendSupportRequestWorkflow(req.scope).run({
      input: {
        inbox,
        resourceId,
        name: parsed.name,
        email: parsed.email,
        message: parsed.message,
        order_id: parsed.order_id,
        topic: parsed.topic,
        storefront,
      },
    })
    logger.info(`[support-message] queued id=${resourceId} storefront=${storefront}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[support-message] send failed: ${message}`)
  }

  res.status(202).json({ ok: true })
}

async function resolveStorefrontLabel(req: SupportMessageRequest): Promise<string> {
  const channelIds = req.publishable_key_context?.sales_channel_ids
  if (!channelIds?.length) {
    return "unknown"
  }
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY) as Query
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
    filters: { id: channelIds },
  })
  const pet = data.some((channel) =>
    isPetSalesChannelName(typeof channel.name === "string" ? channel.name : "")
  )
  return pet ? "rowan" : "velora"
}
