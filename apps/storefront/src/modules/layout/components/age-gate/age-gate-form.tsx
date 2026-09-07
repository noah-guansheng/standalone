"use client"

import { AGE_GATE_COOKIE, AGE_GATE_COOKIE_MAX_AGE, EXIT_URL } from "@lib/brand"
import { useI18n } from "@lib/i18n/provider"
import Button from "@modules/common/components/design-system/button"
import { FormEvent, useMemo, useState } from "react"

type Status = "idle" | "invalid" | "underage"

/**
 * Date-of-birth confirmation form. Writes the verification cookie and
 * unlocks the page without a reload, so the experience stays seamless.
 */
export default function AgeGateForm() {
  const { t, messages } = useI18n()
  const [status, setStatus] = useState<Status>("idle")

  const currentYear = useMemo(() => new Date().getFullYear(), [])

  const years = useMemo(
    () => Array.from({ length: currentYear - 1899 }, (_, i) => currentYear - i),
    [currentYear]
  )
  const months = messages.layout.ageGate.months
  const days = useMemo(() => Array.from({ length: 31 }, (_, i) => i + 1), [])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const data = new FormData(event.currentTarget)
    const year = Number(data.get("year"))
    const month = Number(data.get("month"))
    const day = Number(data.get("day"))

    const dob = new Date(year, month - 1, day)
    const isValidDate =
      Number.isInteger(year) &&
      Number.isInteger(month) &&
      Number.isInteger(day) &&
      dob.getFullYear() === year &&
      dob.getMonth() === month - 1 &&
      dob.getDate() === day

    if (!isValidDate || dob.getTime() > Date.now()) {
      setStatus("invalid")
      return
    }

    const now = new Date()
    let age = now.getFullYear() - dob.getFullYear()
    const monthDiff = now.getMonth() - dob.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
      age -= 1
    }

    if (age < 18) {
      setStatus("underage")
      return
    }

    // Format from local date parts; toISOString() converts to UTC and can
    // shift the stored birth date by a day for timezones west of UTC.
    const iso = `${dob.getFullYear()}-${String(dob.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(dob.getDate()).padStart(2, "0")}`
    document.cookie = `${AGE_GATE_COOKIE}=${encodeURIComponent(
      iso
    )}; path=/; max-age=${AGE_GATE_COOKIE_MAX_AGE}; SameSite=Lax`
    document.documentElement.classList.add("age-verified")
    document.documentElement.classList.remove("age-gate-open")
    // Reload so server layouts re-read the cookie and render store content.
    window.location.reload()
  }

  return (
    <form className="mt-8" onSubmit={handleSubmit} noValidate>
      <fieldset className="grid grid-cols-3 gap-3" disabled={status === "underage"}>
        <legend className="sr-only">{t("layout.ageGate.dateOfBirth")}</legend>
        <div className="flex flex-col gap-1.5 text-left">
          <label
            htmlFor="age-gate-year"
            className="text-xs font-medium text-ink-soft"
          >
            {t("layout.ageGate.year")}
          </label>
          <select
            id="age-gate-year"
            name="year"
            required
            defaultValue=""
            className="h-11 rounded-input border border-hairline bg-surface-elevated px-3 text-sm text-ink"
          >
            <option value="" disabled>
              YYYY
            </option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5 text-left">
          <label
            htmlFor="age-gate-month"
            className="text-xs font-medium text-ink-soft"
          >
            {t("layout.ageGate.month")}
          </label>
          <select
            id="age-gate-month"
            name="month"
            required
            defaultValue=""
            className="h-11 rounded-input border border-hairline bg-surface-elevated px-3 text-sm text-ink"
          >
            <option value="" disabled>
              MM
            </option>
            {months.map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5 text-left">
          <label
            htmlFor="age-gate-day"
            className="text-xs font-medium text-ink-soft"
          >
            {t("layout.ageGate.day")}
          </label>
          <select
            id="age-gate-day"
            name="day"
            required
            defaultValue=""
            className="h-11 rounded-input border border-hairline bg-surface-elevated px-3 text-sm text-ink"
          >
            <option value="" disabled>
              DD
            </option>
            {days.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      {status === "invalid" ? (
        <p className="mt-3 text-sm text-accent-deep" role="alert">
          {t("layout.ageGate.invalidDob")}
        </p>
      ) : null}
      {status === "underage" ? (
        <p className="mt-3 text-sm text-accent-deep" role="alert">
          {t("layout.ageGate.underageMessage")}{" "}
          <a href={EXIT_URL} className="underline underline-offset-2">
            {t("layout.ageGate.underageLink")}
          </a>
        </p>
      ) : null}

      <Button type="submit" className="mt-6 w-full" size="large">
        {t("layout.ageGate.confirm")}
      </Button>
    </form>
  )
}
