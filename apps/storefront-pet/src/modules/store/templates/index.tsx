import { Suspense } from "react"

import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { OptionValueIds } from "@lib/util/product-option-filters"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"

import PaginatedProducts from "./paginated-products"

const StoreTemplate = async ({
  sortBy,
  page,
  countryCode,
  optionValueIds,
  priceRanges,
}: {
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
  priceRanges?: string[]
}) => {
  const t = await getT()
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  return (
    <div data-testid="category-container">
      <div className="content-container py-10 small:py-14">
        <h1
          className="font-display text-3xl font-medium tracking-tight text-ink small:text-4xl"
          data-testid="store-page-title"
        >
          {t("store.storePage.heading")}
        </h1>
        <p className="mt-3 max-w-xl text-[15px] leading-6 text-ink-soft">
          {t("store.storePage.subheading", { brand: BRAND_NAME })}
        </p>
      </div>
      <div className="content-container flex flex-col small:flex-row small:items-start pb-16">
        <RefinementList sortBy={sort} />
        <div className="w-full">
          <Suspense fallback={<SkeletonProductGrid />}>
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              countryCode={countryCode}
              optionValueIds={optionValueIds}
              priceRanges={priceRanges}
            />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

export default StoreTemplate
