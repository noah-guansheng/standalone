"use client"

import { forwardRef, useId, useImperativeHandle, useMemo, useRef } from "react"

import NativeSelect, {
  NativeSelectProps,
} from "@modules/common/components/native-select"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"

const CountrySelect = forwardRef<
  HTMLSelectElement,
  NativeSelectProps & {
    region?: HttpTypes.StoreRegion
    required?: boolean
  }
>(({ placeholder, region, defaultValue, required, ...props }, ref) => {
  const t = useT()
  const innerRef = useRef<HTMLSelectElement>(null)
  const generatedId = useId()
  const fieldId = (props.id as string) || generatedId
  const countryLabel = t("checkout.address.country")

  useImperativeHandle<HTMLSelectElement | null, HTMLSelectElement | null>(
    ref,
    () => innerRef.current
  )

  const countryOptions = useMemo(() => {
    if (!region) {
      return []
    }

    return region.countries?.map((country) => ({
      value: country.iso_2,
      label: country.display_name,
    }))
  }, [region])

  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-sm font-medium text-ink">
        {countryLabel}
        {required && <span className="ml-0.5 text-accent">*</span>}
      </label>
      <NativeSelect
        ref={innerRef}
        id={fieldId}
        placeholder={placeholder ?? countryLabel}
        defaultValue={defaultValue}
        required={required}
        {...props}
      >
        {countryOptions?.map(({ value, label }, index) => (
          <option key={index} value={value}>
            {label}
          </option>
        ))}
      </NativeSelect>
    </div>
  )
})

CountrySelect.displayName = "CountrySelect"

export default CountrySelect
