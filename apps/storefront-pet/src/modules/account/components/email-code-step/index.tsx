"use client"

import { useActionState } from "react"

import {
  confirmVerificationAndLogin,
  resendVerificationCode,
} from "@lib/data/customer"
import { useT } from "@lib/i18n/provider"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"

type Props = {
  email: string
  password: string
  countryCode: string
}

const EmailCodeStep = ({ email, password, countryCode }: Props) => {
  const t = useT()
  const [confirmMessage, confirmAction] = useActionState(
    confirmVerificationAndLogin,
    null
  )
  const [resendMessage, resendAction] = useActionState(
    resendVerificationCode,
    null
  )

  const confirmError =
    confirmMessage?.state === "error" ? confirmMessage.error : null
  const resendError =
    resendMessage?.state === "error" ? resendMessage.error : null

  return (
    <div className="flex w-full flex-col items-center" data-testid="email-code-step">
      <h1 className="font-display mb-3 text-center text-2xl font-medium text-ink">
        {t("account.verifyCode.heading")}
      </h1>
      <p className="mb-8 text-center text-sm text-ink-soft">
        {t("account.verifyCode.descriptionPrefix")}
        <strong className="text-ink">{email}</strong>
        {t("account.verifyCode.descriptionSuffix")}
      </p>
      {resendMessage?.state === "code_sent" && (
        <div
          className="mb-4 w-full rounded-card border border-hairline bg-surface-subtle p-4 text-center text-sm text-ink"
          data-testid="code-resent-message"
        >
          {t("account.verifyCode.resent")}
        </div>
      )}
      <form className="w-full" action={confirmAction}>
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="password" value={password} />
        <input type="hidden" name="country_code" value={countryCode} />
        <Input
          label={t("account.verifyCode.code")}
          name="code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          required
          autoFocus
          data-testid="email-code-input"
        />
        <ErrorMessage error={confirmError} data-testid="email-code-error" />
        <SubmitButton className="mt-6 w-full" data-testid="verify-code-button">
          {t("account.verifyCode.confirm")}
        </SubmitButton>
      </form>
      <form className="mt-4" action={resendAction}>
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          className="text-sm font-medium text-accent underline transition-colors hover:text-accent-deep"
          data-testid="resend-code-button"
        >
          {t("account.verifyCode.resend")}
        </button>
      </form>
      {resendError && (
        <ErrorMessage error={resendError} data-testid="resend-code-error" />
      )}
    </div>
  )
}

export default EmailCodeStep
