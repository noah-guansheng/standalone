import { Metadata } from "next"

import { BRAND_NAME, SUPPORT_EMAIL } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ContactForm from "@modules/static/components/contact-form"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/contact`

  return {
    title: t("pages.contact.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.contact.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function ContactPage() {
  const t = await getT()

  return (
    <div className="bg-surface">
      <Container className="py-16 small:py-24">
        <div className="grid gap-12 small:grid-cols-2">
          <div>
            <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
              {t("pages.contact.heading")}
            </h1>
            <p className="mt-4 text-[15px] leading-7 text-ink-soft">
              {t("pages.contact.subheading")}
            </p>
            <h2 className="font-display mt-10 text-lg font-medium text-ink">
              {t("pages.contact.hoursTitle")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              {t("pages.contact.hoursBody")}
            </p>
            <h2 className="font-display mt-8 text-lg font-medium text-ink">
              {t("pages.contact.emailTitle")}
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-deep"
              >
                {SUPPORT_EMAIL}
              </a>
            </p>
            <p className="mt-4 text-sm leading-6 text-ink-faint">
              {t("pages.contact.privacyNote")}
            </p>
            <p className="mt-8 text-sm text-ink-soft">
              {t("pages.contact.faqPrompt")}{" "}
              <LocalizedClientLink
                href="/faq"
                className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-deep"
              >
                {t("pages.contact.faqLink")}
              </LocalizedClientLink>
            </p>
          </div>
          <ContactForm />
        </div>
      </Container>
    </div>
  )
}
