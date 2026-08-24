/**
 * Payment webhook entry point (design.md §3.1): one route for every channel,
 * `POST /hooks/payment/:provider`.
 *
 * Project-level routes override Medusa core routes on the same path, so this
 * replaces the built-in handler. Behavior mirrors the core route: emit
 * `payment.webhook_received` and let the core `payment-webhook` subscriber
 * drive the workflow, but keeps the dispatch explicit so channel-specific
 * handling (extra routing rules, per-channel logging) has a home.
 *
 * Signature verification is intentionally NOT done here: it needs the
 * channel's secret/config and therefore lives in the provider's
 * `getWebhookActionAndData` (adapter `verifyWebhook`). Unverified events are
 * reported as `not_supported` and never acted upon.
 */

import {
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import {
  ContainerRegistrationKeys,
  Modules,
  PaymentWebhookEvents,
} from "@medusajs/framework/utils"

export const POST = async (
  req: MedusaRequest<Record<string, unknown>>,
  res: MedusaResponse
) => {
  const providerId = req.params.provider as string

  try {
    const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as {
      info: (message: string) => void
      warn: (message: string) => void
    }

    // Reject unknown channels up front: without this the event bus subscriber
    // fails to resolve `pp_<provider>` and burns all retries with errors.
    const paymentService = req.scope.resolve<{
      listPaymentProviders: (
        filters: Record<string, unknown>
      ) => Promise<{ id: string }[]>
      options?: { webhook_delay?: number; webhook_retries?: number }
    }>(Modules.PAYMENT)
    const providers = await paymentService.listPaymentProviders({
      id: `pp_${providerId}`,
      is_enabled: true,
    })
    if (!providers.length) {
      logger.warn(
        `[payment:${providerId}] webhook received for an unknown provider; rejecting`
      )
      res.status(404).json({
        type: "not_found",
        message: `Unknown payment provider: ${providerId}`,
      })
      return
    }
    const paymentModuleOptions = paymentService.options ?? {}

    logger.info(
      `[payment:${providerId}] webhook received; dispatching for processing`
    )

    const eventBus = req.scope.resolve(Modules.EVENT_BUS)
    await eventBus.emit(
      {
        name: PaymentWebhookEvents.WebhookReceived,
        data: {
          provider: providerId,
          payload: {
            data: req.body,
            rawData: req.rawBody,
            headers: req.headers,
          },
        },
      },
      {
        // Delayed + retried like the core route so webhooks that race with
        // session creation still succeed.
        delay: paymentModuleOptions.webhook_delay || 5000,
        attempts: paymentModuleOptions.webhook_retries || 3,
      }
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    res.status(400).json({
      type: "invalid_data",
      message: `Webhook Error: ${message}`,
    })
    return
  }

  res.sendStatus(200)
}
