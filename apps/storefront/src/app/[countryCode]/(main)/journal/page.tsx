import { Metadata } from "next"

import { BRAND_NAME } from "@lib/brand"
import { listJournalStories } from "@lib/data/journal"
import { getT } from "@lib/i18n/server"
import JournalListTemplate from "@modules/journal/templates/journal-list"

export const dynamic = "force-dynamic"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/journal`

  return {
    title: t("pages.journal.metaTitle", { brand: BRAND_NAME }),
    description: t("pages.journal.metaDescription", { brand: BRAND_NAME }),
    alternates: { canonical: path },
    openGraph: { url: path },
  }
}

export default async function JournalPage() {
  const { stories } = await listJournalStories({ limit: 50 })
  return <JournalListTemplate stories={stories} />
}
