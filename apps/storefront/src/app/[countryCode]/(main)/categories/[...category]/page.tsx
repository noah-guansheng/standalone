import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle, listCategories } from "@lib/data/categories"
import { listRegions } from "@lib/data/regions"
import { BRAND_NAME } from "@lib/brand"
import { getServerMessages, getT } from "@lib/i18n/server"
import { HttpTypes, StoreRegion } from "@medusajs/types"
import CategoryTemplate from "@modules/categories/templates"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import { parseOptionValueIds } from "@lib/util/product-option-filters"
import { parsePriceRanges } from "@lib/util/price-filters"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
  searchParams: Promise<
    Record<string, string | string[] | undefined> & {
      sortBy?: SortOptions
      page?: string
      optionValueIds?: string | string[]
    }
  >
}

export const dynamic = "force-dynamic"

export async function generateStaticParams() {
  const product_categories = await listCategories()

  if (!product_categories) {
    return []
  }

  const countryCodes = await listRegions().then((regions: StoreRegion[]) =>
    regions?.map((r) => r.countries?.map((c) => c.iso_2)).flat()
  )

  const categoryHandles = product_categories.map(
    (category: HttpTypes.StoreProductCategory) => category.handle
  )

  const staticParams = countryCodes
    ?.map((countryCode: string | undefined) =>
      categoryHandles.map((handle: string) => ({
        countryCode,
        category: [handle],
      }))
    )
    .flat()

  return staticParams
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  try {
    const productCategory = await getCategoryByHandle(params.category)
    if (!productCategory) {
      notFound()
    }

    const t = await getT()
    const messages = await getServerMessages()
    const handle = (
      productCategory.handle ||
      params.category[params.category.length - 1] ||
      ""
    ).toLowerCase()
    const fromHandleTemplate =
      messages.store.categoryPage.metaByHandle?.[
        handle as keyof typeof messages.store.categoryPage.metaByHandle
      ]
    const fromHandle = fromHandleTemplate
      ? fromHandleTemplate.replace(/\{brand\}/g, BRAND_NAME)
      : ""
    const categoryDescription = productCategory.description?.trim()
    const description =
      fromHandle ||
      categoryDescription ||
      t("store.categoryPage.metaDescriptionFallback", {
        name: productCategory.name,
        brand: BRAND_NAME,
      })

    const path = `/${params.countryCode}/categories/${params.category.join("/")}`

    return {
      title: t("store.categoryPage.metaTitle", {
        name: productCategory.name,
        brand: BRAND_NAME,
      }),
      description,
      alternates: {
        canonical: path,
      },
      openGraph: {
        url: path,
      },
    }
  } catch {
    notFound()
  }
}

export default async function CategoryPage(props: Props) {
  const searchParams = await props.searchParams
  const params = await props.params
  const { sortBy, page } = searchParams
  const optionValueIds = parseOptionValueIds(searchParams)
  const priceRanges = parsePriceRanges(searchParams)

  const productCategory = await getCategoryByHandle(params.category)

  if (!productCategory) {
    notFound()
  }

  return (
    <CategoryTemplate
      category={productCategory}
      sortBy={sortBy}
      page={page}
      countryCode={params.countryCode}
      optionValueIds={optionValueIds}
      priceRanges={priceRanges}
    />
  )
}
