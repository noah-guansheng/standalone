import { createHash } from "node:crypto"

import { runtimeEnvAlias } from "../store-settings/runtime"

type MetaCapiOrder = {
  id: string
  email?: string | null
  total?: number | null
  currency_code?: string | null
}

function sha256(value: string): string {
  return createHash("sha256").update(value.trim().toLowerCase()).digest("hex")
}

/**
 * Server-side Meta Purchase (CAPI). Skips when pixel/token env is empty.
 * Hashes email before send. Logs only the order id.
 */
export async function sendMetaCapiPurchase(
  order: MetaCapiOrder,
  logger: { info: (message: string) => void; error: (message: string) => void }
): Promise<void> {
  const pixelId = runtimeEnvAlias("META_PIXEL_ID")
  const token = runtimeEnvAlias("META_CAPI_ACCESS_TOKEN")
  if (!pixelId || !token) {
    return
  }

  const email = typeof order.email === "string" ? order.email.trim() : ""
  const userData: Record<string, string> = {}
  if (email) {
    userData.em = sha256(email)
  }

  const payload = {
    data: [
      {
        event_name: "Purchase",
        event_time: Math.floor(Date.now() / 1000),
        event_id: order.id,
        action_source: "website",
        user_data: userData,
        custom_data: {
          currency: (order.currency_code || "eur").toUpperCase(),
          value: typeof order.total === "number" ? order.total : 0,
        },
      },
    ],
    ...(runtimeEnvAlias("META_CAPI_TEST_EVENT_CODE")
      ? { test_event_code: runtimeEnvAlias("META_CAPI_TEST_EVENT_CODE") }
      : {}),
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v21.0/${pixelId}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(8000),
      }
    )
    if (!response.ok) {
      logger.error(
        `[ads:meta-capi] purchase failed for order ${order.id} status=${response.status}`
      )
      return
    }
    logger.info(`[ads:meta-capi] purchase queued for order ${order.id}`)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(
      `[ads:meta-capi] purchase failed for order ${order.id}: ${message}`
    )
  }
}
