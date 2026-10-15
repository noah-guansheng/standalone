import { Metadata } from "next"

import { BRAND_NAME } from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import Divider from "@modules/common/components/design-system/divider"
import Reveal from "@modules/common/components/design-system/reveal"
import Image from "next/image"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/about`

  return {
    title: t("pages.about.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.about.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function AboutPage() {
  const t = await getT()
  const messages = await getServerMessages()

  return (
    <div className="bg-surface">
      <Container className="py-16 small:py-24">
        <div className="grid items-center gap-10 small:grid-cols-2">
          <Reveal>
            <div className="flex flex-col items-start gap-5">
              <h1 className="font-display text-4xl leading-[1.1] font-medium tracking-tight text-ink">
                {t("pages.about.heading")}
              </h1>
              <p className="max-w-md text-[15px] leading-7 text-ink-soft">
                {t("pages.about.intro", { brand: BRAND_NAME })}
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-surface-subtle">
              <Image
                src="https://d2dvyz9h3vne9m.cloudfront.net/catalog/xandria-about-hero-promo2.png"
                alt={t("pages.about.imageAlt")}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.08}>
          <div className="mt-16 max-w-2xl">
            <p className="text-[15px] leading-7 text-ink-soft">
              {t("pages.about.paragraph1")}
            </p>
            <p className="mt-4 text-[15px] leading-7 text-ink-soft">
              {t("pages.about.paragraph2")}
            </p>
          </div>
        </Reveal>

        <div className="mt-16">
          <Divider />
        </div>

        <div className="mt-12 flex flex-col gap-10">
          {messages.pages.about.values.map((value, index) => (
            <Reveal key={value.title} delay={index * 0.06}>
              <div className="grid gap-3 small:grid-cols-[2fr_3fr] small:gap-8">
                <h2 className="font-display text-lg font-medium text-ink">
                  {value.title}
                </h2>
                <p className="text-sm leading-6 text-ink-soft">{value.copy}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </div>
  )
}
