import assert from "node:assert/strict"
import { test } from "node:test"
import { HttpTypes } from "@medusajs/types"
import {
  getDefaultPricedVariant,
  getPricesForVariant,
  getProductPrice,
} from "./get-product-price"

const variant = (
  overrides: Partial<HttpTypes.StoreProductVariant> & {
    amount: number
    priceListType?: string | null
    manage_inventory?: boolean
    inventory_quantity?: number
    allow_backorder?: boolean
  }
): HttpTypes.StoreProductVariant => {
  const {
    amount,
    priceListType = null,
    manage_inventory = false,
    inventory_quantity = 0,
    allow_backorder = false,
    ...rest
  } = overrides
  return {
    id: rest.id ?? `var_${amount}`,
    title: rest.title ?? String(amount),
    sku: rest.sku,
    manage_inventory,
    inventory_quantity,
    allow_backorder,
    calculated_price: {
      calculated_amount: amount,
      original_amount: amount,
      currency_code: "eur",
      calculated_price: {
        price_list_type: priceListType,
      },
    },
    ...rest,
  } as HttpTypes.StoreProductVariant
}

const product = (
  variants: HttpTypes.StoreProductVariant[]
): HttpTypes.StoreProduct =>
  ({
    id: "prod_test",
    handle: "two-of-us-ring",
    title: "Two of Us Couples Ring",
    variants,
  }) as HttpTypes.StoreProduct

test("formats a default Medusa price when price_list_type is null", () => {
  const price = getPricesForVariant(variant({ amount: 89, id: "aura-blush" }))
  assert.ok(price)
  assert.equal(price.calculated_price_number, 89)
  assert.equal(price.currency_code, "eur")
  assert.equal(price.price_type, "default")
  assert.match(price.calculated_price, /89/)
})

test("still marks a sale when price_list_type is sale", () => {
  const price = getPricesForVariant(
    variant({ amount: 70, priceListType: "sale", id: "on-sale" })
  )
  assert.ok(price)
  assert.equal(price.price_type, "sale")
})

test("card default matches the first purchasable variant, not a cheaper OOS neighbor", () => {
  const cheapOos = variant({
    id: "ring-s",
    amount: 45,
    manage_inventory: true,
    inventory_quantity: 0,
  })
  const defaultInStock = variant({
    id: "ring-m",
    amount: 119,
    manage_inventory: true,
    inventory_quantity: 8,
  })
  const catalog = product([cheapOos, defaultInStock])

  assert.equal(getDefaultPricedVariant(catalog)?.id, "ring-m")

  const { defaultPrice, cheapestPrice, variantPrice } = getProductPrice({
    product: catalog,
    variantId: "ring-m",
  })

  assert.equal(defaultPrice?.calculated_price_number, 119)
  assert.equal(variantPrice?.calculated_price_number, 119)
  assert.equal(cheapestPrice?.calculated_price_number, 45)
})

test("returns null only when amount or currency is missing", () => {
  assert.equal(
    getPricesForVariant({
      id: "empty",
      calculated_price: { calculated_amount: null, currency_code: "eur" },
    } as HttpTypes.StoreProductVariant),
    null
  )
  assert.equal(
    getPricesForVariant({
      id: "no-currency",
      calculated_price: { calculated_amount: 21, currency_code: null },
    } as HttpTypes.StoreProductVariant),
    null
  )
  assert.equal(getPricesForVariant(undefined), null)
})

test("formats when original_amount is null by using calculated_amount", () => {
  const price = getPricesForVariant({
    id: "gift-sleeve",
    calculated_price: {
      calculated_amount: 21,
      original_amount: null,
      currency_code: "eur",
      calculated_price: { price_list_type: null },
    },
  } as HttpTypes.StoreProductVariant)
  assert.ok(price)
  assert.equal(price.original_price_number, 21)
  assert.equal(price.price_type, "default")
})

test("falls back to the cheapest priced variant when none are purchasable", () => {
  const catalog = product([
    variant({
      id: "ring-s",
      amount: 45,
      manage_inventory: true,
      inventory_quantity: 0,
    }),
    variant({
      id: "ring-m",
      amount: 119,
      manage_inventory: true,
      inventory_quantity: 0,
    }),
  ])
  assert.equal(getDefaultPricedVariant(catalog)?.id, "ring-s")
  assert.equal(
    getProductPrice({ product: catalog }).defaultPrice?.calculated_price_number,
    45
  )
})
