import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  OrderWorkflowEvents,
} from "@medusajs/framework/utils"

import { sendMetaCapiPurchase } from "../lib/ads/meta-capi"
import {
  mapOrderConfirmationData,
  ORDER_EMAIL_FIELDS,
} from "../modules/notification/order-email"
import { EMAIL_TEMPLATES } from "../modules/notification/templates"

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    error: (message: string) => void
  }

  try {
    const orderId = data?.id
    if (!orderId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "order.placed payload is missing id."
      )
    }

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: [...ORDER_EMAIL_FIELDS],
      filters: { id: orderId },
    })

    const order = orders?.[0]
    if (!order) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Order ${orderId} was not found; confirmation email skipped.`
      )
    }

    const payload = mapOrderConfirmationData(order)
    if (!payload.email) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Order ${orderId} has no email; confirmation email skipped.`
      )
    }

    const notification: INotificationModuleService = container.resolve(
      Modules.NOTIFICATION
    )
    await notification.createNotifications({
      to: payload.email,
      channel: "email",
      template: EMAIL_TEMPLATES["order-confirmation"],
      trigger_type: OrderWorkflowEvents.PLACED,
      resource_id: payload.order_id,
      resource_type: "order",
      idempotency_key: `order-confirmation:${payload.order_id}`,
      data: { ...payload },
    })

    logger.info(
      `[email] order-confirmation queued for order ${payload.order_id}`
    )

    await sendMetaCapiPurchase(
      {
        id: payload.order_id,
        email: payload.email,
        total: payload.total,
        currency_code: payload.currency_code,
      },
      logger
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[email] order-confirmation failed: ${message}`)
  }
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.PLACED,
}
