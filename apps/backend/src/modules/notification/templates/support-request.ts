import {
  BRAND_NAME,
  MUTED,
  escapeHtml,
  wrapEmail,
} from "./layout"
import type { RenderedEmail, SupportRequestEmailData } from "./types"

export function renderSupportRequest(
  data: SupportRequestEmailData
): RenderedEmail {
  const subject = `${BRAND_NAME} support request from ${data.name}`
  const topic = data.topic ? escapeHtml(data.topic) : "General"
  const orderId = data.order_id ? escapeHtml(data.order_id) : "Not provided"
  const storefront = data.storefront ? escapeHtml(data.storefront) : "Unknown"

  const bodyHtml = `
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#1c1917;">
      A shopper sent a support request from the storefront.
    </p>
    <p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:${MUTED};">
      Store: ${storefront}<br />
      Topic: ${topic}<br />
      Order: ${orderId}<br />
      From: ${escapeHtml(data.name)} &lt;${escapeHtml(data.email)}&gt;
    </p>
    <p style="margin:20px 0 0;font-size:15px;line-height:1.7;color:#1c1917;white-space:pre-wrap;">
      ${escapeHtml(data.message)}
    </p>
  `

  const text = [
    subject,
    "",
    `Store: ${data.storefront || "Unknown"}`,
    `Topic: ${data.topic || "General"}`,
    `Order: ${data.order_id || "Not provided"}`,
    `From: ${data.name} <${data.email}>`,
    "",
    data.message,
  ].join("\n")

  return {
    subject,
    html: wrapEmail({
      preview: subject,
      heading: "New support request",
      bodyHtml,
    }),
    text,
  }
}
