"use client"

import FilterRadioGroup from "@modules/common/components/filter-radio-group"
import { useT } from "@lib/i18n/provider"

export type SortOptions = "price_asc" | "price_desc" | "created_at"

type SortProductsProps = {
  sortBy: SortOptions
  setQueryParams: (name: string, value: string) => void
  "data-testid"?: string
}

const SortProducts = ({
  "data-testid": dataTestId,
  sortBy,
  setQueryParams,
}: SortProductsProps) => {
  const t = useT()

  const sortOptions = [
    {
      value: "created_at",
      label: t("store.refinement.sortOptions.newestFirst"),
    },
    {
      value: "price_asc",
      label: t("store.refinement.sortOptions.priceLowToHigh"),
    },
    {
      value: "price_desc",
      label: t("store.refinement.sortOptions.priceHighToLow"),
    },
  ]

  const handleChange = (value: string) => {
    setQueryParams("sortBy", value as SortOptions)
  }

  return (
    <FilterRadioGroup
      title={t("store.refinement.sortBy")}
      items={sortOptions}
      value={sortBy}
      handleChange={handleChange}
      data-testid={dataTestId}
    />
  )
}

export default SortProducts
