import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import {
  ContainerRegistrationKeys,
  CustomerWorkflowEvents,
} from "@medusajs/framework/utils"

import {
  claimPetGuestOrdersForCustomer,
  logClaimFailure,
  logClaimResult,
} from "../lib/pet-order-claim/claim-pet-guest-orders"

type CreatedPayload = { id?: string }

export default async function customerCreatedClaimPetOrdersHandler({
  event: { data },
  container,
}: SubscriberArgs<CreatedPayload | CreatedPayload[]>) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    warn: (message: string) => void
    error: (message: string) => void
  }

  try {
    const payload = Array.isArray(data) ? data[0] : data
    const customerId = payload?.id
    if (!customerId) {
      return
    }

    const { claimedOrderIds } = await claimPetGuestOrdersForCustomer(
      container,
      customerId
    )
    logClaimResult(logger, claimedOrderIds, { customerId })
  } catch (error) {
    logClaimFailure(logger, error)
  }
}

export const config: SubscriberConfig = {
  event: CustomerWorkflowEvents.CREATED,
}
