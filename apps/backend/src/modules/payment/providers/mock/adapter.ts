/**
 * Mock payment channel adapter.
 *
 * Simulates a hosted-payment-page style gateway (Asiabill / CCBill-like):
 * `initiate` creates a gateway-side intent, the customer confirms the
 * payment, and webhooks report the final state back to Medusa.
 *
 * The mock gateway is stateless on purpose: it derives every state from the
 * `data` Medusa persists on the payment session / payment record, so it
 * survives server restarts without an external store. A real channel would
 * instead call its gateway API in each method.
 *
 * Copy this folder to `providers/<channel>/` when adding a real channel;
 * see `providers/_adapter/README.md` for the full checklist.
 */

import { randomUUID } from "node:crypto"

import type {
  ChannelActionResult,
  ChannelAdapter,
  ChannelAdapterConstructorOptions,
  ChannelInitiateInput,
  ChannelPaymentInput,
  ChannelPaymentIntent,
  ChannelPaymentStatus,
  ChannelSessionInput,
  ChannelWebhookEvent,
} from "../_adapter/types"
import { ChannelError } from "../_adapter/types"

/** Shape of the data object persisted on the Medusa payment session. */
export interface MockGatewayData {
  /** Medusa payment session id, echoed back by webhooks. */
  session_id?: string
  /** Gateway-side intent id. */
  mock_intent_id: string
  /** Amount authorized on the gateway, in minor units. */
  amount: number
  /** ISO 4217 currency code. */
  currency: string
  /** Channel status of the gateway intent. */
  status: ChannelPaymentStatus
  /** Simulated hosted payment page url (a real gateway redirects here). */
  payment_page_url: string
  /** Unix timestamp (ms) of the last state change. */
  updated_at: number
  /** Total refunded so far (minor units), set by refunds. */
  refunded_amount?: number
}

/** Webhook event types the mock gateway emits. */
export const MOCK_WEBHOOK_EVENTS = [
  "payment.authorized",
  "payment.captured",
  "payment.failed",
  "payment.cancelled",
] as const
export type MockWebhookEventType = (typeof MOCK_WEBHOOK_EVENTS)[number]

export interface MockAdapterOptions {
  /**
   * Fixed gateway-side failure message. When set, every authorization fails
   * with this message, useful for exercising payment failure paths.
   */
  simulate_failure_message?: string
}

export class MockGatewayAdapter implements ChannelAdapter {
  readonly id = "mock"
  readonly displayName = "Mock Gateway (dev only)"
  readonly capabilities = {
    payment: ["card"],
    webhooks: [...MOCK_WEBHOOK_EVENTS],
    refund: true,
    capture: true,
  }

  private readonly options: MockAdapterOptions
  private readonly log: (message: string) => void

  constructor({ options, logger }: ChannelAdapterConstructorOptions) {
    this.options = (options ?? {}) as MockAdapterOptions
    this.log = (message: string) => logger?.info(`[payment:mock] ${message}`)
  }

  async initiate({
    amount,
    currency_code,
  }: ChannelInitiateInput): Promise<ChannelPaymentIntent> {
    const mockIntentId = `mock_intent_${randomUUID()}`
    const data: MockGatewayData = {
      mock_intent_id: mockIntentId,
      amount,
      currency: currency_code,
      status: "pending",
      // A real gateway returns a hosted payment page / redirect url here;
      // the mock keeps a clearly fake placeholder.
      payment_page_url: `https://mock-gateway.local/pay/${mockIntentId}`,
      updated_at: Date.now(),
    }
    this.log(
      `initiated intent ${data.mock_intent_id} (${amount} ${currency_code})`
    )
    return {
      id: data.mock_intent_id,
      amount,
      currency: currency_code,
      status: "pending",
      data: { ...data },
    }
  }

  /**
   * The mock gateway models a hosted page where confirming payment settles
   * immediately, so authorization captures in one step. Medusa detects the
   * `captured` session status returned here and records the capture during
   * cart completion (no separate capture call), so orders come out fully paid.
   */
  async authorize({ data }: ChannelSessionInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)

    if (this.options.simulate_failure_message) {
      throw new ChannelError(
        `Mock gateway declined the payment: ${this.options.simulate_failure_message}`
      )
    }
    if (gatewayData.status === "cancelled" || gatewayData.status === "failed") {
      throw new ChannelError(
        `Mock gateway intent ${gatewayData.mock_intent_id} is ${gatewayData.status} and can no longer be authorized.`
      )
    }
    // Idempotent: authorize may run more than once (e.g. a webhook-driven
    // completion racing with cart completion).
    if (
      gatewayData.status === "authorized" ||
      gatewayData.status === "captured"
    ) {
      return { status: gatewayData.status, data: { ...gatewayData } }
    }

    this.log(
      `authorized + captured intent ${gatewayData.mock_intent_id} (auto-capture)`
    )
    return {
      status: "captured",
      data: { ...gatewayData, status: "captured", updated_at: Date.now() },
    }
  }

  async capture(
    { data }: ChannelPaymentInput,
    captureAmount?: number
  ): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)

    if (gatewayData.status === "captured") {
      // Idempotent: Medusa may re-run captures (e.g. webhook retries).
      return { status: "captured", data: { ...gatewayData } }
    }
    if (
      gatewayData.status !== "authorized" &&
      gatewayData.status !== "partially_captured"
    ) {
      throw new ChannelError(
        `Mock gateway intent ${gatewayData.mock_intent_id} cannot be captured in status "${gatewayData.status}".`
      )
    }
    // Medusa does not pass the capture amount to providers, so `captureAmount`
    // is only set when the adapter is driven directly; default is a full
    // capture of the authorized amount.
    const amount = captureAmount ?? gatewayData.amount
    if (amount > gatewayData.amount) {
      throw new ChannelError(
        `Cannot capture ${amount} from mock intent ${gatewayData.mock_intent_id} authorized for ${gatewayData.amount}.`
      )
    }

    const status: ChannelPaymentStatus =
      amount < gatewayData.amount ? "partially_captured" : "captured"
    this.log(`captured ${amount} of intent ${gatewayData.mock_intent_id}`)
    return {
      status,
      data: { ...gatewayData, status, updated_at: Date.now() },
    }
  }

  async refund(
    { data }: ChannelPaymentInput,
    refundAmount?: number
  ): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)

    if (
      gatewayData.status !== "captured" &&
      gatewayData.status !== "partially_refunded"
    ) {
      throw new ChannelError(
        `Mock gateway intent ${gatewayData.mock_intent_id} cannot be refunded in status "${gatewayData.status}".`
      )
    }
    const previouslyRefunded = gatewayData.refunded_amount ?? 0
    const amount = refundAmount ?? gatewayData.amount - previouslyRefunded
    if (amount <= 0 || previouslyRefunded + amount > gatewayData.amount) {
      throw new ChannelError(
        `Refund of ${amount} exceeds the remaining captured amount of mock intent ${gatewayData.mock_intent_id}.`
      )
    }

    const refunded = previouslyRefunded + amount
    const status: ChannelPaymentStatus =
      refunded >= gatewayData.amount ? "refunded" : "partially_refunded"
    this.log(`refunded ${amount} of intent ${gatewayData.mock_intent_id}`)
    return {
      status,
      data: {
        ...gatewayData,
        status,
        refunded_amount: refunded,
        updated_at: Date.now(),
      },
    }
  }

  async cancel({ data }: ChannelSessionInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)

    if (
      gatewayData.status === "captured" ||
      gatewayData.status === "partially_captured"
    ) {
      throw new ChannelError(
        `Mock gateway intent ${gatewayData.mock_intent_id} is already captured; refund it instead of canceling.`
      )
    }
    if (gatewayData.status === "cancelled") {
      return { status: "cancelled", data: { ...gatewayData } }
    }

    this.log(`cancelled intent ${gatewayData.mock_intent_id}`)
    return {
      status: "cancelled",
      data: { ...gatewayData, status: "cancelled", updated_at: Date.now() },
    }
  }

  async getStatus({
    data,
  }: ChannelSessionInput): Promise<ChannelPaymentStatus> {
    return this.getGatewayData(data).status
  }

  async retrieve({ data }: ChannelSessionInput): Promise<ChannelPaymentIntent> {
    const gatewayData = this.getGatewayData(data)
    return {
      id: gatewayData.mock_intent_id,
      amount: gatewayData.amount,
      currency: gatewayData.currency,
      status: gatewayData.status,
      data: { ...gatewayData },
    }
  }

  async update({
    data,
    amount,
    currency_code,
  }: ChannelSessionInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)

    if (gatewayData.status !== "pending") {
      throw new ChannelError(
        `Mock gateway intent ${gatewayData.mock_intent_id} can only be updated while pending (current status: "${gatewayData.status}").`
      )
    }

    this.log(
      `updated intent ${gatewayData.mock_intent_id} to ${amount} ${currency_code}`
    )
    return {
      status: "pending",
      data: {
        ...gatewayData,
        amount,
        currency: currency_code,
        updated_at: Date.now(),
      },
    }
  }

  /**
   * The mock gateway does not sign webhooks (there is no shared secret).
   * Real channel adapters MUST verify the gateway signature here and return
   * false on mismatch; the webhook route rejects the event before
   * dispatching it to the payment workflow.
   */
  async verifyWebhook(
    _headers: Record<string, unknown>,
    _payload: string
  ): Promise<boolean> {
    return true
  }

  async parseWebhookEvent(
    payload: Record<string, unknown>
  ): Promise<ChannelWebhookEvent> {
    const event = payload.event
    const sessionId = payload.session_id
    const intentId = payload.intent_id

    if (
      typeof event !== "string" ||
      !MOCK_WEBHOOK_EVENTS.includes(event as MockWebhookEventType)
    ) {
      throw new ChannelError(
        `Mock gateway received an unknown webhook event: ${String(event)}`
      )
    }
    if (typeof sessionId !== "string" || !sessionId) {
      throw new ChannelError("Mock gateway webhook is missing session_id.")
    }
    if (typeof intentId !== "string" || !intentId) {
      throw new ChannelError("Mock gateway webhook is missing intent_id.")
    }

    return {
      event,
      intent_id: intentId,
      session_id: sessionId,
      payload,
    }
  }

  private getGatewayData(data: Record<string, unknown>): MockGatewayData {
    if (typeof data?.mock_intent_id !== "string") {
      throw new ChannelError(
        "Mock gateway data is missing or was not created by the mock adapter."
      )
    }
    return data as unknown as MockGatewayData
  }
}
