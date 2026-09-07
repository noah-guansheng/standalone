import { Metadata } from "next"

import { BILLING_DESCRIPTOR, BRAND_NAME } from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import { buildFaqPage } from "@lib/seo/json-ld"
import Container from "@modules/common/components/design-system/container"
import JsonLd from "@modules/common/components/json-ld"
import FaqAccordion from "@modules/static/components/faq-accordion"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/faq`

  return {
    title: t("pages.faq.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.faq.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function FaqPage() {
  const t = await getT()
  const messages = await getServerMessages()

  const faqItems = messages.pages.faq.items.map((item) => ({
    question: item.question,
    answer: item.answer.replace("{billingDescriptor}", BILLING_DESCRIPTOR),
  }))

  return (
    <div className="bg-surface">
      <JsonLd data={buildFaqPage(faqItems)} />
      <Container className="py-16 small:py-24">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
            {t("pages.faq.heading")}
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-ink-soft">
            {t("pages.faq.subheading")}
          </p>
        </div>
        <div className="mt-10 max-w-2xl">
          <FaqAccordion items={faqItems} />
        </div>
      </Container>
    </div>
  )
}
