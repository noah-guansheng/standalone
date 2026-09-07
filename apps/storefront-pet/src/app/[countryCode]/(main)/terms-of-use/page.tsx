import { Metadata } from "next"

import {
  BRAND_NAME,
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_NAME,
} from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import ProseLayout from "@modules/common/components/prose-layout"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/terms-of-use`

  return {
    title: t("pages.termsOfUse.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.termsOfUse.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function TermsOfUsePage() {
  const t = await getT()
  const messages = await getServerMessages()
  const terms = messages.pages.termsOfUse

  return (
    <ProseLayout
      title={terms.title}
      lead={t("pages.termsOfUse.lead", { brand: BRAND_NAME })}
      updatedLabel={terms.lastUpdated}
    >
      <h2>{terms.eligibilityTitle}</h2>
      <p>{terms.eligibilityBody}</p>
      <h2>{terms.ordersTitle}</h2>
      <p>{terms.ordersBody}</p>
      <h2>{terms.shippingTitle}</h2>
      <p>{terms.shippingBody}</p>
      <h2>{terms.returnsTitle}</h2>
      <p>{terms.returnsBody}</p>
      <h2>{terms.accountsTitle}</h2>
      <p>{terms.accountsBody}</p>
      <h2>{terms.contentTitle}</h2>
      <p>{t("pages.termsOfUse.contentBody", { brand: BRAND_NAME })}</p>
      <h2>{terms.liabilityTitle}</h2>
      <p>{t("pages.termsOfUse.liabilityBody", { brand: BRAND_NAME })}</p>
      <h2>{terms.lawTitle}</h2>
      <p>{terms.lawBody}</p>
      <h2>{terms.entityTitle}</h2>
      <p>
        {t("pages.termsOfUse.entityBody", {
          legalEntityName: LEGAL_ENTITY_NAME,
          legalEntityAddress: LEGAL_ENTITY_ADDRESS,
        })}
      </p>
      <h2>{terms.contactTitle}</h2>
      <p>{terms.contactBody}</p>
    </ProseLayout>
  )
}
