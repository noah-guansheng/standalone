import { notFound } from "next/navigation"
import { Suspense } from "react"

import InteractiveLink from "@modules/common/components/interactive-link"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import RefinementList from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import JsonLd from "@modules/common/components/json-ld"
import { listCategories } from "@lib/data/categories"
import { buildBreadcrumbs } from "@lib/seo/json-ld"
import { categoryAndDescendantIds } from "@lib/util/category-ids"
import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"

export default async function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
  priceRanges,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
  priceRanges?: string[]
}) {
  const pageNumber = page ? parseInt(page) : 1
  const sort = sortBy || "created_at"

  if (!category || !countryCode) notFound()

  const allCategories = await listCategories()
  const categoryIds = categoryAndDescendantIds(category, allCategories)

  const parents = [] as HttpTypes.StoreProductCategory[]

  const getParents = (category: HttpTypes.StoreProductCategory) => {
    if (category.parent_category) {
      parents.push(category.parent_category)
      getParents(category.parent_category)
    }
  }

  getParents(category)

  const breadcrumbJsonLd = buildBreadcrumbs([
    { name: "Home", path: `/${countryCode}` },
    ...parents.reverse().map((parent) => ({
      name: parent.name ?? "",
      path: `/${countryCode}/categories/${parent.handle}`,
    })),
    { name: category.name ?? "", path: `/${countryCode}/categories/${category.handle}` },
  ])

  return (
    <div data-testid="category-container">
      <JsonLd data={breadcrumbJsonLd} />
      <div className="content-container py-10 small:py-14">
        <div className="flex flex-row flex-wrap items-baseline gap-x-3 gap-y-1 font-display">
          {parents.map((parent) => (
            <span key={parent.id} className="text-lg text-ink-faint">
              <LocalizedClientLink
                className="transition-colors hover:text-ink"
                href={`/categories/${parent.handle}`}
                data-testid="sort-by-link"
              >
                {parent.name}
              </LocalizedClientLink>
              <span className="ml-3" aria-hidden="true">
                /
              </span>
            </span>
          ))}
          <h1
            className="font-display text-3xl font-medium tracking-tight text-ink small:text-4xl"
            data-testid="category-page-title"
          >
            {category.name}
          </h1>
        </div>
        {category.description && (
          <p className="mt-3 max-w-xl text-[15px] leading-6 text-ink-soft">
            {category.description}
          </p>
        )}
        {category.category_children &&
        category.category_children.length > 0 ? (
          <div className="mt-5 flex flex-wrap gap-2">
            {category.category_children.map((c) => (
              <InteractiveLink key={c.id} href={`/categories/${c.handle}`}>
                {c.name}
              </InteractiveLink>
            ))}
          </div>
        ) : null}
      </div>
      <div className="content-container flex flex-col small:flex-row small:items-start pb-16">
        <RefinementList
          sortBy={sort}
          data-testid="sort-by-container"
          hideOptionsPicker
        />
        <div className="w-full">
          <Suspense
            fallback={
              <SkeletonProductGrid
                numberOfProducts={category.products?.length ?? 8}
              />
            }
          >
            <PaginatedProducts
              sortBy={sort}
              page={pageNumber}
              categoryId={category.id}
              categoryIds={categoryIds}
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
