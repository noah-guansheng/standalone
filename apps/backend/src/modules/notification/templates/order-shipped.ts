import {
  ACCENT,
  BRAND_NAME,
  MUTED,
  escapeHtml,
  wrapEmail,
} from "./layout"
import type { OrderShippedEmailData, RenderedEmail } from "./types"

export function renderOrderShipped(data: OrderShippedEmailData): RenderedEmail {
  const orderNo = data.display_id
  const subject = `Your ${BRAND_NAME} order #${orderNo} is on its way`
  const hasTracking = Boolean(data.tracking_number)
  const trackingLine = hasTracking
    ? data.tracking_url
      ? `<a href="${escapeHtml(data.tracking_url)}" style="color:${ACCENT};">${escapeHtml(data.tracking_number ?? "")}</a>`
      : escapeHtml(data.tracking_number ?? "")
    : escapeHtml(data.tracking_placeholder)
  const carrierLine = data.carrier
    ? escapeHtml(data.carrier)
    : "Assigned at scan"

  const itemRows = data.items
    .map((item) => {
      const label = item.variant_title
        ? `${item.title} (${item.variant_title})`
        : item.title
      return `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e7e5e4;font-size:14px;">
          ${escapeHtml(label)}
          <div style="color:${MUTED};font-size:12px;margin-top:2px;">Qty ${item.quantity}</div>
        </td>
      </tr>`
    })
    .join("")

  const bodyHtml = `
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#1c1917;">
      Your order has been packed and handed to the carrier. Packaging is discreet and unlabeled, as always.
    </p>
    <p style="margin:16px 0 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:${ACCENT};">
      Order #${escapeHtml(orderNo)}
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
      <tr>
        <td style="padding:8px 0;font-size:13px;color:${MUTED};width:40%;">Status</td>
        <td style="padding:8px 0;font-size:14px;color:#1c1917;">Shipped</td>
      </tr>
      <tr>
        <td style="padding:8px 0;font-size:13px;color:${MUTED};">Carrier</td>
        <td style="padding:8px 0;font-size:14px;color:#1c1917;">${carrierLine}</td>
      </tr>
      <tr>
        <td style="padding:8px 0;font-size:13px;color:${MUTED};vertical-align:top;">Tracking</td>
        <td style="padding:8px 0;font-size:14px;color:#1c1917;">${trackingLine}</td>
      </tr>
      <tr>
        <td style="padding:8px 0;font-size:13px;color:${MUTED};vertical-align:top;">Timing</td>
        <td style="padding:8px 0;font-size:14px;color:#1c1917;">${escapeHtml(data.estimated_delivery)}</td>
      </tr>
    </table>
    ${
      itemRows
        ? `<p style="margin:24px 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:${ACCENT};">In this shipment</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table>`
        : ""
    }
    <p style="margin:24px 0 0;">
      <a href="${escapeHtml(data.order_url)}" style="display:inline-block;background:${ACCENT};color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:999px;font-size:14px;">
        View your order
      </a>
    </p>
  `

  const text = [
    subject,
    "",
    `Order #${orderNo}`,
    "Status: Shipped",
    `Carrier: ${data.carrier || "Assigned at scan"}`,
    `Tracking: ${hasTracking ? data.tracking_number : data.tracking_placeholder}`,
    `Timing: ${data.estimated_delivery}`,
    "",
    `View your order: ${data.order_url}`,
  ].join("\n")

  return {
    subject,
    html: wrapEmail({ preview: subject, heading: "Your order is on its way", bodyHtml }),
    text,
  }
}
