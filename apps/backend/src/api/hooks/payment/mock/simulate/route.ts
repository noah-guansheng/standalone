/**
 * Mock-only dev helper: simulates the customer confirming the payment on the
 * gateway's hosted page by dispatching a mock webhook event through the same
 * path a real gateway would use (`payment.webhook_received` ->
 * `getWebhookActionAndData` -> `processPaymentWorkflow`).
 *
 * Real channels do NOT get a route like this; their webhooks are delivered
 * by the gateway itself to `/hooks/payment/:provider`.
 *
 * Body: `{ session_id: string, event?: "payment.authorized" | "payment.captured" }`
 */

import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  PaymentWebhookEvents,
} from "@medusajs/framework/utils"

// The webhook event carries the provider id WITHOUT the `pp_` prefix; the
// Payment module re-adds it when resolving the provider.
const MOCK_PROVIDER_URL_ID = "mock"
const MOCK_PROVIDER_ID = "pp_mock"
const DEFAULT_EVENT = "payment.captured"
const ALLOWED_EVENTS = ["payment.authorized", "payment.captured"]

export const POST = async (
  req: MedusaRequest<{ session_id?: string; event?: string }>,
  res: MedusaResponse
) => {
  const sessionId = req.body?.session_id
  const event = req.body?.event ?? DEFAULT_EVENT

  if (typeof sessionId !== "string" || !sessionId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "session_id is required to simulate a mock gateway webhook."
    )
  }
  if (!ALLOWED_EVENTS.includes(event)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `event must be one of: ${ALLOWED_EVENTS.join(", ")}.`
    )
  }

  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: sessions } = await query.graph({
    entity: "payment_session",
    fields: ["id", "provider_id", "data"],
    filters: { id: sessionId },
  })

  const session = sessions?.[0] as
    | { id: string; provider_id: string; data?: Record<string, unknown> }
    | undefined
  if (!session) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Payment session ${sessionId} was not found.`
    )
  }
  if (session.provider_id !== MOCK_PROVIDER_ID) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `Payment session ${sessionId} belongs to ${session.provider_id}, not the mock provider.`
    )
  }

  const intentId = session.data?.mock_intent_id
  if (typeof intentId !== "string") {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `Payment session ${sessionId} has no mock gateway intent to simulate.`
    )
  }

  // Build the payload exactly the way the mock gateway would send it, then
  // dispatch it like the webhook route does.
  const gatewayPayload = { event, session_id: sessionId, intent_id: intentId }
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
  }
  logger.info(
    `[payment:mock] simulate: dispatching webhook "${event}" for session ${sessionId}`
  )

  const eventBus = req.scope.resolve(Modules.EVENT_BUS)
  await eventBus.emit({
    name: PaymentWebhookEvents.WebhookReceived,
    data: {
      provider: MOCK_PROVIDER_URL_ID,
      payload: {
        data: gatewayPayload,
        rawData: JSON.stringify(gatewayPayload),
        headers: { "x-mock-simulated": "true" },
      },
    },
  })

  res.status(202).json({
    dispatched: event,
    session_id: sessionId,
    intent_id: intentId,
  })
}
