/**
 * Shared wellness chrome for transactional email. Inline styles only:
 * most clients strip <style> blocks. Accent is the brand rose used on
 * the storefront; copy stays discreet (no explicit product language).
 */

export const BRAND_NAME = "Xandria"
/** Intended descriptor once card PSP statement_descriptor is configured; not asserted in email copy yet. */
export const BILLING_DESCRIPTOR = "XNDR*WELLNESS"
export const ACCENT = "#8E5B6B"
export const STONE = "#f5f5f4"
export const INK = "#1c1917"
export const MUTED = "#57534e"
export const FONT_STACK =
  "Outfit, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"

export const TRACKING_PLACEHOLDER =
  "We'll email tracking when the carrier scans the parcel."

export const ESTIMATED_DELIVERY =
  "Most parcels arrive within 7 to 15 business days after the carrier scan."

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

export function formatMoney(amount: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode.toUpperCase(),
    }).format(amount)
  } catch {
    return `${amount.toFixed(2)} ${currencyCode.toUpperCase()}`
  }
}

export function formatAddress(address?: {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  postal_code?: string | null
  province?: string | null
  country_code?: string | null
} | null): string {
  if (!address) {
    return ""
  }
  const name = [address.first_name, address.last_name]
    .filter(Boolean)
    .join(" ")
  const country = formatCountry(address.country_code)
  const cityLine = [address.postal_code, address.city, address.province]
    .filter(Boolean)
    .join(" ")
  return [name, address.company, address.address_1, address.address_2, cityLine, country]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean)
    .join("\n")
}

function formatCountry(code?: string | null): string {
  if (!code) {
    return ""
  }
  try {
    return (
      new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase()) ??
      code.toUpperCase()
    )
  } catch {
    return code.toUpperCase()
  }
}

export function wrapEmail(input: {
  preview: string
  heading: string
  bodyHtml: string
}): string {
  const preview = escapeHtml(input.preview)
  const heading = escapeHtml(input.heading)
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background:${STONE};color:${INK};font-family:${FONT_STACK};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preview}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${STONE};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:28px 32px 12px;border-bottom:1px solid #e7e5e4;">
              <p style="margin:0;font-size:13px;letter-spacing:0.28em;text-transform:uppercase;color:${ACCENT};">${escapeHtml(BRAND_NAME)}</p>
              <h1 style="margin:12px 0 0;font-size:24px;line-height:1.3;font-weight:600;color:${INK};">${heading}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:8px 32px 32px;">
              ${input.bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px 28px;background:#fafaf9;border-top:1px solid #e7e5e4;">
              <p style="margin:0;font-size:12px;line-height:1.6;color:${MUTED};">
                ${escapeHtml(BRAND_NAME)} ships in discreet, unlabeled packaging. Card charges use a discreet, neutral billing descriptor; exact statement text can vary by payment method.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
