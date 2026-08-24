import {
  BRAND_NAME,
  ACCENT,
  MUTED,
  escapeHtml,
  wrapEmail,
} from "./layout"
import type { EmailVerificationData, RenderedEmail } from "./types"

export function renderEmailVerification(
  data: EmailVerificationData
): RenderedEmail {
  const subject = `Your ${BRAND_NAME} verification code`
  const code = escapeHtml(data.code)
  const minutes = String(data.expires_minutes)

  const bodyHtml = `
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#1c1917;">
      Use this code to verify your email and finish signing in to ${escapeHtml(BRAND_NAME)}.
    </p>
    <p style="margin:24px 0;font-size:32px;letter-spacing:0.28em;font-weight:600;text-align:center;color:${ACCENT};">
      ${code}
    </p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:${MUTED};">
      The code expires in ${escapeHtml(minutes)} minutes. If you did not request it, you can ignore this email.
    </p>
  `

  const text = [
    subject,
    "",
    `Your verification code is ${data.code}.`,
    `It expires in ${data.expires_minutes} minutes.`,
    "If you did not request it, you can ignore this email.",
  ].join("\n")

  return {
    subject,
    html: wrapEmail({
      preview: subject,
      heading: "Verify your email",
      bodyHtml,
    }),
    text,
  }
}
