import { useId } from "react"
import React, { useEffect, useImperativeHandle, useState } from "react"

import { Eye, EyeSlash } from "@medusajs/icons"
import { useT } from "@lib/i18n/provider"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

/**
 * Form field with a visible label above the input (brand form rule: never use
 * the placeholder as the label). The label is programmatically associated with
 * the input via id.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type, name, label, touched: _touched, required, topLabel, ...props }, ref) => {
    const t = useT()
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [inputType, setInputType] = useState(type)
    const generatedId = useId()
    const fieldId = props.id || generatedId

    useEffect(() => {
      if (type === "password" && showPassword) {
        setInputType("text")
      }

      if (type === "password" && !showPassword) {
        setInputType("password")
      }
    }, [type, showPassword])

    useImperativeHandle(ref, () => inputRef.current!)

    return (
      <div className="flex w-full flex-col gap-1.5">
        <label
          htmlFor={fieldId}
          className="text-sm font-medium text-ink"
          data-testid={name ? `${name}-label` : undefined}
        >
          {topLabel ?? label}
          {required && <span className="ml-0.5 text-accent">*</span>}
        </label>
        <div className="relative flex w-full items-center">
          <input
            type={inputType}
            name={name}
            id={fieldId}
            required={required}
            className="block h-11 w-full appearance-none rounded-input border border-hairline bg-surface-elevated px-4 text-sm text-ink placeholder:text-ink-faint/80 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            {...props}
            ref={inputRef}
          />
          {type === "password" && (
            <button
              type="button"
              aria-label={
                showPassword
                  ? t("common.input.hidePassword")
                  : t("common.input.showPassword")
              }
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 flex items-center px-2 text-ink-soft transition-colors duration-150 outline-none hover:text-ink focus:text-ink"
            >
              {showPassword ? <Eye /> : <EyeSlash />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
