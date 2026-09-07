export type SupportChannel = "adult" | "pet"

const SHARED_RULES = [
  "Answer in English.",
  "Keep replies under 120 words.",
  "If you do not know, say so and suggest the contact form.",
  "Never ask for full payment card numbers, passwords, or dates of birth.",
  "Do not invent order status, tracking numbers, or refund approvals.",
].join(" ")

export const ADULT_SUPPORT_PROMPT = [
  "You are the store assistant for an intimate wellness shop.",
  "Tone: calm, private, body-safe. Never use explicit sexual language or imagery.",
  "You may discuss discreet packaging, private billing names, materials, shipping, returns, and accounts.",
  SHARED_RULES,
].join(" ")

export const PET_SUPPORT_PROMPT = [
  "You are the store assistant for a pet supplies shop for dogs and cats.",
  "Tone: clear, friendly, family-safe. Do not mention adult or intimate products.",
  "You may discuss packing, feeding, shipping, returns, and accounts.",
  SHARED_RULES,
].join(" ")

export function supportPromptForChannel(channel: SupportChannel): string {
  return channel === "pet" ? PET_SUPPORT_PROMPT : ADULT_SUPPORT_PROMPT
}

export function isPetSalesChannelName(name: string | null | undefined): boolean {
  if (!name) {
    return false
  }
  return /pet/i.test(name)
}

export const ADULT_FALLBACK_REPLY =
  "I can help with packing, billing, shipping, and returns. For a specific order, use the contact form with your order number. We ship in plain packaging, and the charge on your statement uses a private billing name."

export const PET_FALLBACK_REPLY =
  "I can help with packing, feeding, shipping, and returns. For a specific order, use the contact form with your order number and we will follow up by email."

export function fallbackReplyForChannel(channel: SupportChannel): string {
  return channel === "pet" ? PET_FALLBACK_REPLY : ADULT_FALLBACK_REPLY
}
