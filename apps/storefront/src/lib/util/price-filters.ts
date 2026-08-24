/**
 * Price range filtering for the listing pages.
 *
 * Ranges are expressed in major currency units and compared against the
 * cheapest calculated price of each product. The Medusa v2 Store API returns
 * `calculated_amount` already in major units (10 => €10.00, matching what
 * `convertToLocale` renders). Labels stay currency-agnostic on purpose.
 */
export const PRICE_RANGE_QUERY_KEY = "priceRanges"

export type PriceRange = {
  value: string
  label: string
  min: number
  max: number | null
}

export const PRICE_RANGES: PriceRange[] = [
  { value: "under_25", label: "Under 25", min: 0, max: 25 },
  { value: "25_to_50", label: "25 to 50", min: 25, max: 50 },
  { value: "50_to_100", label: "50 to 100", min: 50, max: 100 },
  { value: "over_100", label: "Over 100", min: 100, max: null },
]

export const parsePriceRanges = (
  searchParams: URLSearchParams | Record<string, string | string[] | undefined>
): string[] => {
  if (typeof (searchParams as URLSearchParams).getAll === "function") {
    const values = (searchParams as URLSearchParams).getAll(
      PRICE_RANGE_QUERY_KEY
    )
    return Array.from(new Set(values.filter(Boolean)))
  }

  const paramValue = (
    searchParams as Record<string, string | string[] | undefined>
  )[PRICE_RANGE_QUERY_KEY]

  if (Array.isArray(paramValue)) {
    return Array.from(new Set(paramValue.filter(Boolean)))
  }

  if (typeof paramValue === "string" && paramValue.length > 0) {
    return paramValue.split(",").filter(Boolean)
  }

  return []
}

type VariantWithOptionalPrice = {
  calculated_price?: { calculated_amount?: number | null }
}[]

/** Cheapest calculated price of a product in major units, or null. */
export const cheapestMajorPrice = (
  variants?: VariantWithOptionalPrice
): number | null => {
  const amounts = (variants ?? [])
    .map((v) => v.calculated_price?.calculated_amount)
    .filter((amount): amount is number => typeof amount === "number")

  if (!amounts.length) {
    return null
  }

  // calculated_amount is already in major units (10 => €10.00).
  return Math.min(...amounts)
}

export const productMatchesPriceRanges = (
  variants: VariantWithOptionalPrice | undefined,
  selected: string[]
): boolean => {
  if (!selected.length) {
    return true
  }

  const price = cheapestMajorPrice(variants)

  if (price === null) {
    return false
  }

  return selected.some((value) => {
    const range = PRICE_RANGES.find((r) => r.value === value)
    if (!range) {
      return false
    }

    const aboveMin = price >= range.min
    const belowMax = range.max === null ? true : price < range.max
    return aboveMin && belowMax
  })
}
