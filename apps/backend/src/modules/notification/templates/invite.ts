import {
  BRAND_NAME,
  ACCENT,
  escapeHtml,
  wrapEmail,
} from "./layout"
import type { InviteEmailData, RenderedEmail } from "./types"

export function renderInvite(data: InviteEmailData): RenderedEmail {
  const subject = `You've been invited to join ${BRAND_NAME}`
  const inviteUrl = escapeHtml(data.invite_url)

  const bodyHtml = `
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#1c1917;">
      You've been invited to join the ${escapeHtml(BRAND_NAME)} admin.
    </p>
    <p style="margin:24px 0;text-align:center;">
      <a href="${inviteUrl}" style="display:inline-block;padding:12px 28px;border-radius:999px;background:${ACCENT};color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">
        Accept invite
      </a>
    </p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#57534e;">
      If the button doesn't work, paste this link into your browser:
    </p>
    <p style="margin:8px 0 0;font-size:14px;line-height:1.6;word-break:break-all;color:#57534e;">
      ${inviteUrl}
    </p>
    <p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:#57534e;">
      Accepting the invite lets you set your password and sign in. If you did not expect this invite, you can ignore this email.
    </p>
  `

  const text = [
    subject,
    "",
    `You've been invited to join the ${BRAND_NAME} admin.`,
    "Accept the invite to set your password and sign in:",
    data.invite_url,
    "",
    "If you did not expect this invite, you can ignore this email.",
  ].join("\n")

  return {
    subject,
    html: wrapEmail({
      preview: subject,
      heading: "You're invited",
      bodyHtml,
    }),
    text,
  }
}
