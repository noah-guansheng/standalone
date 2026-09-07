import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import type { INotificationModuleService } from "@medusajs/framework/types"
import { Modules } from "@medusajs/framework/utils"

import { EMAIL_TEMPLATES } from "../modules/notification/templates"

export type SendSupportRequestInput = {
  inbox: string
  resourceId: string
  name: string
  email: string
  message: string
  order_id?: string
  topic?: string
  storefront: string
}

const sendSupportRequestStep = createStep(
  "send-support-request",
  async (input: SendSupportRequestInput, { container }) => {
    const notification: INotificationModuleService = container.resolve(
      Modules.NOTIFICATION
    )
    await notification.createNotifications({
      to: input.inbox,
      channel: "email",
      template: EMAIL_TEMPLATES["support-request"],
      trigger_type: "support.request",
      resource_id: input.resourceId,
      resource_type: "support_message",
      idempotency_key: `support-request:${input.resourceId}`,
      data: {
        name: input.name,
        email: input.email,
        message: input.message,
        order_id: input.order_id,
        topic: input.topic,
        storefront: input.storefront,
      },
    })
    return new StepResponse({ id: input.resourceId })
  }
)

export const sendSupportRequestWorkflow = createWorkflow(
  "send-support-request",
  (input: SendSupportRequestInput) => {
    const result = sendSupportRequestStep(input)
    return new WorkflowResponse(result)
  }
)
