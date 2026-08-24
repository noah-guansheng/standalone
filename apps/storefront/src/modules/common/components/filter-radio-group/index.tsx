import { Label, RadioGroup, clx } from "@modules/common/components/ui"
type FilterRadioGroupProps = {
  title: string
  items: {
    value: string
    label: string
  }[]
  value: string
  handleChange: (value: string) => void
  "data-testid"?: string
}

const FilterRadioGroup = ({
  title,
  items,
  value,
  handleChange,
  "data-testid": dataTestId,
}: FilterRadioGroupProps) => {
  return (
    <div className="flex gap-x-3 flex-col gap-y-3">
      <span className="text-sm font-semibold text-ink">{title}</span>
      <RadioGroup data-testid={dataTestId}>
        {items?.map((i) => (
          <div key={i.value} className="flex gap-x-2 items-center">
            <RadioGroup.Item
              checked={i.value === value}
              onChange={() => handleChange(i.value)}
              className="peer sr-only"
              id={`sort-${i.value}`}
              value={i.value}
            />
            <Label
              htmlFor={`sort-${i.value}`}
              className={clx(
                "cursor-pointer text-sm transition-colors",
                i.value === value
                  ? "font-semibold text-accent"
                  : "text-ink-soft hover:text-ink"
              )}
              data-testid="radio-label"
              data-active={i.value === value}
            >
              {i.label}
            </Label>
          </div>
        ))}
      </RadioGroup>
    </div>
  )
}

export default FilterRadioGroup
