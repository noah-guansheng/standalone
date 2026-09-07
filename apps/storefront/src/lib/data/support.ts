"use server"

import { sdk } from "@lib/config"
import { getAuthHeaders } from "./cookies"

export type SupportChatRole = "user" | "assistant"

export type SupportChatMessage = {
  role: SupportChatRole
  content: string
}

export async function sendSupportChat(
  messages: SupportChatMessage[]
): Promise<{ reply: string } | { error: string }> {
  try {
    const result = await sdk.client.fetch<{ reply: string }>(
      `/store/support/chat`,
      {
        method: "POST",
        body: { messages },
        headers: await getAuthHeaders(),
      }
    )
    if (!result?.reply) {
      return { error: "empty" }
    }
    return { reply: result.reply }
  } catch {
    return { error: "failed" }
  }
}

export type SupportMessageState =
  | { status: "idle" }
  | { status: "success" }
  | { status: "error" }

export async function submitSupportMessage(
  _prev: SupportMessageState,
  formData: FormData
): Promise<SupportMessageState> {
  const name = String(formData.get("name") ?? "").trim()
  const email = String(formData.get("email") ?? "").trim()
  const message = String(formData.get("message") ?? "").trim()
  const orderId = String(formData.get("order_id") ?? "").trim()

  if (!name || !email || !message) {
    return { status: "error" }
  }

  try {
    await sdk.client.fetch(`/store/support/messages`, {
      method: "POST",
      body: {
        name,
        email,
        message,
        ...(orderId ? { order_id: orderId } : {}),
      },
      headers: await getAuthHeaders(),
    })
    return { status: "success" }
  } catch {
    return { status: "error" }
  }
}
