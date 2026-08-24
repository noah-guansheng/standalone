import { Metadata } from "next"

import { BRAND_NAME } from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import ProseLayout from "@modules/common/components/prose-layout"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/shipping`

  return {
    title: t("pages.shipping.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.shipping.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function ShippingPage() {
  const t = await getT()
  const messages = await getServerMessages()
  const shipping = messages.pages.shipping

  return (
    <ProseLayout
      title={shipping.title}
      lead={t("pages.shipping.lead", { brand: BRAND_NAME })}
      updatedLabel={shipping.lastUpdated}
    >
      <h2>{shipping.whereWeShipTitle}</h2>
      <p>{shipping.whereWeShipBody}</p>

      <h2>{shipping.deliveryTimesTitle}</h2>
      <p>{shipping.deliveryTimesBody}</p>
      <ul>
        {shipping.deliveryTimes.map((entry) => (
          <li key={entry}>{entry}</li>
        ))}
      </ul>
      <p>{shipping.trackingNote}</p>

      <h2>{shipping.discreetPackagingTitle}</h2>
      <p>
        {t("pages.shipping.discreetPackagingBody", { brand: BRAND_NAME })}
      </p>

      <h2>{shipping.costsTitle}</h2>
      <p>{shipping.costsBody}</p>

      <h2>{shipping.issuesTitle}</h2>
      <p>{shipping.issuesBody}</p>
    </ProseLayout>
  )
}
