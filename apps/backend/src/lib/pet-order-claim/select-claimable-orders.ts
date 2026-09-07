/**
 * Pure rules for attaching Rowan (pet) guest orders to a registered customer.
 * Adult / default-channel orders are never selected.
 */

export type ClaimableOrderRow = {
  id: string
  email?: string | null
  customer_id?: string | null
  sales_channel_id?: string | null
  customer?: {
    id?: string | null
    has_account?: boolean | null
  } | null
}

export type SelectClaimablePetGuestOrdersInput = {
  orders: ClaimableOrderRow[]
  registeredCustomerId: string
  registeredEmail: string
  petSalesChannelId: string
}

export function normalizeCustomerEmail(email: string): string {
  return email.trim().toLowerCase()
}

export function emailsMatch(
  left: string | null | undefined,
  right: string | null | undefined
): boolean {
  if (!left || !right) {
    return false
  }
  return normalizeCustomerEmail(left) === normalizeCustomerEmail(right)
}

/**
 * Guest pet orders whose email matches the registered customer.
 * Skips adult-channel orders and orders already owned by any registered account.
 */
export function selectClaimablePetGuestOrders({
  orders,
  registeredCustomerId,
  registeredEmail,
  petSalesChannelId,
}: SelectClaimablePetGuestOrdersInput): string[] {
  const claimed: string[] = []

  for (const order of orders) {
    if (!order.id) {
      continue
    }
    if (order.sales_channel_id !== petSalesChannelId) {
      continue
    }
    if (order.customer_id === registeredCustomerId) {
      continue
    }
    if (!emailsMatch(order.email, registeredEmail)) {
      continue
    }
    if (order.customer?.has_account === true) {
      continue
    }
    claimed.push(order.id)
  }

  return claimed
}
