import { Metadata } from "next"

import { BRAND_NAME, WARRANTY_MONTHS } from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import ProseLayout from "@modules/common/components/prose-layout"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/returns`

  return {
    title: t("pages.returns.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.returns.metaDescription", { brand: BRAND_NAME }),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function ReturnsPage() {
  const t = await getT()
  const messages = await getServerMessages()
  const returns = messages.pages.returns

  return (
    <ProseLayout
      title={returns.title}
      lead={returns.lead}
      updatedLabel={returns.lastUpdated}
    >
      <h2>{returns.windowTitle}</h2>
      <p>{returns.windowBody}</p>

      <h2>{returns.withdrawalTitle}</h2>
      <p>{returns.withdrawalBody}</p>
      <p>{returns.withdrawalException}</p>

      <h2>{returns.hygieneTitle}</h2>
      <p>{returns.hygieneBody}</p>

      <h2>{returns.bundleReturnsTitle}</h2>
      <p>{returns.bundleReturnsBody}</p>

      <h2>{returns.howToTitle}</h2>
      <ol>
        {returns.howToSteps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      <h2>{returns.faultyTitle}</h2>
      <p>
        {t("pages.returns.faultyBody", {
          warrantyMonths: String(WARRANTY_MONTHS),
        })}
      </p>
      <p>{returns.statutoryGuarantee}</p>

      <h2>{returns.refundsTitle}</h2>
      <p>{returns.refundsBody}</p>
    </ProseLayout>
  )
}
