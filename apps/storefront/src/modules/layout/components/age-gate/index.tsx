import { BRAND_NAME, EXIT_URL } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import AgeGateForm from "./age-gate-form"

/**
 * Full-site age gate (R1.1). The overlay markup is always rendered, so SSR
 * output is identical for every visitor (no hydration mismatch). Visibility
 * is controlled by a pre-paint script in the root layout: when the
 * `velora-age-verified` cookie is present it marks the document as verified,
 * which hides the gate via CSS before first paint (no flash). When it is
 * absent, the script also locks page scrolling.
 */
export default async function AgeGate() {
  const t = await getT()

  return (
    <div
      id="age-gate"
      role="dialog"
      aria-modal="true"
      aria-label={t("layout.ageGate.ariaLabel")}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-surface p-6"
    >
      <div className="w-full max-w-md text-center">
        <p className="font-display text-2xl font-medium tracking-tight text-ink">
          {BRAND_NAME}
        </p>
        <h1 className="mt-8 font-display text-xl leading-snug font-medium tracking-tight text-ink">
          {t("layout.ageGate.heading")}
        </h1>
        <p className="mt-3 text-[15px] leading-6 text-ink-soft">
          {t("layout.ageGate.description", { brand: BRAND_NAME })}
        </p>
        <AgeGateForm />
        <p className="mt-6 text-xs leading-5 text-ink-faint">
          {t("layout.ageGate.privacyNote")}
        </p>
        <p className="mt-4 text-xs leading-5 text-ink-faint">
          {t("layout.ageGate.underAgeNotice")}{" "}
          <a
            href={EXIT_URL}
            className="text-ink-soft underline underline-offset-2 hover:text-ink"
          >
            {t("layout.ageGate.leaveLink")}
          </a>
        </p>
      </div>
    </div>
  )
}
