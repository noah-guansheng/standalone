import Button from "@modules/common/components/design-system/button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getT } from "@lib/i18n/server"

const SignInPrompt = async () => {
  const t = await getT()

  return (
    <div className="flex flex-col gap-y-2 rounded-card bg-surface-subtle px-5 py-4 small:flex-row small:items-center small:justify-between">
      <div>
        <h2 className="font-display text-base font-medium text-ink">
          {t("cart.signInPrompt.title")}
        </h2>
        <p className="mt-1 text-sm text-ink-soft">
          {t("cart.signInPrompt.description")}
        </p>
      </div>
      <div className="shrink-0">
        <LocalizedClientLink href="/account">
          <Button variant="secondary" data-testid="sign-in-button">
            {t("cart.signInPrompt.button")}
          </Button>
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default SignInPrompt
