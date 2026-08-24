"use client"

import { resetOnboardingState } from "@lib/data/onboarding"
import { useT } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"

const OnboardingCta = ({ orderId }: { orderId: string }) => {
  const t = useT()

  return (
    <div className="w-full max-w-4xl rounded-card bg-surface-subtle">
      <div className="center flex flex-col gap-y-4 p-4 md:items-center">
        <p className="text-xl text-ink">{t("order.onboardingCta.title")}</p>
        <p className="text-sm text-ink-soft">
          {t("order.onboardingCta.description")}
        </p>
        <Button
          className="w-fit"
          size="large"
          onClick={() => resetOnboardingState(orderId)}
        >
          {t("order.onboardingCta.button")}
        </Button>
      </div>
    </div>
  )
}

export default OnboardingCta
