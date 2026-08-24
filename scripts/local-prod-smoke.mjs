#!/usr/bin/env node
/**
 * Local production smoke: Store API guest checkout through pp_mock.
 *
 * Usage (PowerShell):
 *   $env:MEDUSA_BACKEND_URL = "http://localhost:9000"
 *   $env:PUBLISHABLE_KEY = "<from apps/storefront/.env.local>"
 *   node scripts/local-prod-smoke.mjs
 *
 * Does not print secrets. Exits 0 only when payment_status is captured.
 */

const backend = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(
  /\/$/,
  ""
)
const pk = process.env.PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY

if (!pk) {
  console.error("Set PUBLISHABLE_KEY (or NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY).")
  process.exit(1)
}

const headers = {
  "content-type": "application/json",
  accept: "application/json",
  "x-publishable-api-key": pk,
}

async function req(method, path, body) {
  const res = await fetch(`${backend}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let json = null
  try {
    json = text ? JSON.parse(text) : null
  } catch {
    json = { raw: text }
  }
  if (!res.ok) {
    const msg =
      (json && (json.message || json.error)) || text || `${res.status} ${res.statusText}`
    throw new Error(`${method} ${path} -> ${res.status}: ${msg}`)
  }
  return json
}

function pickVariant(products) {
  for (const product of products || []) {
    for (const variant of product.variants || []) {
      if (variant.id) {
        return { product, variant }
      }
    }
  }
  return null
}

async function main() {
  const healthRes = await fetch(`${backend}/health`)
  const healthText = (await healthRes.text()).trim()
  if (!healthRes.ok) {
    throw new Error(`GET /health -> ${healthRes.status} ${healthText}`)
  }
  console.log(`health: ${healthRes.status} ${healthText}`)

  const { regions } = await req("GET", "/store/regions")
  const region = (regions || [])[0]
  if (!region?.id) {
    throw new Error("No store region. Seed the database first.")
  }
  const country =
    region.countries?.find((c) => c.iso_2 === "dk")?.iso_2 ||
    region.countries?.[0]?.iso_2 ||
    "dk"

  const { products } = await req(
    "GET",
    "/store/products?limit=5&fields=id,title,variants.id"
  )
  const picked = pickVariant(products)
  if (!picked) {
    throw new Error("No product variant. Seed products first.")
  }

  const { cart } = await req("POST", "/store/carts", {
    region_id: region.id,
    email: "prod-smoke@example.com",
  })

  await req("POST", `/store/carts/${cart.id}/line-items`, {
    variant_id: picked.variant.id,
    quantity: 1,
  })

  const address = {
    first_name: "Smoke",
    last_name: "Test",
    address_1: "1 Wellness Way",
    city: "Copenhagen",
    postal_code: "2100",
    country_code: country,
    phone: "10000000",
  }

  await req("POST", `/store/carts/${cart.id}`, {
    email: "prod-smoke@example.com",
    shipping_address: address,
    billing_address: address,
  })

  const { shipping_options } = await req(
    "GET",
    `/store/shipping-options?cart_id=${encodeURIComponent(cart.id)}`
  )
  const option = (shipping_options || [])[0]
  if (!option?.id) {
    throw new Error("No shipping option for this cart.")
  }

  await req("POST", `/store/carts/${cart.id}/shipping-methods`, {
    option_id: option.id,
  })

  const cartAfterShip = await req(
    "GET",
    `/store/carts/${cart.id}?fields=*payment_collection`
  )
  let collectionId = cartAfterShip.cart?.payment_collection?.id
  if (!collectionId) {
    const collectionBody = await req("POST", "/store/payment-collections", {
      cart_id: cart.id,
    })
    collectionId =
      collectionBody.payment_collection?.id || collectionBody.id
  }
  if (!collectionId) {
    throw new Error("Could not create a payment collection.")
  }

  await req("POST", `/store/payment-collections/${collectionId}/payment-sessions`, {
    provider_id: "pp_mock",
  })

  const completed = await req("POST", `/store/carts/${cart.id}/complete`, {})
  const order = completed.order || completed
  const orderId = order.id
  if (!orderId || completed.type === "cart") {
    throw new Error(
      `Cart did not complete. type=${completed.type || "unknown"} cart_id=${cart.id}`
    )
  }

  const fetched = await req(
    "GET",
    `/store/orders/${orderId}?fields=id,status,payment_status,email`
  )
  const paymentStatus =
    fetched.order?.payment_status || fetched.payment_status || order.payment_status

  console.log(`order_id: ${orderId}`)
  console.log(`payment_status: ${paymentStatus}`)
  console.log(`provider: pp_mock`)

  if (paymentStatus !== "captured") {
    throw new Error(`Expected payment_status=captured, got ${paymentStatus}`)
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err)
  process.exit(1)
})
