/**
 * Medusa glue for {@link NowpaymentsAdapter}.
 *
 * Identifier is `nowpayments`. Optional module `id` (adult / pet) becomes
 * `pp_nowpayments_<id>` so two merchant accounts can run side by side.
 * Webhook path is `/hooks/payment/nowpayments_<id>` (or `/hooks/payment/nowpayments`
 * when no extra id is set).
 */

import {
  AbstractPaymentProvider,
  MedusaError,
  ModuleProvider,
  Modules,
} from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"

import { sessionStatusFromChannel } from "../_adapter/status-map"
import { NowpaymentsAdapter } from "./adapter"
import { liveNowpaymentsOptions } from "./live-options"

type NowpaymentsProviderOptions = Record<string, unknown>

const WEBHOOK_EVENT_TO_ACTION: Record<string, WebhookActionResult["action"]> = {
  "payment.captured": "captured",
  "payment.failed": "failed",
  "payment.pending": "not_supported",
  "payment.refunded": "not_supported",
}

export class NowpaymentsPaymentProviderService extends AbstractPaymentProvider<NowpaymentsProviderOptions> {
  static identifier = "nowpayments"

  private readonly adapter: NowpaymentsAdapter
  private readonly logger: Pick<Logger, "info" | "warn" | "error"> | Console
  private readonly logPrefix: string

  constructor(
    container: Record<string, unknown>,
    options?: NowpaymentsProviderOptions
  ) {
    super(container, options)
    this.logger = (container.logger as Logger | undefined) ?? console
    const channel =
      typeof options?.channel === "string" ? options.channel : undefined
    this.logPrefix = channel
      ? `[payment:nowpayments:${channel}]`
      : "[payment:nowpayments]"
    this.adapter = new NowpaymentsAdapter(
      {
        options: options ?? {},
        logger: {
          info: (message: string) => this.logger.info(message),
          warn: (message: string) => this.logger.warn(message),
          error: (message: string) => this.logger.error(message),
        },
      },
      {
        resolveOptions: async () => liveNowpaymentsOptions(options ?? {}),
      }
    )
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const sessionId = input.data?.session_id
    if (typeof sessionId !== "string" || !sessionId) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "NOWPayments provider requires session_id in the session data."
      )
    }

    const intent = await this.run("initiate", () =>
      this.adapter.initiate({
        currency_code: input.currency_code,
        amount: Number(input.amount),
        context: { ...input.context, session_id: sessionId },
      })
    )

    return {
      id: intent.id,
      status: sessionStatusFromChannel[intent.status],
      data: { ...intent.data, session_id: sessionId },
    }
  }

  async authorizePayment(
    input: AuthorizePaymentInput
  ): Promise<AuthorizePaymentOutput> {
    const result = await this.run(
      "authorize",
      () =>
        this.adapter.authorize({
          data: input.data ?? {},
          currency_code: this.currencyOf(input.data),
          amount: this.amountOf(input.data),
          context: input.context,
        }),
      MedusaError.Types.PAYMENT_AUTHORIZATION_ERROR
    )

    return {
      status: sessionStatusFromChannel[result.status],
      data: { ...result.data, session_id: input.data?.session_id },
    }
  }

  async capturePayment(
    input: CapturePaymentInput
  ): Promise<CapturePaymentOutput> {
    const result = await this.run(
      "capture",
      () =>
        this.adapter.capture({
          data: input.data ?? {},
          currency_code: this.currencyOf(input.data),
          amount: this.amountOf(input.data),
        }),
      MedusaError.Types.NOT_ALLOWED
    )
    return { data: result.data }
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const result = await this.run(
      "refund",
      () =>
        this.adapter.refund(
          {
            data: input.data ?? {},
            currency_code: this.currencyOf(input.data),
            amount: this.amountOf(input.data),
          },
          input.amount !== undefined ? Number(input.amount) : undefined
        ),
      MedusaError.Types.NOT_ALLOWED
    )
    return { data: result.data }
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    const result = await this.run(
      "cancel",
      () =>
        this.adapter.cancel({
          data: input.data ?? {},
          currency_code: this.currencyOf(input.data),
          amount: this.amountOf(input.data),
          context: input.context,
        }),
      MedusaError.Types.NOT_ALLOWED
    )
    return { data: result.data }
  }

  async getPaymentStatus(
    input: GetPaymentStatusInput
  ): Promise<GetPaymentStatusOutput> {
    const status = await this.run("getStatus", () =>
      this.adapter.getStatus({
        data: input.data ?? {},
        currency_code: this.currencyOf(input.data),
        amount: this.amountOf(input.data),
        context: input.context,
      })
    )
    return { status: sessionStatusFromChannel[status] }
  }

  async retrievePayment(
    input: RetrievePaymentInput
  ): Promise<RetrievePaymentOutput> {
    const intent = await this.run("retrieve", () =>
      this.adapter.retrieve({
        data: input.data ?? {},
        currency_code: this.currencyOf(input.data),
        amount: this.amountOf(input.data),
        context: input.context,
      })
    )
    return { data: intent.data }
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const result = await this.run(
      "update",
      () =>
        this.adapter.update({
          data: input.data ?? {},
          currency_code: input.currency_code,
          amount: Number(input.amount),
          context: input.context,
        }),
      MedusaError.Types.NOT_ALLOWED
    )
    return {
      status: sessionStatusFromChannel[result.status],
      data: { ...result.data, session_id: input.data?.session_id },
    }
  }

  async deletePayment(_input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data: {} }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const rawBody =
      typeof payload.rawData === "string"
        ? payload.rawData
        : Buffer.isBuffer(payload.rawData)
          ? payload.rawData.toString("utf-8")
          : ""

    const verified = await this.run("verifyWebhook", () =>
      this.adapter.verifyWebhook(
        (payload.headers ?? {}) as Record<string, unknown>,
        rawBody
      )
    )
    if (!verified) {
      this.logger.warn(
        `${this.logPrefix} webhook signature verification failed; ignoring event`
      )
      return { action: "not_supported" }
    }

    let event
    try {
      event = await this.adapter.parseWebhookEvent(payload.data ?? {})
    } catch (error) {
      this.logger.error(
        `${this.logPrefix} could not parse webhook event: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
      return { action: "failed", data: { session_id: "", amount: 0 } }
    }

    const action = WEBHOOK_EVENT_TO_ACTION[event.event] ?? "not_supported"

    this.logger.info(
      `${this.logPrefix} webhook ${event.event} -> action "${action}" (session ${event.session_id})`
    )

    return {
      action,
      data: {
        session_id: event.session_id ?? "",
        amount: (event.payload.amount as number | undefined) ?? 0,
      },
    }
  }

  private async run<T>(
    operation: string,
    fn: () => Promise<T>,
    errorType: MedusaError["type"] = MedusaError.Types.UNEXPECTED_STATE
  ): Promise<T> {
    try {
      return await fn()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger.error(`${this.logPrefix} ${operation} failed: ${message}`)
      if (error instanceof MedusaError) {
        throw error
      }
      throw new MedusaError(
        errorType,
        `NOWPayments ${operation} failed: ${message}`
      )
    }
  }

  private currencyOf(data?: Record<string, unknown>): string {
    return typeof data?.currency === "string" ? data.currency : "eur"
  }

  private amountOf(data?: Record<string, unknown>): number {
    return typeof data?.amount === "number" ? data.amount : 0
  }
}

export default ModuleProvider(Modules.PAYMENT, {
  services: [NowpaymentsPaymentProviderService],
})
