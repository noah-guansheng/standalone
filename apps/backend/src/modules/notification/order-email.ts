/**
 * Maps a Medusa Query `order` graph result into the JSON-safe payload
 * branded email templates expect. Amounts are treated as major units
 * (same as Store API `total` on this catalog).
 */

import { runtimeEnvAlias } from "../../lib/store-settings/runtime"
import {
  ESTIMATED_DELIVERY,
  TRACKING_PLACEHOLDER,
} from "./templates/layout"
import type {
  OrderConfirmationEmailData,
  OrderEmailAddress,
  OrderEmailItem,
  OrderShippedEmailData,
} from "./templates/types"

const DEFAULT_STOREFRONT_URL = "http://localhost:8000"
const DEFAULT_COUNTRY_CODE = "dk"

export const ORDER_EMAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "currency_code",
  "total",
  "item_subtotal",
  "item_total",
  "shipping_total",
  "tax_total",
  "items.id",
  "items.title",
  "items.product_title",
  "items.product.title",
  "items.variant_title",
  "items.quantity",
  "items.unit_price",
  "items.total",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.company",
  "shipping_address.address_1",
  "shipping_address.address_2",
  "shipping_address.city",
  "shipping_address.postal_code",
  "shipping_address.province",
  "shipping_address.country_code",
] as const

export const FULFILLMENT_EMAIL_FIELDS = [
  "id",
  "shipped_at",
  "labels.tracking_number",
  "labels.tracking_url",
  "shipping_option.name",
] as const

type LooseRecord = Record<string, unknown>

function asRecord(value: unknown): LooseRecord | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as LooseRecord
  }
  return null
}

function isAmountPresent(value: unknown): boolean {
  if (value == null) {
    return false
  }
  if (typeof value === "number") {
    return Number.isFinite(value)
  }
  if (typeof value === "string") {
    return value.trim().length > 0
  }
  return Boolean(asRecord(value))
}

function toNumber(value: unknown): number {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  const nested = asRecord(value)
  if (nested && "numeric" in nested) {
    return toNumber(nested.numeric)
  }
  if (nested && "value" in nested) {
    return toNumber(nested.value)
  }
  return 0
}

/** First defined amount; 0 is a valid value and must not fall through. */
function firstAmount(...values: unknown[]): number {
  for (const value of values) {
    if (isAmountPresent(value)) {
      return toNumber(value)
    }
  }
  return 0
}

function toStringValue(value: unknown, fallback = ""): string {
  if (typeof value === "string") {
    return value
  }
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value)
  }
  return fallback
}

function storefrontOrderUrl(orderId: string): string {
  const base = (
    runtimeEnvAlias("STOREFRONT_URL") || DEFAULT_STOREFRONT_URL
  ).replace(/\/$/, "")
  return `${base}/${DEFAULT_COUNTRY_CODE}/order/${orderId}/confirmed`
}

function mapAddress(value: unknown): OrderEmailAddress | null {
  const address = asRecord(value)
  if (!address) {
    return null
  }
  return {
    first_name: toStringValue(address.first_name) || null,
    last_name: toStringValue(address.last_name) || null,
    company: toStringValue(address.company) || null,
    address_1: toStringValue(address.address_1) || null,
    address_2: toStringValue(address.address_2) || null,
    city: toStringValue(address.city) || null,
    postal_code: toStringValue(address.postal_code) || null,
    province: toStringValue(address.province) || null,
    country_code: toStringValue(address.country_code) || null,
  }
}

function mapItemTitle(item: LooseRecord): string {
  const product = asRecord(item.product)
  return (
    toStringValue(item.product_title) ||
    toStringValue(product?.title) ||
    toStringValue(item.title) ||
    "Item"
  )
}

function mapItems(value: unknown): OrderEmailItem[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value
    .map((entry) => asRecord(entry))
    .filter((entry): entry is LooseRecord => Boolean(entry))
    .map((item) => ({
      title: mapItemTitle(item),
      variant_title: toStringValue(item.variant_title) || null,
      quantity: firstAmount(item.quantity) || 1,
      unit_price: firstAmount(item.unit_price),
      total: firstAmount(item.total, item.item_total, item.unit_price),
    }))
}

export function mapOrderConfirmationData(
  order: unknown
): OrderConfirmationEmailData {
  const record = asRecord(order) ?? {}
  const orderId = toStringValue(record.id)
  const items = mapItems(record.items)
  const itemsSubtotal = items.reduce((sum, item) => sum + item.total, 0)
  return {
    order_id: orderId,
    display_id: toStringValue(record.display_id, orderId),
    email: toStringValue(record.email),
    currency_code: toStringValue(record.currency_code, "eur"),
    items,
    // Order.subtotal in Medusa includes shipping; never use it as the items line.
    subtotal: items.length
      ? itemsSubtotal
      : firstAmount(record.item_subtotal, record.item_total),
    shipping_total: firstAmount(record.shipping_total),
    tax_total: firstAmount(record.tax_total),
    total: firstAmount(record.total),
    shipping_address: mapAddress(record.shipping_address),
    order_url: storefrontOrderUrl(orderId),
  }
}

export function mapOrderShippedData(
  order: unknown,
  fulfillment: unknown
): OrderShippedEmailData {
  const confirmation = mapOrderConfirmationData(order)
  const record = asRecord(fulfillment) ?? {}
  const labels = Array.isArray(record.labels) ? record.labels : []
  const firstLabel = asRecord(labels[0])
  const shippingOption = asRecord(record.shipping_option)

  return {
    order_id: confirmation.order_id,
    display_id: confirmation.display_id,
    email: confirmation.email,
    currency_code: confirmation.currency_code,
    items: confirmation.items,
    carrier: toStringValue(shippingOption?.name) || null,
    tracking_number: toStringValue(firstLabel?.tracking_number) || null,
    tracking_url: toStringValue(firstLabel?.tracking_url) || null,
    estimated_delivery: ESTIMATED_DELIVERY,
    tracking_placeholder: TRACKING_PLACEHOLDER,
    order_url: confirmation.order_url,
  }
}
