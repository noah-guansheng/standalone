import { ChannelError } from "../_adapter/types"

export const NOWPAYMENTS_LIVE_API = "https://api.nowpayments.io/v1"
export const NOWPAYMENTS_SANDBOX_API = "https://api-sandbox.nowpayments.io/v1"

export interface NowpaymentsInvoiceRequest {
  price_amount: number
  price_currency: string
  order_id: string
  order_description?: string
  ipn_callback_url?: string
  success_url?: string
  cancel_url?: string
  is_fixed_rate?: boolean
}

export interface NowpaymentsInvoice {
  id: string
  invoice_url: string
  order_id?: string
  price_amount?: number
  price_currency?: string
}

export interface NowpaymentsPayment {
  payment_id: string
  payment_status: string
  invoice_id?: string | number | null
  order_id?: string | null
  price_amount?: number
  price_currency?: string
  pay_currency?: string
  actually_paid?: number
}

export interface NowpaymentsHttpClient {
  createInvoice(body: NowpaymentsInvoiceRequest): Promise<NowpaymentsInvoice>
  getPayment(paymentId: string): Promise<NowpaymentsPayment>
}

type FetchLike = (
  input: string,
  init?: {
    method?: string
    headers?: Record<string, string>
    body?: string
  }
) => Promise<{
  ok: boolean
  status: number
  text: () => Promise<string>
}>

export interface NowpaymentsClientOptions {
  apiKey: string
  sandbox?: boolean
  fetchImpl?: FetchLike
}

function asString(value: unknown): string | undefined {
  if (typeof value === "string" && value) {
    return value
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }
  return undefined
}

function parseInvoice(payload: Record<string, unknown>): NowpaymentsInvoice {
  const id = asString(payload.id)
  const invoiceUrl = asString(payload.invoice_url)
  if (!id || !invoiceUrl) {
    throw new ChannelError(
      "NOWPayments invoice response is missing id or invoice_url."
    )
  }
  return {
    id,
    invoice_url: invoiceUrl,
    order_id: asString(payload.order_id),
    price_amount:
      typeof payload.price_amount === "number" ? payload.price_amount : undefined,
    price_currency: asString(payload.price_currency),
  }
}

function parsePayment(payload: Record<string, unknown>): NowpaymentsPayment {
  const paymentId = asString(payload.payment_id ?? payload.id)
  const paymentStatus = asString(payload.payment_status)
  if (!paymentId || !paymentStatus) {
    throw new ChannelError(
      "NOWPayments payment response is missing payment_id or payment_status."
    )
  }
  return {
    payment_id: paymentId,
    payment_status: paymentStatus,
    invoice_id: (payload.invoice_id as string | number | null) ?? null,
    order_id: asString(payload.order_id) ?? null,
    price_amount:
      typeof payload.price_amount === "number" ? payload.price_amount : undefined,
    price_currency: asString(payload.price_currency),
    pay_currency: asString(payload.pay_currency),
    actually_paid:
      typeof payload.actually_paid === "number" ? payload.actually_paid : undefined,
  }
}

export class NowpaymentsClient implements NowpaymentsHttpClient {
  private readonly apiKey: string
  private readonly baseUrl: string
  private readonly fetchImpl: FetchLike

  constructor(options: NowpaymentsClientOptions) {
    this.apiKey = options.apiKey
    this.baseUrl = options.sandbox
      ? NOWPAYMENTS_SANDBOX_API
      : NOWPAYMENTS_LIVE_API
    this.fetchImpl = options.fetchImpl ?? (globalThis.fetch as FetchLike)
  }

  async createInvoice(
    body: NowpaymentsInvoiceRequest
  ): Promise<NowpaymentsInvoice> {
    const payload = await this.request("POST", "/invoice", {
      ...body,
    } as Record<string, unknown>)
    return parseInvoice(payload)
  }

  async getPayment(paymentId: string): Promise<NowpaymentsPayment> {
    const payload = await this.request("GET", `/payment/${encodeURIComponent(paymentId)}`)
    return parsePayment(payload)
  }

  private async request(
    method: "GET" | "POST",
    path: string,
    body?: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    const response = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const text = await response.text()
    let parsed: unknown = {}
    if (text) {
      try {
        parsed = JSON.parse(text)
      } catch {
        throw new ChannelError(
          `NOWPayments returned a non-JSON response (${response.status}).`
        )
      }
    }
    if (!response.ok) {
      const message =
        parsed &&
        typeof parsed === "object" &&
        "message" in parsed &&
        typeof (parsed as { message: unknown }).message === "string"
          ? (parsed as { message: string }).message
          : `HTTP ${response.status}`
      throw new ChannelError(`NOWPayments request failed: ${message}`)
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new ChannelError("NOWPayments returned an unexpected payload.")
    }
    return parsed as Record<string, unknown>
  }
}
