/**
 * Serializable payload the Resend provider passes into branded templates.
 * Keep this JSON-safe: subscribers query the order, then map into this shape.
 */

export type OrderEmailAddress = {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  postal_code?: string | null
  province?: string | null
  country_code?: string | null
}

export type OrderEmailItem = {
  title: string
  variant_title?: string | null
  quantity: number
  unit_price: number
  total: number
}

export type OrderConfirmationEmailData = {
  order_id: string
  display_id: string
  email: string
  currency_code: string
  items: OrderEmailItem[]
  subtotal: number
  shipping_total: number
  tax_total: number
  total: number
  shipping_address?: OrderEmailAddress | null
  order_url: string
}

export type OrderShippedEmailData = {
  order_id: string
  display_id: string
  email: string
  currency_code: string
  items: OrderEmailItem[]
  carrier?: string | null
  tracking_number?: string | null
  tracking_url?: string | null
  estimated_delivery: string
  tracking_placeholder: string
  order_url: string
}

export type EmailVerificationData = {
  code: string
  expires_minutes: number
}

export type InviteEmailData = {
  invite_url: string
}

export type SupportRequestEmailData = {
  name: string
  email: string
  message: string
  order_id?: string
  topic?: string
  storefront?: string
}

export type RenderedEmail = {
  subject: string
  html: string
  text: string
}
