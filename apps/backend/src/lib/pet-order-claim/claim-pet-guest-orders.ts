import type { MedusaContainer } from "@medusajs/framework"
import type {
  ICustomerModuleService,
  IOrderModuleService,
} from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"

import { PET_SALES_CHANNEL_NAME } from "../../scripts/pet-catalog-data"
import {
  normalizeCustomerEmail,
  selectClaimablePetGuestOrders,
  type ClaimableOrderRow,
} from "./select-claimable-orders"

const LOG = "[pet-order-claim]"
const CLAIM_BATCH = 100

type Logger = {
  info: (message: string) => void
  warn: (message: string) => void
  error: (message: string) => void
}

type Query = {
  graph: (input: {
    entity: string
    fields: string[]
  }) => Promise<{ data: Array<{ id?: unknown; name?: unknown }> }>
}

export type ClaimPetGuestOrdersResult = {
  claimedOrderIds: string[]
}

function escapeIlike(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&")
}

async function resolvePetSalesChannelId(
  container: MedusaContainer
): Promise<string | null> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY) as Query
  const { data } = await query.graph({
    entity: "sales_channel",
    fields: ["id", "name"],
  })
  const pet = data.find((channel) => channel.name === PET_SALES_CHANNEL_NAME)
  return pet?.id ? String(pet.id) : null
}

async function listGuestCustomersByEmail(
  customerModule: ICustomerModuleService,
  email: string
) {
  const normalized = normalizeCustomerEmail(email)
  return customerModule.listCustomers({
    has_account: false,
    $or: [
      { email },
      { email: normalized },
      { email: { $ilike: escapeIlike(normalized) } },
    ],
  })
}

async function listPetOrdersForCustomers(
  orderModule: IOrderModuleService,
  customerIds: string[],
  petSalesChannelId: string
): Promise<ClaimableOrderRow[]> {
  if (!customerIds.length) {
    return []
  }

  const orders = await orderModule.listOrders(
    {
      customer_id: customerIds,
      sales_channel_id: petSalesChannelId,
    },
    {
      select: ["id", "email", "customer_id", "sales_channel_id"],
      take: CLAIM_BATCH,
    }
  )

  return orders.map((order) => ({
    id: order.id,
    email: order.email,
    customer_id: order.customer_id,
    sales_channel_id: order.sales_channel_id,
    customer: { id: order.customer_id, has_account: false },
  }))
}

async function attachOrders(
  orderModule: IOrderModuleService,
  orderIds: string[],
  registeredCustomerId: string
) {
  if (!orderIds.length) {
    return
  }

  await orderModule.updateOrders(
    orderIds.map((id) => ({
      id,
      customer_id: registeredCustomerId,
    }))
  )
}

/**
 * Move Pet Storefront guest orders onto a registered customer with the same email.
 * No-op for guest customers, missing pet channel, or adult-channel orders.
 */
export async function claimPetGuestOrdersForCustomer(
  container: MedusaContainer,
  customerId: string
): Promise<ClaimPetGuestOrdersResult> {
  if (!customerId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "claimPetGuestOrdersForCustomer requires a customer id."
    )
  }

  const customerModule: ICustomerModuleService = container.resolve(
    Modules.CUSTOMER
  )
  const customer = await customerModule.retrieveCustomer(customerId)
  if (!customer.has_account || !customer.email) {
    return { claimedOrderIds: [] }
  }

  const petSalesChannelId = await resolvePetSalesChannelId(container)
  if (!petSalesChannelId) {
    return { claimedOrderIds: [] }
  }

  const guests = await listGuestCustomersByEmail(
    customerModule,
    customer.email
  )
  const guestIds = guests
    .filter((guest) => !guest.has_account && guest.id !== customerId)
    .map((guest) => guest.id)

  const orderModule: IOrderModuleService = container.resolve(Modules.ORDER)
  const orders = await listPetOrdersForCustomers(
    orderModule,
    guestIds,
    petSalesChannelId
  )
  const claimedOrderIds = selectClaimablePetGuestOrders({
    orders,
    registeredCustomerId: customerId,
    registeredEmail: customer.email,
    petSalesChannelId,
  })

  await attachOrders(orderModule, claimedOrderIds, customerId)
  return { claimedOrderIds }
}

/**
 * If a pet guest order was just placed and a registered customer already owns
 * that email, attach this order (and any other matching pet guest orders).
 */
export async function claimPetGuestOrdersForPlacedOrder(
  container: MedusaContainer,
  orderId: string
): Promise<ClaimPetGuestOrdersResult> {
  if (!orderId) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "claimPetGuestOrdersForPlacedOrder requires an order id."
    )
  }

  const petSalesChannelId = await resolvePetSalesChannelId(container)
  if (!petSalesChannelId) {
    return { claimedOrderIds: [] }
  }

  const orderModule: IOrderModuleService = container.resolve(Modules.ORDER)
  const [order] = await orderModule.listOrders(
    { id: orderId },
    { select: ["id", "email", "customer_id", "sales_channel_id"], take: 1 }
  )
  if (!order) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Order ${orderId} was not found; pet guest claim skipped.`
    )
  }
  if (order.sales_channel_id !== petSalesChannelId || !order.email) {
    return { claimedOrderIds: [] }
  }

  const customerModule: ICustomerModuleService = container.resolve(
    Modules.CUSTOMER
  )
  const registered = await customerModule.listCustomers({
    $or: [
      { email: order.email },
      { email: normalizeCustomerEmail(order.email) },
      { email: { $ilike: escapeIlike(normalizeCustomerEmail(order.email)) } },
    ],
  })
  const owner = registered.find(
    (customer) => customer.has_account && customer.id !== order.customer_id
  )
  if (!owner) {
    return { claimedOrderIds: [] }
  }

  return claimPetGuestOrdersForCustomer(container, owner.id)
}

export function logClaimResult(
  logger: Logger,
  claimedOrderIds: string[],
  context: { customerId?: string; orderId?: string }
) {
  if (!claimedOrderIds.length) {
    return
  }
  const suffix = context.customerId
    ? `customer ${context.customerId}`
    : `order ${context.orderId}`
  logger.info(
    `${LOG} claimed n=${claimedOrderIds.length} for ${suffix} ids=${claimedOrderIds.join(",")}`
  )
}

export function logClaimFailure(logger: Logger, error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  logger.error(`${LOG} failed: ${message}`)
}
