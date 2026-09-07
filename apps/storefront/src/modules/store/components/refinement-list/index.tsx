"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useCallback, useMemo } from "react"

import {
  OPTION_VALUE_QUERY_KEY,
  parseOptionValueIds,
} from "@lib/util/product-option-filters"
import {
  PRICE_RANGE_QUERY_KEY,
  parsePriceRanges,
} from "@lib/util/price-filters"
import OptionsPicker from "./options-picker"
import PriceRanges from "./price-ranges"
import SortProducts, { SortOptions } from "./sort-products"

type RefinementListProps = {
  sortBy: SortOptions
  search?: boolean
  hideOptionsPicker?: boolean
  "data-testid"?: string
}

const RefinementList = ({
  sortBy,
  hideOptionsPicker = false,
  "data-testid": dataTestId,
}: RefinementListProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateQueryParams = useCallback(
    (updater: (params: URLSearchParams) => void) => {
      const params = new URLSearchParams(searchParams.toString())
      updater(params)

      params.delete("page")

      const queryString = params.toString()
      const currentQuery = searchParams.toString()
      const nextPath = queryString ? `${pathname}?${queryString}` : pathname
      const currentPath = currentQuery
        ? `${pathname}?${currentQuery}`
        : pathname

      if (nextPath !== currentPath) {
        router.push(nextPath)
      }
    },
    [pathname, router, searchParams]
  )

  const setQueryParams = (name: string, value: string) =>
    updateQueryParams((params) => params.set(name, value))

  const selectedOptionValueIds = useMemo(
    () => parseOptionValueIds(searchParams),
    [searchParams]
  )

  const setOptionValueIds = (valueIds: string[]) =>
    updateQueryParams((params) => {
      params.delete(OPTION_VALUE_QUERY_KEY)
      valueIds.forEach((valueId) =>
        params.append(OPTION_VALUE_QUERY_KEY, valueId)
      )
    })

  const selectedPriceRanges = useMemo(
    () => parsePriceRanges(searchParams),
    [searchParams]
  )

  const setPriceRanges = (values: string[]) =>
    updateQueryParams((params) => {
      params.delete(PRICE_RANGE_QUERY_KEY)
      values.forEach((value) => params.append(PRICE_RANGE_QUERY_KEY, value))
    })

  return (
    <aside className="mb-8 flex flex-col py-4 pl-6 small:sticky small:top-24 small:z-10 small:mb-0 small:ml-[1.675rem] small:min-w-[250px] small:self-start small:bg-surface small:px-0 small:pr-3">
      <div className="flex flex-col gap-10 small:max-h-[calc(100vh-6rem)] small:overflow-y-auto small:overscroll-contain">
        <SortProducts
          sortBy={sortBy}
          setQueryParams={setQueryParams}
          data-testid={dataTestId}
        />
        <PriceRanges
          selected={selectedPriceRanges}
          setPriceRanges={setPriceRanges}
        />
        {!hideOptionsPicker && (
          <OptionsPicker
            selectedValueIds={selectedOptionValueIds}
            setOptionValueIds={setOptionValueIds}
          />
        )}
      </div>
    </aside>
  )
}

export default RefinementList
