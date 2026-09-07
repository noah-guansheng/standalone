import { Metadata } from "next"

import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import { parsePriceRanges } from "@lib/util/price-filters"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import StoreTemplate from "@modules/store/templates"

export const dynamic = "force-dynamic"

export async function generateMetadata(props: Params): Promise<Metadata> {
  const { countryCode } = await props.params
  const t = await getT()
  const path = `/${countryCode}/store`

  return {
    title: t("store.storePage.metaTitle", { brand: BRAND_NAME }),
    description: t("store.storePage.metaDescription"),
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
    },
  }
}

type StorePageSearchParams = Record<string, string | string[] | undefined> & {
  sortBy?: SortOptions
  page?: string
  optionValueIds?: string | string[]
}

type Params = {
  searchParams: Promise<StorePageSearchParams>
  params: Promise<{
    countryCode: string
  }>
}

export default async function StorePage(props: Params) {
  const params = await props.params
  const searchParams = await props.searchParams
  const { sortBy, page } = searchParams
  const optionValueIds = parseOptionValueIds(searchParams)
  const priceRanges = parsePriceRanges(searchParams)

  return (
    <StoreTemplate
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
      priceRanges={priceRanges}
    />
  )
}
