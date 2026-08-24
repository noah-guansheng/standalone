"use client"

import { PRICE_RANGES } from "@lib/util/price-filters"
import { useT } from "@lib/i18n/provider"
import { clx } from "@modules/common/components/ui"

type PriceRangesProps = {
  selected: string[]
  setPriceRanges: (values: string[]) => void
}

const PriceRanges = ({ selected, setPriceRanges }: PriceRangesProps) => {
  const t = useT()

  const toggle = (value: string) => {
    const isSelected = selected.includes(value)
    const next = isSelected
      ? selected.filter((v) => v !== value)
      : [...selected, value]

    setPriceRanges(next)
  }

  return (
    <div className="flex flex-col gap-y-3">
      <span className="text-sm font-semibold text-ink">
        {t("store.refinement.price")}
      </span>
      <div className="flex flex-col gap-y-2">
        {PRICE_RANGES.map((range) => {
          const isSelected = selected.includes(range.value)

          return (
            <button
              key={range.value}
              type="button"
              onClick={() => toggle(range.value)}
              aria-pressed={isSelected}
              className={clx(
                "flex items-center justify-between rounded-pill border border-hairline bg-surface-elevated px-4 py-2 text-sm transition-colors duration-150",
                isSelected
                  ? "border-accent text-ink"
                  : "text-ink-soft hover:border-ink/30 hover:text-ink"
              )}
              data-testid={`price-range-${range.value}`}
            >
              <span>{t(`store.refinement.priceRanges.${range.value}`)}</span>
              {isSelected && (
                <span className="text-accent" aria-hidden="true">
                  &#10003;
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default PriceRanges
