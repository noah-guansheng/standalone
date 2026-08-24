/**
 * Mock payment provider: Medusa glue for {@link MockGatewayAdapter}.
 *
 * THIS IS THE TEMPLATE for adding a real channel. The class only translates
 * between Medusa's `AbstractPaymentProvider` interface and the channel
 * adapter contract (`providers/_adapter/types.ts`); every gateway detail
 * lives in the adapter (`providers/mock/adapter.ts`).
 *
 * To add a real channel (e.g. Asiabill), copy `providers/mock/` to
 * `providers/asiabill/` and follow `providers/_adapter/README.md`.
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
import { MockGatewayAdapter } from "./adapter"

type MockProviderOptions = Record<string, unknown>

/**
 * Maps mock gateway webhook events to Medusa webhook actions. `captured`
 * corresponds to `PaymentActions.SUCCESSFUL` and drives the capture flow.
 */
const WEBHOOK_EVENT_TO_ACTION: Record<string, WebhookActionResult["action"]> = {
  "payment.authorized": "authorized",
  "payment.captured": "captured",
  "payment.cancelled": "canceled",
  "payment.failed": "failed",
}

class MockPaymentProviderService extends AbstractPaymentProvider<MockProviderOptions> {
  static identifier = "mock"

  private readonly adapter: MockGatewayAdapter
  private readonly logger: Pick<Logger, "info" | "warn" | "error"> | Console

  constructor(container: Record<string, unknown>, options?: MockProviderOptions) {
    super(container, options)
    this.logger = (container.logger as Logger | undefined) ?? console
    this.adapter = new MockGatewayAdapter({
      options: options ?? {},
      logger: {
        info: (message: string) => this.logger.info(message),
        warn: (message: string) => this.logger.warn(message),
        error: (message: string) => this.logger.error(message),
      },
    })
  }

  async initiatePayment(
    input: InitiatePaymentInput
  ): Promise<InitiatePaymentOutput> {
    const sessionId = input.data?.session_id
    if (typeof sessionId !== "string" || !sessionId) {
      // Medusa injects `session_id`; without it webhook correlation is
      // impossible, so fail fast with a clear, loggable error.
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Mock payment provider requires session_id in the session data."
      )
    }

    const intent = await this.run("initiate", () =>
      this.adapter.initiate({
        currency_code: input.currency_code,
        amount: Number(input.amount),
        context: input.context,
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
    // The mock gateway holds no external state to delete; a real channel
    // voids/closes the gateway-side object here.
    return { data: {} }
  }

  /**
   * Entry point for `/hooks/payment/:provider`. Verifies the signature,
   * parses the event, and maps it to a Medusa action. Returning
   * `not_supported` / `failed` prevents the payment workflow from acting on
   * the event (see the `payment-webhook` subscriber).
   */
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
        "[payment:mock] webhook signature verification failed; ignoring event"
      )
      return { action: "not_supported" }
    }

    let event
    try {
      event = await this.adapter.parseWebhookEvent(payload.data ?? {})
    } catch (error) {
      this.logger.error(
        `[payment:mock] could not parse webhook event: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
      // `failed` events are ignored by the payment-webhook subscriber, so the
      // data values only need to satisfy the type contract.
      return { action: "failed", data: { session_id: "", amount: 0 } }
    }

    const action = WEBHOOK_EVENT_TO_ACTION[event.event] ?? "not_supported"

    this.logger.info(
      `[payment:mock] webhook ${event.event} -> action "${action}" (session ${event.session_id})`
    )

    return {
      action,
      data: {
        session_id: event.session_id ?? "",
        amount: (event.payload.amount as number | undefined) ?? 0,
      },
    }
  }

  /**
   * Provider errors must surface as payment failures with a clear message in
   * the Store API response. Adapter `ChannelError`s are mapped to a typed
   * `MedusaError` so the error carries the right HTTP status; unexpected
   * errors are logged and wrapped the same way.
   */
  private async run<T>(
    operation: string,
    fn: () => Promise<T>,
    errorType: MedusaError["type"] = MedusaError.Types.UNEXPECTED_STATE
  ): Promise<T> {
    try {
      return await fn()
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger.error(`[payment:mock] ${operation} failed: ${message}`)
      if (error instanceof MedusaError) {
        throw error
      }
      throw new MedusaError(
        errorType,
        `Mock payment ${operation} failed: ${message}`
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
  services: [MockPaymentProviderService],
})
