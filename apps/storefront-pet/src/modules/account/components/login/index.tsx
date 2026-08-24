"use client"

import { login } from "@lib/data/customer"
import { useT } from "@lib/i18n/provider"
import EmailCodeStep from "@modules/account/components/email-code-step"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useParams } from "next/navigation"
import { useActionState, useState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Login = ({ setCurrentView }: Props) => {
  const t = useT()
  const { countryCode } = useParams() as { countryCode: string }
  const [message, formAction] = useActionState(login, null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  if (message?.state === "verification_required") {
    return (
      <EmailCodeStep
        email={message.email || email}
        password={password}
        countryCode={countryCode}
      />
    )
  }

  return (
    <div
      className="flex w-full flex-col items-center"
      data-testid="login-page"
    >
      <h1 className="font-display mb-3 text-2xl font-medium text-ink">
        {t("account.login.heading")}
      </h1>
      <p className="mb-8 text-center text-sm text-ink-soft">
        {t("account.login.description")}
      </p>
      <form className="w-full" action={formAction}>
        <input type="hidden" name="country_code" value={countryCode} />
        <div className="flex w-full flex-col gap-y-4">
          <Input
            label={t("account.login.email")}
            name="email"
            type="email"
            title={t("account.login.validEmailTitle")}
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            data-testid="email-input"
          />
          <Input
            label={t("account.login.password")}
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="login-error-message"
        />
        <SubmitButton data-testid="sign-in-button" className="mt-6 w-full">
          {t("account.login.signIn")}
        </SubmitButton>
      </form>
      <span className="mt-6 text-center text-sm text-ink-soft">
        {t("account.login.notAMember")}{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="font-medium text-accent underline transition-colors hover:text-accent-deep"
          data-testid="register-button"
        >
          {t("account.login.joinUs")}
        </button>
        .
      </span>
    </div>
  )
}

export default Login
