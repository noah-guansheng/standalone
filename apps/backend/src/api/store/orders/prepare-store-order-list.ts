import type {
  MedusaNextFunction,
  MedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import {
  claimPetGuestOrdersForCustomer,
  logClaimFailure,
  logClaimResult,
} from "../../../lib/pet-order-claim/claim-pet-guest-orders"

type StoreOrderListRequest = MedusaRequest & {
  auth_context?: { actor_id?: string }
  publishable_key_context?: { sales_channel_ids?: string[] }
  filterableFields?: Record<string, unknown>
}

/**
 * Before listing account orders: attach matching pet guest orders, then keep
 * the list scoped to the publishable key's sales channels (Rowan vs Velora).
 */
export async function prepareStoreOrderList(
  req: StoreOrderListRequest,
  _res: MedusaResponse,
  next: MedusaNextFunction
) {
  const logger = req.scope.resolve(ContainerRegistrationKeys.LOGGER) as {
    info: (message: string) => void
    warn: (message: string) => void
    error: (message: string) => void
  }

  const customerId = req.auth_context?.actor_id
  if (customerId) {
    try {
      const { claimedOrderIds } = await claimPetGuestOrdersForCustomer(
        req.scope,
        customerId
      )
      logClaimResult(logger, claimedOrderIds, { customerId })
    } catch (error) {
      logClaimFailure(logger, error)
    }
  }

  const channelIds = req.publishable_key_context?.sales_channel_ids
  if (channelIds?.length) {
    req.filterableFields = {
      ...req.filterableFields,
      sales_channel_id: channelIds,
    }
  }

  return next()
}
