import { MedusaError } from "@medusajs/framework/utils"

import {
  fallbackReplyForChannel,
  supportPromptForChannel,
  type SupportChannel,
} from "./prompts"

export type ChatRole = "user" | "assistant"

export type ChatMessage = {
  role: ChatRole
  content: string
}

export type CompleteChatInput = {
  messages: unknown
  channel: SupportChannel
  apiKey?: string
  baseUrl?: string
  model?: string
  fetchImpl?: typeof fetch
}

export type CompleteChatResult = {
  reply: string
  source: "model" | "fallback"
}

const MAX_MESSAGES = 20
const MAX_CONTENT_LENGTH = 2000
const DEFAULT_MODEL = "gpt-4o-mini"
const DEFAULT_BASE_URL = "https://api.openai.com/v1"

export function parseChatMessages(input: unknown): ChatMessage[] {
  if (!Array.isArray(input) || input.length === 0) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Chat messages must be a non-empty array."
    )
  }
  if (input.length > MAX_MESSAGES) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Chat is limited to ${MAX_MESSAGES} messages.`
    )
  }

  const messages: ChatMessage[] = input.map((item, index) => {
    if (!item || typeof item !== "object") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Chat message ${index} is invalid.`
      )
    }
    const record = item as { role?: unknown; content?: unknown }
    if (record.role !== "user" && record.role !== "assistant") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Chat message ${index} must use role user or assistant.`
      )
    }
    if (typeof record.content !== "string" || !record.content.trim()) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Chat message ${index} is missing content.`
      )
    }
    if (record.content.length > MAX_CONTENT_LENGTH) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Chat message ${index} is too long.`
      )
    }
    return { role: record.role, content: record.content.trim() }
  })

  if (messages[messages.length - 1].role !== "user") {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "The last chat message must come from the shopper."
    )
  }

  return messages
}

export async function completeSupportChat(
  input: CompleteChatInput
): Promise<CompleteChatResult> {
  const messages = parseChatMessages(input.messages)
  const apiKey = input.apiKey?.trim()
  if (!apiKey) {
    return {
      reply: fallbackReplyForChannel(input.channel),
      source: "fallback",
    }
  }

  const baseUrl = (input.baseUrl?.trim() || DEFAULT_BASE_URL).replace(/\/$/, "")
  const model = input.model?.trim() || DEFAULT_MODEL
  const fetchImpl = input.fetchImpl ?? fetch

  try {
    const response = await fetchImpl(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        max_tokens: 400,
        messages: [
          { role: "system", content: supportPromptForChannel(input.channel) },
          ...messages,
        ],
      }),
    })

    if (!response.ok) {
      return {
        reply: fallbackReplyForChannel(input.channel),
        source: "fallback",
      }
    }

    const payload = (await response.json()) as {
      choices?: { message?: { content?: string } }[]
    }
    const reply = payload.choices?.[0]?.message?.content?.trim()
    if (!reply) {
      return {
        reply: fallbackReplyForChannel(input.channel),
        source: "fallback",
      }
    }

    return { reply, source: "model" }
  } catch {
    return {
      reply: fallbackReplyForChannel(input.channel),
      source: "fallback",
    }
  }
}
