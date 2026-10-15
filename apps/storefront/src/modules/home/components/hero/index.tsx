import { getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/**
 * Hero per design-system-brief hard rules: title fits two lines, subtitle
 * stays under 20 words, CTAs visible without scrolling, top padding capped
 * at pt-24, and at most four text elements.
 */
export default async function Hero() {
  const t = await getT()

  return (
    <section className="bg-surface">
      <Container className="grid items-center gap-10 pt-16 pb-16 small:grid-cols-2 small:pt-24 small:pb-24">
        <Reveal>
          <div className="flex flex-col items-start gap-6">
            <h1 className="font-display text-4xl leading-[1.1] font-medium tracking-tight text-ink small:text-5xl">
              {t("home.hero.heading")}
            </h1>
            <p className="max-w-md text-[15px] leading-7 text-ink-soft">
              {t("home.hero.description")}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <LocalizedClientLink
                href="/store"
                className="inline-flex h-12 items-center justify-center rounded-pill bg-accent px-8 text-base font-medium text-accent-ink transition-all duration-200 motion-safe:hover:-translate-y-px hover:bg-accent-deep"
                data-testid="hero-shop-cta"
              >
                {t("home.hero.shopCta")}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/about"
                className="inline-flex h-12 items-center justify-center rounded-pill border border-ink/20 bg-surface-elevated px-8 text-base font-medium text-ink transition-all duration-200 motion-safe:hover:-translate-y-px hover:border-ink/40"
                data-testid="hero-about-cta"
              >
                {t("home.hero.storyCta")}
              </LocalizedClientLink>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-surface-subtle">
            <Image
              src="https://d2dvyz9h3vne9m.cloudfront.net/catalog/xandria-hero-home-batch1.png"
              alt="A calm, softly lit arrangement of wellness essentials"
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
