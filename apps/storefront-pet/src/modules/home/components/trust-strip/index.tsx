import { BILLING_DESCRIPTOR, BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { ArchiveBox, EyeSlash, TruckFast } from "@medusajs/icons"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"

/** Trust promises as a single horizontal band (layout family: strip). */
export default async function TrustStrip() {
  const t = await getT()

  const promises = [
    {
      icon: ArchiveBox,
      title: t("home.trustStrip.discreetPackagingTitle"),
      copy: t("home.trustStrip.discreetPackagingBody"),
    },
    {
      icon: EyeSlash,
      title: t("home.trustStrip.privateBillingTitle"),
      copy: t("home.trustStrip.privateBillingBody", {
        brand: BRAND_NAME,
        billingDescriptor: BILLING_DESCRIPTOR,
      }),
    },
    {
      icon: TruckFast,
      title: t("home.trustStrip.trackedDeliveryTitle"),
      copy: t("home.trustStrip.trackedDeliveryBody"),
    },
  ]

  return (
    <section className="bg-surface-subtle">
      <Container className="py-12 small:py-16">
        <Reveal>
          <div className="flex flex-col gap-8 small:flex-row small:items-start small:gap-12">
            {promises.map((promise) => (
              <div key={promise.title} className="flex flex-1 items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-accent-soft text-accent-deep">
                  <promise.icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <h3 className="font-display text-base font-medium text-ink">
                    {promise.title}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-ink-soft">
                    {promise.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
