"use client"

import { BRAND_NAME } from "@lib/brand"
import { signup } from "@lib/data/customer"
import { useT } from "@lib/i18n/provider"
import EmailCodeStep from "@modules/account/components/email-code-step"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useParams } from "next/navigation"
import { useActionState, useState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const t = useT()
  const { countryCode } = useParams() as { countryCode: string }
  const [message, formAction] = useActionState(signup, null)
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
      data-testid="register-page"
    >
      <h1 className="font-display mb-3 text-center text-2xl font-medium text-ink">
        {t("account.register.heading")}
      </h1>
      <p className="mb-6 text-center text-sm text-ink-soft">
        {t("account.register.description", { brand: BRAND_NAME })}
      </p>
      <form className="flex w-full flex-col" action={formAction}>
        <input type="hidden" name="country_code" value={countryCode} />
        <div className="flex w-full flex-col gap-y-4">
          <Input
            label={t("account.register.firstName")}
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label={t("account.register.lastName")}
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label={t("account.register.email")}
            name="email"
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            data-testid="email-input"
          />
          <Input
            label={t("account.register.phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label={t("account.register.password")}
            name="password"
            required
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <span className="mt-6 text-center text-xs text-ink-soft">
          {t("account.register.termsPrefix", { brand: BRAND_NAME })}
          <LocalizedClientLink
            href="/content/privacy-policy"
            className="underline transition-colors hover:text-accent"
          >
            {t("account.register.privacyPolicy")}
          </LocalizedClientLink>
          {t("account.register.termsAnd")}
          <LocalizedClientLink
            href="/content/terms-of-use"
            className="underline transition-colors hover:text-accent"
          >
            {t("account.register.termsOfUse")}
          </LocalizedClientLink>
          {t("account.register.termsSuffix")}
        </span>
        <SubmitButton className="mt-6 w-full" data-testid="register-button">
          {t("account.register.join")}
        </SubmitButton>
      </form>
      <span className="mt-6 text-center text-sm text-ink-soft">
        {t("account.register.alreadyAMember")}{" "}
        <button
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="font-medium text-accent underline transition-colors hover:text-accent-deep"
        >
          {t("account.register.signIn")}
        </button>
        .
      </span>
    </div>
  )
}

export default Register
