import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import type { INotificationModuleService } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  OrderWorkflowEvents,
} from "@medusajs/framework/utils"

import {
  FULFILLMENT_EMAIL_FIELDS,
  mapOrderShippedData,
  ORDER_EMAIL_FIELDS,
} from "../modules/notification/order-email"
import { EMAIL_TEMPLATES } from "../modules/notification/templates"

type FulfillmentCreatedPayload = {
  order_id?: string
  fulfillment_id?: string
  no_notification?: boolean
}

export default async function orderFulfillmentCreatedHandler({
  event: { data },
  container,
}: SubscriberArgs<FulfillmentCreatedPayload>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    error: (message: string) => void
  }

  try {
    if (data?.no_notification === true) {
      logger.info(
        `[email] order-shipped skipped (no_notification) for fulfillment ${data.fulfillment_id ?? "unknown"}`
      )
      return
    }

    const orderId = data?.order_id
    const fulfillmentId = data?.fulfillment_id
    if (!orderId || !fulfillmentId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "order.fulfillment_created payload is missing order_id or fulfillment_id."
      )
    }

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const [{ data: orders }, { data: fulfillments }] = await Promise.all([
      query.graph({
        entity: "order",
        fields: [...ORDER_EMAIL_FIELDS],
        filters: { id: orderId },
      }),
      query.graph({
        entity: "fulfillment",
        fields: [...FULFILLMENT_EMAIL_FIELDS],
        filters: { id: fulfillmentId },
      }),
    ])

    const order = orders?.[0]
    if (!order) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Order ${orderId} was not found; shipped email skipped.`
      )
    }

    const payload = mapOrderShippedData(order, fulfillments?.[0] ?? {})
    if (!payload.email) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `Order ${orderId} has no email; shipped email skipped.`
      )
    }

    const notification: INotificationModuleService = container.resolve(
      Modules.NOTIFICATION
    )
    await notification.createNotifications({
      to: payload.email,
      channel: "email",
      template: EMAIL_TEMPLATES["order-shipped"],
      trigger_type: OrderWorkflowEvents.FULFILLMENT_CREATED,
      resource_id: payload.order_id,
      resource_type: "order",
      idempotency_key: `order-shipped:${fulfillmentId}`,
      data: { ...payload },
    })

    logger.info(
      `[email] order-shipped queued for order ${payload.order_id} fulfillment ${fulfillmentId}`
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    logger.error(`[email] order-shipped failed: ${message}`)
  }
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.FULFILLMENT_CREATED,
}
