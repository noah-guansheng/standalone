import { Button, Container, Text } from "@modules/common/components/ui"
import { getT } from "@lib/i18n/server"
import { cookies as nextCookies } from "next/headers"

async function ProductOnboardingCta() {
  const cookies = await nextCookies()
  const t = await getT()

  const isOnboarding = cookies.get("_medusa_onboarding")?.value === "true"

  if (!isOnboarding) {
    return null
  }

  return (
    <Container className="max-w-4xl h-full bg-surface-subtle w-full p-8">
      <div className="flex flex-col gap-y-4 center">
        <Text className="text-ink text-xl">
          {t("product.onboardingCta.title")}
        </Text>
        <Text className="text-ink-soft text-small-regular">
          {t("product.onboardingCta.description")}
        </Text>
        <a href="http://localhost:7001/a/orders?onboarding_step=create_order_nextjs">
          <Button className="w-full">{t("product.onboardingCta.button")}</Button>
        </a>
      </div>
    </Container>
  )
}

export default ProductOnboardingCta
