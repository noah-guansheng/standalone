"use client"

import {
  submitSupportMessage,
  type SupportMessageState,
} from "@lib/data/support"
import { useT } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

const INITIAL: SupportMessageState = { status: "idle" }

export default function ContactForm() {
  const t = useT()
  const [state, formAction, pending] = useActionState(
    submitSupportMessage,
    INITIAL
  )

  if (state.status === "success") {
    return (
      <p
        className="rounded-card border border-hairline bg-surface-subtle px-4 py-3 text-sm text-ink"
        role="status"
        data-testid="contact-form-success"
      >
        {t("pages.contact.formSuccess")}
      </p>
    )
  }

  return (
    <form action={formAction} className="flex flex-col gap-4" data-testid="contact-form">
      <Input
        label={t("pages.contact.formName")}
        name="name"
        required
        autoComplete="name"
      />
      <Input
        label={t("pages.contact.formEmail")}
        name="email"
        type="email"
        required
        autoComplete="email"
      />
      <Input
        label={t("pages.contact.formOrderId")}
        name="order_id"
        autoComplete="off"
      />
      <div className="flex w-full flex-col gap-1.5">
        <label htmlFor="contact-message" className="text-sm font-medium text-ink">
          {t("pages.contact.formMessage")}
          <span className="ml-0.5 text-accent">*</span>
        </label>
        <textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          className="block w-full rounded-input border border-hairline bg-surface-elevated px-4 py-3 text-sm text-ink placeholder:text-ink-faint/80 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
        />
      </div>
      {state.status === "error" ? (
        <p className="text-sm text-error" role="alert">
          {t("pages.contact.formError")}
        </p>
      ) : null}
      <Button type="submit" disabled={pending} data-testid="contact-form-submit">
        {pending ? t("pages.contact.formSending") : t("pages.contact.formSubmit")}
      </Button>
    </form>
  )
}
