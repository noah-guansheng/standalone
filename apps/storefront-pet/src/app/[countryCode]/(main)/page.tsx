import { Metadata } from "next"

import { BRAND_NAME, FEATURED_COLLECTION_HANDLE } from "@lib/brand"
import { listCategories } from "@lib/data/categories"
import { listCollections } from "@lib/data/collections"
import { getRegion } from "@lib/data/regions"
import { getT } from "@lib/i18n/server"
import Bestsellers from "@modules/home/components/bestsellers"
import BrandStory from "@modules/home/components/brand-story"
import FeaturedCategories from "@modules/home/components/featured-categories"
import Hero from "@modules/home/components/hero"
import HomeJournal from "@modules/home/components/journal"
import TrustStrip from "@modules/home/components/trust-strip"

export const dynamic = "force-dynamic"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}`

  return {
    title: t("home.metaTitle", { brand: BRAND_NAME }),
    description: t("home.metaDescription"),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  const [categories, collectionsResult] = await Promise.all([
    listCategories().catch(() => null),
    listCollections({ fields: "id, handle, title" }).catch(() => null),
  ])

  const topCategories = (categories ?? [])
    .filter((c) => !c.parent_category_id && c.name)
    .slice(0, 4)

  const collections = collectionsResult?.collections ?? []
  const bestsellerCollection =
    collections.find((c) => c.handle === FEATURED_COLLECTION_HANDLE) ??
    collections[0]

  return (
    <div className="bg-surface">
      <Hero />
      <FeaturedCategories categories={topCategories} />
      {region ? (
        <Bestsellers region={region} collection={bestsellerCollection} />
      ) : null}
      <HomeJournal />
      <TrustStrip />
      <BrandStory />
    </div>
  )
}
