import { isEmpty } from "./isEmpty"

/**
 * Money amounts coming back from the Medusa backend are not always plain
 * numbers: cart/order totals arrive as BigNumber objects
 * ({ numeric_, raw_, bignumber_ }). Passing such an object to
 * Intl.NumberFormat formats as NaN ("€NaN"). Unwrap it here so every money
 * display and every totals comparison goes through one choke point.
 */
export type MoneyAmount =
  | number
  | string
  | { numeric_?: unknown; raw_?: { value?: unknown }; value?: unknown }
  | null
  | undefined

export const toNumber = (value: unknown): number => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0
  }
  if (value == null) {
    return 0
  }
  if (typeof value === "string") {
    const n = Number(value)
    return Number.isFinite(n) ? n : 0
  }
  if (typeof value === "object") {
    const obj = value as {
      numeric_?: unknown
      raw_?: { value?: unknown }
      value?: unknown
    }
    if (typeof obj.numeric_ === "number" && Number.isFinite(obj.numeric_)) {
      return obj.numeric_
    }
    const rawValue = obj.raw_?.value
    if (typeof rawValue === "string" || typeof rawValue === "number") {
      const n = Number(rawValue)
      if (Number.isFinite(n)) {
        return n
      }
    }
    if (typeof obj.value === "number" || typeof obj.value === "string") {
      const n = Number(obj.value)
      if (Number.isFinite(n)) {
        return n
      }
    }
  }
  return 0
}

type ConvertToLocaleParams = {
  amount: MoneyAmount
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  const numericAmount = toNumber(amount)
  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(locale, {
        style: "currency",
        currency: currency_code,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(numericAmount)
    : numericAmount.toString()
}
