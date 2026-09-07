import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  OrderWorkflowEvents,
} from "@medusajs/framework/utils"

import {
  claimPetGuestOrdersForPlacedOrder,
  logClaimFailure,
  logClaimResult,
} from "../lib/pet-order-claim/claim-pet-guest-orders"

export default async function orderPlacedClaimPetOrdersHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    warn: (message: string) => void
    error: (message: string) => void
  }

  try {
    const orderId = data?.id
    if (!orderId) {
      return
    }

    const { claimedOrderIds } = await claimPetGuestOrdersForPlacedOrder(
      container,
      orderId
    )
    logClaimResult(logger, claimedOrderIds, { orderId })
  } catch (error) {
    logClaimFailure(logger, error)
  }
}

export const config: SubscriberConfig = {
  event: OrderWorkflowEvents.PLACED,
}
