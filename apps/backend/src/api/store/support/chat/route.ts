import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"

import { runtimeEnvAlias } from "../../../../lib/store-settings/runtime"
import { completeSupportChat } from "../../../../lib/support-chat/complete-chat"
import { isPetSalesChannelName } from "../../../../lib/support-chat/prompts"
import type { SupportChannel } from "../../../../lib/support-chat/prompts"

type SupportChatRequest = MedusaRequest & {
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
  error: (message: string) => void
}

export async function POST(req: SupportChatRequest, res: MedusaResponse) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as Logger
  const body = (req.body ?? {}) as { messages?: unknown }
  const channel = await resolveSupportChannel(req)

  try {
    const result = await completeSupportChat({
      messages: body.messages,
      channel,
      apiKey: runtimeEnvAlias("OPENAI_API_KEY") || process.env.OPENAI_API_KEY,
      baseUrl: runtimeEnvAlias("OPENAI_BASE_URL") || process.env.OPENAI_BASE_URL,
      model: runtimeEnvAlias("OPENAI_MODEL") || process.env.OPENAI_MODEL,
    })
    logger.info(
      `[support-chat] reply source=${result.source} channel=${channel}`
    )
    res.status(200).json({ reply: result.reply })
  } catch (error) {
    if (error instanceof MedusaError) {
      throw error
    }
    logger.error(
      `[support-chat] failed: ${error instanceof Error ? error.message : String(error)}`
    )
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "Support chat is temporarily unavailable."
    )
  }
}

async function resolveSupportChannel(
  req: SupportChatRequest
): Promise<SupportChannel> {
  const channelIds = req.publishable_key_context?.sales_channel_ids
  if (!channelIds?.length) {
    return "adult"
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
  return pet ? "pet" : "adult"
}
