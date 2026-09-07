/**
 * NOWPayments channel adapter (hosted invoice).
 *
 * `initiate` creates a NOWPayments invoice; the customer pays on their hosted
 * page. Capture happens after IPN `payment_status=finished` (or authorize
 * polling GET /v1/payment/:id once IPN stored a payment_id).
 *
 * Credentials come from constructor options (env at boot) plus Admin overlay
 * via `resolveOptions`. This file must not import `@medusajs/*`.
 */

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
import {
  NowpaymentsClient,
  type NowpaymentsHttpClient,
  type NowpaymentsPayment,
} from "./client"
import {
  channelStatusFromNowpayments,
  isNowpaymentsPaymentStatus,
  webhookEventFromNowpayments,
} from "./status"
import { verifyNowpaymentsIpn } from "./verify-ipn"

/** Shape of the data object persisted on the Medusa payment session. */
export interface NowpaymentsGatewayData {
  session_id?: string
  invoice_id: string
  invoice_url: string
  payment_id?: string
  amount: number
  currency: string
  status: ChannelPaymentStatus
  order_id: string
  pay_currency?: string
  updated_at: number
  refunded_amount?: number
}

export interface NowpaymentsAdapterOptions {
  api_key?: string
  ipn_secret?: string
  sandbox?: boolean
  ipn_callback_url?: string
  success_url?: string
  cancel_url?: string
  /** adult | pet | default; used in logs only. */
  channel?: string
}

export class NowpaymentsAdapter implements ChannelAdapter {
  readonly id = "nowpayments"
  readonly displayName = "NOWPayments"
  readonly capabilities = {
    payment: ["crypto"],
    webhooks: ["payment.captured", "payment.failed", "payment.pending"],
    refund: false,
    capture: true,
  }

  private options: NowpaymentsAdapterOptions
  private readonly injectedClient: NowpaymentsHttpClient | null
  private readonly resolveOptions?: () => Promise<NowpaymentsAdapterOptions>
  private readonly log: (message: string) => void
  private readonly channelTag: string

  constructor(
    { options, logger }: ChannelAdapterConstructorOptions,
    extras?: {
      client?: NowpaymentsHttpClient
      resolveOptions?: () => Promise<NowpaymentsAdapterOptions>
    }
  ) {
    this.options = (options ?? {}) as NowpaymentsAdapterOptions
    this.resolveOptions = extras?.resolveOptions
    this.channelTag = this.options.channel ? `:${this.options.channel}` : ""
    this.log = (message: string) =>
      logger?.info(`[payment:nowpayments${this.channelTag}] ${message}`)
    this.injectedClient = extras?.client ?? null
  }

  private async liveOptions(): Promise<NowpaymentsAdapterOptions> {
    if (!this.resolveOptions) {
      return this.options
    }
    const resolved = await this.resolveOptions()
    this.options = mergeAdapterOptions(this.options, resolved)
    return this.options
  }

  async initiate({
    amount,
    currency_code,
    context,
  }: ChannelInitiateInput): Promise<ChannelPaymentIntent> {
    const options = await this.liveOptions()
    const client = this.requireClient(options)
    const orderId =
      typeof context?.session_id === "string" ? context.session_id : ""
    if (!orderId) {
      throw new ChannelError(
        "NOWPayments initiate requires session_id so IPN can find the payment session."
      )
    }

    const invoice = await client.createInvoice({
      price_amount: Number(amount),
      price_currency: currency_code.toLowerCase(),
      order_id: orderId,
      order_description: "Store order",
      ipn_callback_url: this.optionalUrl(options.ipn_callback_url),
      success_url: this.optionalUrl(options.success_url),
      cancel_url: this.optionalUrl(options.cancel_url),
      is_fixed_rate: true,
    })

    const data: NowpaymentsGatewayData = {
      invoice_id: invoice.id,
      invoice_url: invoice.invoice_url,
      amount,
      currency: currency_code,
      status: "requires_action",
      order_id: orderId,
      updated_at: Date.now(),
    }
    this.log(
      `initiated invoice ${data.invoice_id} (${amount} ${currency_code})`
    )
    return {
      id: data.invoice_id,
      amount,
      currency: currency_code,
      status: "requires_action",
      data: { ...data },
    }
  }

  /**
   * Cart completion calls authorize. Crypto is not captured until NOWPayments
   * reports `finished`. When a payment_id is already on the session (IPN),
   * poll GET /v1/payment/:id; otherwise keep the customer on requires_action.
   */
  async authorize({ data }: ChannelSessionInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)
    if (gatewayData.status === "cancelled" || gatewayData.status === "failed") {
      throw new ChannelError(
        `NOWPayments invoice ${gatewayData.invoice_id} is ${gatewayData.status} and can no longer be authorized.`
      )
    }
    if (
      gatewayData.status === "authorized" ||
      gatewayData.status === "captured"
    ) {
      return { status: gatewayData.status, data: { ...gatewayData } }
    }

    const remote = await this.fetchRemotePayment(gatewayData)
    if (!remote) {
      throw new ChannelError(
        "Crypto payment is not confirmed yet. Finish paying on NOWPayments, then return to place the order."
      )
    }
    return this.applyRemotePayment(gatewayData, remote, { requireFinished: true })
  }

  async capture({ data }: ChannelPaymentInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)
    if (gatewayData.status === "captured") {
      return { status: "captured", data: { ...gatewayData } }
    }

    const remote = await this.fetchRemotePayment(gatewayData)
    if (remote) {
      return this.applyRemotePayment(gatewayData, remote, {
        requireFinished: true,
      })
    }
    if (gatewayData.status === "requires_action" || gatewayData.status === "pending") {
      // Webhook already verified `finished` before Medusa called capture.
      this.log(`captured invoice ${gatewayData.invoice_id} from verified webhook`)
      return {
        status: "captured",
        data: { ...gatewayData, status: "captured", updated_at: Date.now() },
      }
    }
    throw new ChannelError(
      `NOWPayments invoice ${gatewayData.invoice_id} cannot be captured in status "${gatewayData.status}".`
    )
  }

  async refund(
    { data }: ChannelPaymentInput,
    _refundAmount?: number
  ): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)
    throw new ChannelError(
      `NOWPayments refunds for invoice ${gatewayData.invoice_id} must be processed in the NOWPayments dashboard.`
    )
  }

  async cancel({ data }: ChannelSessionInput): Promise<ChannelActionResult> {
    const gatewayData = this.getGatewayData(data)
    if (
      gatewayData.status === "captured" ||
      gatewayData.status === "partially_captured"
    ) {
      throw new ChannelError(
        `NOWPayments invoice ${gatewayData.invoice_id} is already captured; refund it in the NOWPayments dashboard.`
      )
    }
    if (gatewayData.status === "cancelled") {
      return { status: "cancelled", data: { ...gatewayData } }
    }
    this.log(`cancelled invoice ${gatewayData.invoice_id}`)
    return {
      status: "cancelled",
      data: { ...gatewayData, status: "cancelled", updated_at: Date.now() },
    }
  }

  async getStatus({
    data,
  }: ChannelSessionInput): Promise<ChannelPaymentStatus> {
    const gatewayData = this.getGatewayData(data)
    const remote = await this.fetchRemotePayment(gatewayData)
    if (!remote || !isNowpaymentsPaymentStatus(remote.payment_status)) {
      return gatewayData.status
    }
    return channelStatusFromNowpayments(remote.payment_status)
  }

  async retrieve({ data }: ChannelSessionInput): Promise<ChannelPaymentIntent> {
    const gatewayData = this.getGatewayData(data)
    return {
      id: gatewayData.payment_id || gatewayData.invoice_id,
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
    if (
      gatewayData.status !== "pending" &&
      gatewayData.status !== "requires_action"
    ) {
      throw new ChannelError(
        `NOWPayments invoice ${gatewayData.invoice_id} can only be updated before payment (current status: "${gatewayData.status}").`
      )
    }
    const next = await this.initiate({
      amount,
      currency_code,
      context: {
        cart_id: gatewayData.order_id,
        session_id: gatewayData.session_id || gatewayData.order_id,
      },
    })
    this.log(
      `replaced invoice ${gatewayData.invoice_id} with ${String(next.data.invoice_id)}`
    )
    return { status: next.status, data: next.data }
  }

  async verifyWebhook(
    headers: Record<string, unknown>,
    payload: string
  ): Promise<boolean> {
    const secret = (await this.liveOptions()).ipn_secret ?? ""
    return verifyNowpaymentsIpn(secret, headers, payload)
  }

  async parseWebhookEvent(
    payload: Record<string, unknown>
  ): Promise<ChannelWebhookEvent> {
    const paymentStatus = payload.payment_status
    if (!isNowpaymentsPaymentStatus(paymentStatus)) {
      throw new ChannelError(
        `NOWPayments webhook has an unknown payment_status: ${String(paymentStatus)}`
      )
    }
    const sessionId = asNonEmptyString(payload.order_id)
    if (!sessionId) {
      throw new ChannelError("NOWPayments webhook is missing order_id.")
    }
    const intentId =
      asNonEmptyString(payload.payment_id) ||
      asNonEmptyString(payload.invoice_id)
    if (!intentId) {
      throw new ChannelError(
        "NOWPayments webhook is missing payment_id and invoice_id."
      )
    }

    return {
      event: webhookEventFromNowpayments(paymentStatus),
      intent_id: intentId,
      session_id: sessionId,
      payload: {
        ...payload,
        amount:
          typeof payload.price_amount === "number"
            ? payload.price_amount
            : undefined,
      },
    }
  }

  private async fetchRemotePayment(
    gatewayData: NowpaymentsGatewayData
  ): Promise<NowpaymentsPayment | null> {
    if (!gatewayData.payment_id) {
      return null
    }
    try {
      const options = await this.liveOptions()
      const client = this.requireClient(options)
      return await client.getPayment(gatewayData.payment_id)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.log(`getPayment ${gatewayData.payment_id} failed: ${message}`)
      return null
    }
  }

  private applyRemotePayment(
    gatewayData: NowpaymentsGatewayData,
    remote: NowpaymentsPayment,
    { requireFinished }: { requireFinished: boolean }
  ): ChannelActionResult {
    if (!isNowpaymentsPaymentStatus(remote.payment_status)) {
      throw new ChannelError(
        `NOWPayments returned an unknown payment_status: ${remote.payment_status}`
      )
    }
    const status = channelStatusFromNowpayments(remote.payment_status)
    if (requireFinished && status !== "captured") {
      if (status === "failed") {
        throw new ChannelError(
          `NOWPayments payment ${remote.payment_id} is ${remote.payment_status}.`
        )
      }
      throw new ChannelError(
        "Crypto payment is not confirmed yet. Finish paying on NOWPayments, then return to place the order."
      )
    }
    this.log(
      `payment ${remote.payment_id} status ${remote.payment_status} -> ${status}`
    )
    return {
      status,
      data: {
        ...gatewayData,
        payment_id: remote.payment_id,
        status,
        pay_currency: remote.pay_currency,
        updated_at: Date.now(),
      },
    }
  }

  private requireClient(options: NowpaymentsAdapterOptions): NowpaymentsHttpClient {
    if (this.injectedClient) {
      return this.injectedClient
    }
    const apiKey = typeof options.api_key === "string" ? options.api_key : ""
    if (!apiKey) {
      throw new ChannelError(
        "NOWPayments is not configured. Add the API key in Admin Store settings."
      )
    }
    return new NowpaymentsClient({
      apiKey,
      sandbox: Boolean(options.sandbox),
    })
  }

  private optionalUrl(value: unknown): string | undefined {
    return typeof value === "string" && value.startsWith("http")
      ? value
      : undefined
  }

  private getGatewayData(data: Record<string, unknown>): NowpaymentsGatewayData {
    if (typeof data?.invoice_id !== "string" || !data.invoice_id) {
      throw new ChannelError(
        "NOWPayments session data is missing invoice_id."
      )
    }
    return data as unknown as NowpaymentsGatewayData
  }
}

function mergeAdapterOptions(
  base: NowpaymentsAdapterOptions,
  overlay: NowpaymentsAdapterOptions
): NowpaymentsAdapterOptions {
  const next: NowpaymentsAdapterOptions = { ...base }
  for (const [key, value] of Object.entries(overlay) as [
    keyof NowpaymentsAdapterOptions,
    NowpaymentsAdapterOptions[keyof NowpaymentsAdapterOptions],
  ][]) {
    if (value === undefined || value === "") {
      continue
    }
    ;(next[key] as NowpaymentsAdapterOptions[typeof key]) = value
  }
  return next
}

function asNonEmptyString(value: unknown): string | undefined {
  if (typeof value === "string" && value) {
    return value
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }
  return undefined
}
