import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/**
 * Brand narrative in an editorial layout family: a wide media band followed
 * by an offset text grid, distinct from the hero split.
 */
export default async function BrandStory() {
  const t = await getT()

  return (
    <section className="bg-surface">
      <Container className="py-16 small:py-24">
        <Reveal>
          <div className="relative aspect-[21/9] w-full overflow-hidden rounded-card bg-surface-subtle">
            <Image
              src="https://d2dvyz9h3vne9m.cloudfront.net/catalog/xandria-brand-story-promo2.png"
              alt={t("home.brandStory.imageAlt")}
              fill
              sizes="100vw"
              className="object-cover"
            />
          </div>
        </Reveal>
        <div className="mt-10 grid gap-8 small:mt-14 small:grid-cols-[2fr_3fr] small:gap-12">
          <Reveal delay={0.06}>
            <h2 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink">
              {t("home.brandStory.title")}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-col items-start gap-4">
              <p className="text-[15px] leading-7 text-ink-soft">
                {t("home.brandStory.paragraph", { brand: BRAND_NAME })}
              </p>
              <p className="text-[15px] leading-7 text-ink-soft">
                {t("home.brandStory.supportNote")}
              </p>
              <LocalizedClientLink
                href="/about"
                className="inline-flex h-11 items-center justify-center rounded-pill border border-ink/20 bg-surface-elevated px-6 text-[15px] font-medium text-ink transition-all duration-200 motion-safe:hover:-translate-y-px hover:border-ink/40"
              >
                {t("home.brandStory.cta")}
              </LocalizedClientLink>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  )
}
