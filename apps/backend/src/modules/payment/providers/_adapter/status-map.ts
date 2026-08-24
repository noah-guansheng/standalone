import type { PaymentSessionStatus } from "@medusajs/framework/types"

import type { ChannelPaymentStatus } from "./types"

/**
 * Maps channel-independent statuses to Medusa payment session statuses.
 * Keep this as the single translation table between a gateway's world and
 * Medusa's `PaymentSessionStatus`.
 */
export const sessionStatusFromChannel: Record<ChannelPaymentStatus, PaymentSessionStatus> = {
  pending: "pending",
  requires_action: "requires_more",
  authorized: "authorized",
  captured: "captured",
  partially_captured: "captured",
  refunded: "captured",
  partially_refunded: "captured",
  cancelled: "canceled",
  failed: "error",
}
