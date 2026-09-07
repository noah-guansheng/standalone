import type { ChannelPaymentStatus } from "../_adapter/types"

/** NOWPayments `payment_status` values we handle. */
export const NOWPAYMENTS_PAYMENT_STATUSES = [
  "waiting",
  "confirming",
  "confirmed",
  "sending",
  "partially_paid",
  "finished",
  "failed",
  "refunded",
  "expired",
] as const

export type NowpaymentsPaymentStatus =
  (typeof NOWPAYMENTS_PAYMENT_STATUSES)[number]

/**
 * Internal webhook event names (same family as mock) after mapping a
 * NOWPayments status. Glue maps these onto Medusa webhook actions.
 */
export const NOWPAYMENTS_WEBHOOK_EVENTS = [
  "payment.captured",
  "payment.failed",
  "payment.pending",
  "payment.refunded",
] as const

export type NowpaymentsWebhookEventType =
  (typeof NOWPAYMENTS_WEBHOOK_EVENTS)[number]

export function isNowpaymentsPaymentStatus(
  value: unknown
): value is NowpaymentsPaymentStatus {
  return (
    typeof value === "string" &&
    (NOWPAYMENTS_PAYMENT_STATUSES as readonly string[]).includes(value)
  )
}

/**
 * Map a NOWPayments payment_status onto the channel state machine.
 * Only `finished` is captured: earlier statuses can still fail or expire.
 */
export function channelStatusFromNowpayments(
  status: NowpaymentsPaymentStatus
): ChannelPaymentStatus {
  switch (status) {
    case "finished":
      return "captured"
    case "refunded":
      return "refunded"
    case "failed":
    case "expired":
      return "failed"
    case "waiting":
    case "confirming":
    case "confirmed":
    case "sending":
    case "partially_paid":
      return "requires_action"
    default:
      return "requires_action"
  }
}

export function webhookEventFromNowpayments(
  status: NowpaymentsPaymentStatus
): NowpaymentsWebhookEventType {
  switch (status) {
    case "finished":
      return "payment.captured"
    case "failed":
    case "expired":
      return "payment.failed"
    case "refunded":
      return "payment.refunded"
    default:
      return "payment.pending"
  }
}
