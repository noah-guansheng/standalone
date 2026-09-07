import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"

import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"

import { runtimeEnvAlias } from "../../../../lib/store-settings/runtime"
import { renderEmailTemplate } from "../../templates"

type InjectedDependencies = {
  logger: Logger
}

type ResendProviderOptions = {
  api_key?: string
  from?: string
  channels?: string[]
}

const DEFAULT_FROM = "Xandria <orders@mail.shopxandria.com>"
const RESEND_API_URL = "https://api.resend.com/emails"
const OUTBOX_DIR = path.join(process.cwd(), ".medusa", "email-outbox")

function sanitizeFilename(value: string): string {
  return value.replace(/[^a-zA-Z0-9._@-]+/g, "_").slice(0, 80)
}

class ResendNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "resend"

  private readonly logger_: Pick<Logger, "info" | "warn" | "error"> | Console
  private readonly options_: ResendProviderOptions

  constructor({ logger }: InjectedDependencies, options: ResendProviderOptions) {
    super()
    this.logger_ = logger ?? console
    this.options_ = options ?? {}
  }

  static validateOptions(options: Record<string, unknown>): void {
    // api_key is optional: without it, send() writes HTML to the local outbox
    // so AC4 can be verified without a Resend account.
    if (options.from != null && typeof options.from !== "string") {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Notification provider option `from` must be a string when provided."
      )
    }
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    if (!notification) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "No notification information provided"
      )
    }
    if (!notification.to) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Notification is missing a recipient (`to`)."
      )
    }

    const rendered = notification.content?.html
      ? {
          subject: notification.content.subject ?? "",
          html: notification.content.html,
          text: notification.content.text ?? "",
        }
      : renderEmailTemplate(
          notification.template,
          (notification.data ?? {}) as Record<string, unknown>
        )

    const from =
      notification.from?.trim() ||
      runtimeEnvAlias("RESEND_FROM") ||
      this.options_.from?.trim() ||
      DEFAULT_FROM
    const apiKey =
      runtimeEnvAlias("RESEND_API_KEY") || this.options_.api_key?.trim() || ""

    if (apiKey) {
      return this.sendViaResend({
        apiKey,
        from,
        to: notification.to,
        subject: rendered.subject,
        html: rendered.html,
        text: rendered.text,
        template: notification.template,
      })
    }

    try {
      return await this.writeOutbox({
        to: notification.to,
        template: notification.template,
        subject: rendered.subject,
        html: rendered.html,
      })
    } catch (error) {
      if (error instanceof MedusaError) {
        throw error
      }
      const message = error instanceof Error ? error.message : String(error)
      this.logger_.error(`[notification:resend] outbox write failed: ${message}`)
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Failed to write local email outbox: ${message}`
      )
    }
  }

  private async sendViaResend(input: {
    apiKey: string
    from: string
    to: string
    subject: string
    html: string
    text: string
    template: string
  }): Promise<ProviderSendNotificationResultsDTO> {
    let response: Response
    try {
      response = await fetch(RESEND_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${input.apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: input.from,
          to: [input.to],
          subject: input.subject,
          html: input.html,
          text: input.text,
        }),
        signal: AbortSignal.timeout(15_000),
      })
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      this.logger_.error(`[notification:resend] network error: ${message}`)
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Failed to reach Resend: ${message}`
      )
    }

    const body = (await response.json().catch(() => ({}))) as {
      id?: string
      message?: string
      name?: string
    }
    if (!response.ok || !body.id) {
      const detail = body.message ?? body.name ?? `HTTP ${response.status}`
      this.logger_.error(
        `[notification:resend] send failed for template ${input.template}: ${detail}`
      )
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Failed to send email via Resend: ${detail}`
      )
    }

    this.logger_.info(
      `[notification:resend] sent template ${input.template} (id ${body.id})`
    )
    return { id: body.id }
  }

  private async writeOutbox(input: {
    to: string
    template: string
    subject: string
    html: string
  }): Promise<ProviderSendNotificationResultsDTO> {
    await mkdir(OUTBOX_DIR, { recursive: true })
    const stamp = new Date().toISOString().replace(/[:.]/g, "-")
    const filename = `${stamp}-${sanitizeFilename(input.template)}-${sanitizeFilename(input.to)}.html`
    const filepath = path.join(OUTBOX_DIR, filename)
    const html = `<!-- subject: ${input.subject.replace(/-->/g, "")} -->\n${input.html}`
    await writeFile(filepath, html, "utf8")
    const id = `outbox_${randomUUID()}`
    this.logger_.info(
      `[notification:resend] no RESEND_API_KEY; wrote template ${input.template} to outbox (id ${id})`
    )
    return { id }
  }
}

export default ResendNotificationProviderService
