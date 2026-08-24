/**
 * Shared contract for payment channel adapters.
 *
 * Every channel (mock, Stripe, Asiabill, CCBill, ...) implements this
 * contract. The Medusa provider glue (see `mock/index.ts` for the template)
 * translates between Medusa's `AbstractPaymentProvider` and this contract,
 * so channel SDK details stay out of the provider class.
 */

/**
 * Domain error thrown by adapters when the gateway rejects an operation or
 * the persisted gateway data is inconsistent. Adapters stay free of Medusa
 * imports; the provider glue wraps these as `MedusaError` so the Store API
 * returns a structured error response.
 */
export class ChannelError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ChannelError"
  }
}

/**
 * Channel-independent payment lifecycle states. Each adapter maps its own
 * gateway statuses into these (see `_adapter/status-map.ts`).
 */
export type ChannelPaymentStatus =
  | "pending"
  | "authorized"
  | "captured"
  | "partially_captured"
  | "refunded"
  | "partially_refunded"
  | "cancelled"
  | "failed"
  | "requires_action"

/** A channel-independent description of a charge, shown in the payment page. */
export interface ChannelPaymentIntent {
  /** Gateway-side payment id, e.g. a transaction reference. */
  id: string
  /** Raw monetary amount in the currency's minor units. */
  amount: number
  /** ISO 4217 currency code. */
  currency: string
  status: ChannelPaymentStatus
  /** Free-form, gateway-specific payload persisted on the payment session. */
  data: Record<string, unknown>
}

/** Input for {@link ChannelAdapter.initiate}. Mirrors the Medusa context fields adapters actually need. */
export interface ChannelInitiateInput {
  currency_code: string
  amount: number
  /** Cart id the session belongs to (used by the webhook to route events). */
  context?: { cart_id?: string; [key: string]: unknown } | null
}

/** Input for session-scoped operations (authorize / update / cancel / status / retrieve). */
export interface ChannelSessionInput {
  data: Record<string, unknown>
  currency_code: string
  amount: number
  context?: { cart_id?: string; [key: string]: unknown } | null
}

/** Input for payment-scoped operations (capture / refund). */
export interface ChannelPaymentInput {
  data: Record<string, unknown>
  currency_code: string
  amount: number
}

/** Result of an adapter lifecycle operation. */
export interface ChannelActionResult {
  /** Updated channel status after the operation. */
  status: ChannelPaymentStatus
  /** New gateway data to persist (merged over the previous data). */
  data: Record<string, unknown>
}

/**
 * Parsed inbound webhook event. Signature verification happens in
 * {@link ChannelAdapter.verifyWebhook} before events are parsed.
 */
export interface ChannelWebhookEvent {
  /** Gateway-side event type, e.g. `payment.succeeded`. */
  event: string
  /** Id of the gateway payment / intent the event refers to. */
  intent_id: string
  /** Id of the Medusa payment session, if the gateway echoes it. */
  session_id?: string
  payload: Record<string, unknown>
}

/** Adapter constructor options resolved from the Medusa module container. */
export interface ChannelAdapterConstructorOptions {
  options: Record<string, unknown>
  logger?: {
    info: (message: string, ...meta: unknown[]) => void
    warn: (message: string, ...meta: unknown[]) => void
    error: (message: string, ...meta: unknown[]) => void
  }
}

/**
 * The adapter interface a payment channel must implement.
 * Throwing a {@link ChannelError} from any method surfaces as a payment
 * failure with the error message in the Store API response.
 */
export interface ChannelAdapter {
  /** Channel id used for Medusa provider registration (`pp_` prefix is added by Medusa). */
  readonly id: string
  /** Human readable label shown to the customer at checkout. */
  readonly displayName: string
  /** Capabilities advertised to the Medusa Payment module. */
  readonly capabilities: {
    payment?: string[]
    webhooks?: string[]
    refund?: boolean
    capture?: boolean
  }

  /** Create the gateway-side payment (e.g. intent / hosted payment page). */
  initiate(input: ChannelInitiateInput): Promise<ChannelPaymentIntent>
  /** Authorize the payment. */
  authorize(input: ChannelSessionInput): Promise<ChannelActionResult>
  /** Capture an authorized payment, fully or partially. */
  capture(input: ChannelPaymentInput, captureAmount?: number): Promise<ChannelActionResult>
  /** Refund a captured payment, fully or partially. */
  refund(input: ChannelPaymentInput, refundAmount?: number): Promise<ChannelActionResult>
  /** Cancel / void the payment. */
  cancel(input: ChannelSessionInput): Promise<ChannelActionResult>
  /** Fetch the current payment state from the gateway (mocked gateways may read local data). */
  getStatus(input: ChannelSessionInput): Promise<ChannelPaymentStatus>
  /** Fetch the gateway-side payment object. */
  retrieve(input: ChannelSessionInput): Promise<ChannelPaymentIntent>
  /** Sync the payment with updated cart data (amount / currency may have changed). */
  update(input: ChannelSessionInput): Promise<ChannelActionResult>

  /**
   * Verify the webhook request signature. Return `false` when the signature
   * is invalid; the provider then reports the event as unsupported so the
   * workflow never acts on it. Adapters without signed webhooks may accept
   * everything (mock does).
   */
  verifyWebhook(headers: Record<string, unknown>, payload: string): Promise<boolean>
  /** Parse a verified raw webhook body into a channel event. */
  parseWebhookEvent(payload: Record<string, unknown>): Promise<ChannelWebhookEvent>
}
