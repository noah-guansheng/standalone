import {
  BRAND_NAME,
  ACCENT,
  MUTED,
  escapeHtml,
  formatAddress,
  formatMoney,
  wrapEmail,
} from "./layout"
import type { OrderConfirmationEmailData, RenderedEmail } from "./types"

export function renderOrderConfirmation(
  data: OrderConfirmationEmailData
): RenderedEmail {
  const orderNo = data.display_id
  const subject = `Your ${BRAND_NAME} order #${orderNo} is confirmed`
  const address = formatAddress(data.shipping_address)
  const itemRows = data.items
    .map((item) => {
      const label = item.variant_title
        ? `${item.title} (${item.variant_title})`
        : item.title
      return `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e7e5e4;font-size:14px;color:#1c1917;">
          ${escapeHtml(label)}
          <div style="color:${MUTED};font-size:12px;margin-top:2px;">Qty ${item.quantity}</div>
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #e7e5e4;font-size:14px;text-align:right;white-space:nowrap;">
          ${escapeHtml(formatMoney(item.total, data.currency_code))}
        </td>
      </tr>`
    })
    .join("")

  const totals = [
    ["Subtotal", data.subtotal],
    ["Shipping", data.shipping_total],
    ["Tax", data.tax_total],
    ["Total", data.total],
  ]
    .map(([label, amount], index) => {
      const isTotal = index === 3
      return `<tr>
        <td style="padding:6px 0;font-size:${isTotal ? "15px" : "13px"};color:${isTotal ? "#1c1917" : MUTED};font-weight:${isTotal ? "600" : "400"};">${label}</td>
        <td style="padding:6px 0;font-size:${isTotal ? "15px" : "13px"};text-align:right;color:${isTotal ? "#1c1917" : MUTED};font-weight:${isTotal ? "600" : "400"};">${escapeHtml(formatMoney(amount as number, data.currency_code))}</td>
      </tr>`
    })
    .join("")

  const addressHtml = address
    ? address
        .split("\n")
        .map((line) => escapeHtml(line))
        .join("<br />")
    : "The address you entered at checkout."

  const bodyHtml = `
    <p style="margin:20px 0 0;font-size:15px;line-height:1.6;color:#1c1917;">
      Thank you for your order. We are preparing it with care and will email you when it leaves our studio.
    </p>
    <p style="margin:16px 0 0;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:${ACCENT};">
      Order #${escapeHtml(orderNo)}
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
      ${itemRows}
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
      ${totals}
    </table>
    <p style="margin:24px 0 8px;font-size:13px;letter-spacing:0.08em;text-transform:uppercase;color:${ACCENT};">Delivery</p>
    <p style="margin:0;font-size:14px;line-height:1.6;color:#1c1917;">${addressHtml}</p>
    <p style="margin:20px 0 0;font-size:14px;line-height:1.6;color:${MUTED};">
      Ships in discreet, unlabeled packaging. Card charges use a discreet, neutral billing descriptor; exact statement text can vary by payment method.
    </p>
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
    ...data.items.map((item) => {
      const label = item.variant_title
        ? `${item.title} (${item.variant_title})`
        : item.title
      return `- ${label} x${item.quantity}  ${formatMoney(item.total, data.currency_code)}`
    }),
    `Total: ${formatMoney(data.total, data.currency_code)}`,
    "",
    "Delivery:",
    address || "The address you entered at checkout.",
    "",
    `Ships in discreet, unlabeled packaging. Card charges use a discreet, neutral billing descriptor; exact statement text can vary by payment method.`,
    "",
    `View your order: ${data.order_url}`,
  ].join("\n")

  return {
    subject,
    html: wrapEmail({ preview: subject, heading: "Order confirmed", bodyHtml }),
    text,
  }
}
