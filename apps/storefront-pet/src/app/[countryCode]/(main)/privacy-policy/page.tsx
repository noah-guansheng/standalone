import { Metadata } from "next"

import {
  BILLING_DESCRIPTOR,
  BRAND_NAME,
  LEGAL_ENTITY_ADDRESS,
  LEGAL_ENTITY_NAME,
  SUPPORT_EMAIL,
} from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import ProseLayout from "@modules/common/components/prose-layout"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/privacy-policy`

  return {
    title: t("pages.privacyPolicy.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.privacyPolicy.metaDescription", {
      brand: BRAND_NAME,
    }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function PrivacyPolicyPage() {
  const t = await getT()
  const messages = await getServerMessages()
  const privacy = messages.pages.privacyPolicy

  return (
    <ProseLayout
      title={privacy.title}
      lead={t("pages.privacyPolicy.lead", { brand: BRAND_NAME })}
      updatedLabel={privacy.lastUpdated}
    >
      <h2>{privacy.controllerTitle}</h2>
      <p>
        {t("pages.privacyPolicy.controllerBody", {
          legalEntityName: LEGAL_ENTITY_NAME,
          legalEntityAddress: LEGAL_ENTITY_ADDRESS,
          supportEmail: SUPPORT_EMAIL,
        })}
      </p>

      <h2>{privacy.whatWeCollectTitle}</h2>
      <p>{privacy.whatWeCollectBody}</p>
      <ul>
        {privacy.whatWeCollectItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>{t("pages.privacyPolicy.paymentsNote", { brand: BRAND_NAME })}</p>

      <h2>{privacy.howWeUseTitle}</h2>
      <ul>
        {privacy.howWeUseItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p>{privacy.noSaleNote}</p>

      <h2>{privacy.packagingTitle}</h2>
      <p>{t("pages.privacyPolicy.packagingBody", { brand: BRAND_NAME })}</p>

      <h2>{privacy.billingTitle}</h2>
      <p>
        {t("pages.privacyPolicy.billingBodyPrefix", { brand: BRAND_NAME })}
        <strong>{BILLING_DESCRIPTOR}</strong>
        {privacy.billingBodySuffix}
      </p>

      <h2>{privacy.cookiesTitle}</h2>
      <p>{privacy.cookiesBody}</p>

      <h2>{privacy.retentionTitle}</h2>
      <p>{privacy.retentionBody}</p>

      <h2>{privacy.rightsTitle}</h2>
      <p>{privacy.rightsBody}</p>

      <h2>{privacy.changesTitle}</h2>
      <p>{privacy.changesBody}</p>
    </ProseLayout>
  )
}
