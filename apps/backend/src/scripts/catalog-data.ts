/**
 * Wellness catalog used by `product-catalog-seed.ts`.
 *
 * Copy is sexual-wellness / self-care language: materials, quiet operation,
 * and everyday use. No explicit sexual content (payment + ad review).
 */

export type FulfillmentMode = "own_stock" | "dropship"

export type CatalogCategory = {
  handle: string
  name: string
  description: string
  parentHandle?: string
}

export type CatalogVariant = {
  title: string
  sku: string
  options: Record<string, string>
  eur: number
  stock: number
}

export type CatalogProduct = {
  handle: string
  title: string
  description: string
  categoryHandle: string
  type: string
  material: string
  origin: string
  weight: number
  length?: number
  width?: number
  height?: number
  tags: string[]
  optionTitle: string
  optionValues: string[]
  variants: CatalogVariant[]
  fulfillment: FulfillmentMode
  supplier?: string
  isBestseller?: boolean
}

export const DEMO_PRODUCT_HANDLES = [
  "t-shirt",
  "sweatshirt",
  "sweatpants",
  "shorts",
] as const

export const DEMO_CATEGORY_HANDLES = [
  "shirts",
  "sweatshirts",
  "pants",
  "merch",
] as const

export const BESTSELLERS_HANDLE = "bestsellers"

export const CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    handle: "personal-massagers",
    name: "Personal Massagers",
    description: "Quiet personal massagers for solo wellness routines. Body-safe materials and discreet packaging from Xandria.",
  },
  {
    handle: "personal",
    name: "Everyday",
    description: "Everyday personal massagers for compact, quiet daily self-care. Discreet fulfillment from Xandria.",
    parentHandle: "personal-massagers",
  },
  {
    handle: "dual",
    name: "Dual Comfort",
    description: "Dual-comfort massagers with a softer, slower pace for layered wellness routines.",
    parentHandle: "personal-massagers",
  },
  {
    handle: "couples",
    name: "For Two",
    description: "Shared wellness pieces designed for partners, with discreet packaging and private billing.",
  },
  {
    handle: "shared",
    name: "Together",
    description: "Shared wellness accessories designed for two.",
    parentHandle: "couples",
  },
  {
    handle: "care",
    name: "Care",
    description: "Comfort gels, washes, and aftercare for intimate skin — calm formulas, discreetly shipped.",
  },
  {
    handle: "lubricants",
    name: "Comfort Gels",
    description: "Water-based gels and daily comfort formulas.",
    parentHandle: "care",
  },
  {
    handle: "accessories",
    name: "Accessories",
    description: "Charging docks, storage pouches, and discreet travel pieces for everyday care.",
  },
  {
    handle: "storage",
    name: "Travel and Storage",
    description: "Pouches, docks, and quiet storage.",
    parentHandle: "accessories",
  },
]

const SILICONE = "Medical-grade silicone"
const GEL = "Plant-based water gel"
const COTTON = "Organic cotton"
const ALUMINUM = "Anodized aluminum"

const TAG = {
  quiet: "Quiet",
  waterproof: "Waterproof",
  rechargeable: "Rechargeable",
  travel: "Travel-friendly",
  fragrance: "Fragrance-free",
  bodySafe: "Body-safe",
} as const

const SUPPLIER = {
  nordic: "Nordic Wellness Co",
  atelier: "Atelier Care Ltd",
  harbor: "Harbor Intimate Goods",
} as const

function colorProduct(
  base: Omit<CatalogProduct, "optionTitle" | "optionValues" | "variants"> & {
    colors: string[]
    eur: number
  }
): CatalogProduct {
  const { colors, eur, ...product } = base
  const stock = product.fulfillment === "own_stock" ? 80 : 999
  return {
    ...product,
    optionTitle: "Color",
    optionValues: colors,
    variants: colors.map((color) => ({
      title: color,
      sku: `${product.handle.replace(/-/g, "_").toUpperCase()}-${color.toUpperCase()}`,
      options: { Color: color },
      eur,
      stock,
    })),
  }
}

function sizeProduct(
  base: Omit<CatalogProduct, "optionTitle" | "optionValues" | "variants"> & {
    sizes: string[]
    eur: number
  }
): CatalogProduct {
  const { sizes, eur, ...product } = base
  const stock = product.fulfillment === "own_stock" ? 120 : 999
  return {
    ...product,
    optionTitle: "Size",
    optionValues: sizes,
    variants: sizes.map((size) => ({
      title: size,
      sku: `${product.handle.replace(/-/g, "_").toUpperCase()}-${size.toUpperCase()}`,
      options: { Size: size },
      eur,
      stock,
    })),
  }
}

function standardProduct(
  base: Omit<CatalogProduct, "optionTitle" | "optionValues" | "variants"> & {
    eur: number
  }
): CatalogProduct {
  const { eur, ...product } = base
  const stock = product.fulfillment === "own_stock" ? 90 : 999
  return {
    ...product,
    optionTitle: "Finish",
    optionValues: ["Standard"],
    variants: [
      {
        title: "Standard",
        sku: `${product.handle.replace(/-/g, "_").toUpperCase()}-STD`,
        options: { Finish: "Standard" },
        eur,
        stock,
      },
    ],
  }
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  colorProduct({
    handle: "aura-pebble",
    title: "Aura Pebble Massager",
    description:
      "A palm-sized personal massager with a rounded pebble shape and a near-silent motor. Medical-grade silicone, USB-C charge, and a matte finish that sits quietly on a nightstand.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "DE",
    weight: 118,
    length: 95,
    width: 48,
    height: 32,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    isBestseller: true,
    colors: ["Blush", "Slate"],
    eur: 89,
  }),
  standardProduct({
    handle: "lilt-curve",
    title: "Lilt Curve Wand",
    description:
      "A lightweight wand with a flexible neck for broader, slower strokes. Soft-touch silicone and three intensity ramps designed for longer evening sessions.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "DE",
    weight: 210,
    length: 220,
    width: 45,
    height: 45,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    eur: 129,
  }),
  colorProduct({
    handle: "hush-mini",
    title: "Hush Mini Massager",
    description:
      "A compact everyday massager that fits in a travel pouch. One-button control, splash-resistant body, and a 90-minute charge cycle.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "PT",
    weight: 72,
    length: 78,
    width: 32,
    height: 32,
    tags: [TAG.bodySafe, TAG.travel, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    colors: ["Ivory", "Blush"],
    eur: 59,
  }),
  standardProduct({
    handle: "nora-pulse",
    title: "Nora Pulse Wand",
    description:
      "A full-size wand with a broad head and a deep, even pulse. Weighted handle for less grip fatigue during longer use.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "DE",
    weight: 340,
    length: 240,
    width: 58,
    height: 58,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    isBestseller: true,
    eur: 149,
  }),
  colorProduct({
    handle: "ember-soft",
    title: "Ember Soft Touch Massager",
    description:
      "A tapered personal massager with a velvety silicone coat. Five patterns, memory on last setting, and a magnetic charge pin.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "CN",
    weight: 96,
    length: 140,
    width: 34,
    height: 34,
    tags: [TAG.bodySafe, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    colors: ["Slate", "Ivory"],
    eur: 79,
  }),
  standardProduct({
    handle: "willow-slim",
    title: "Willow Slim Massager",
    description:
      "A slim, slightly curved massager for precise pressure. Body-safe silicone and a lock switch for bags and drawers.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "PT",
    weight: 68,
    length: 155,
    width: 28,
    height: 28,
    tags: [TAG.bodySafe, TAG.travel],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 69,
  }),
  standardProduct({
    handle: "cala-quiet",
    title: "Cala Quiet Massager",
    description:
      "Engineered for low noise in shared walls. A dense motor housing and a rounded tip that stays comfortable at higher settings.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "DE",
    weight: 124,
    length: 110,
    width: 40,
    height: 40,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    eur: 99,
  }),
  standardProduct({
    handle: "drift-pebble",
    title: "Drift Travel Massager",
    description:
      "A pocket massager with a travel lock and a fabric sleeve. Charges from a laptop USB port in under two hours.",
    categoryHandle: "personal",
    type: "Personal Massager",
    material: SILICONE,
    origin: "CN",
    weight: 54,
    length: 70,
    width: 30,
    height: 30,
    tags: [TAG.bodySafe, TAG.travel, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 49,
  }),
  colorProduct({
    handle: "twin-arc",
    title: "Twin Arc Dual Massager",
    description:
      "A dual-zone massager with independent motors and a flexible inner arm. Quiet enough for late hours, with a satin silicone finish.",
    categoryHandle: "dual",
    type: "Dual Massager",
    material: SILICONE,
    origin: "DE",
    weight: 186,
    length: 165,
    width: 52,
    height: 38,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable, TAG.waterproof],
    fulfillment: "own_stock",
    isBestseller: true,
    colors: ["Blush", "Slate"],
    eur: 159,
  }),
  standardProduct({
    handle: "helix-pair",
    title: "Helix Pair Massager",
    description:
      "Two contact points that move together on a shared motor. A simpler dual shape for people who want fewer buttons.",
    categoryHandle: "dual",
    type: "Dual Massager",
    material: SILICONE,
    origin: "PT",
    weight: 172,
    length: 158,
    width: 50,
    height: 36,
    tags: [TAG.bodySafe, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 139,
  }),
  standardProduct({
    handle: "luna-dual",
    title: "Luna Dual Comfort Massager",
    description:
      "A softer dual massager with a wider outer pad. Waterproof to IPX7 for the shower, magnetic charge on the base.",
    categoryHandle: "dual",
    type: "Dual Massager",
    material: SILICONE,
    origin: "CN",
    weight: 168,
    length: 150,
    width: 55,
    height: 40,
    tags: [TAG.bodySafe, TAG.waterproof, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 119,
  }),
  standardProduct({
    handle: "vale-together",
    title: "Vale Together Massager",
    description:
      "Our most adjustable dual massager: a sliding arm and ten patterns. Packed in a recycled fiber box with a fabric pouch.",
    categoryHandle: "dual",
    type: "Dual Massager",
    material: SILICONE,
    origin: "DE",
    weight: 198,
    length: 170,
    width: 54,
    height: 40,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    eur: 169,
  }),
  sizeProduct({
    handle: "two-of-us-ring",
    title: "Two of Us Couples Ring",
    description:
      "A stretch silicone ring for shared sessions. Smooth inner edge, body-safe formula, and a low-profile outer band.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "PT",
    weight: 28,
    length: 50,
    width: 50,
    height: 12,
    tags: [TAG.bodySafe],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    sizes: ["S", "M"],
    eur: 45,
  }),
  colorProduct({
    handle: "kindred-remote",
    title: "Kindred Remote Massager",
    description:
      "A wearable couples massager with a simple remote. Short-range radio, not an app, so nothing lives on a phone.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "DE",
    weight: 86,
    length: 80,
    width: 42,
    height: 28,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "own_stock",
    isBestseller: true,
    colors: ["Blush", "Slate"],
    eur: 119,
  }),
  standardProduct({
    handle: "sync-pulse",
    title: "Sync Pulse Shared Massager",
    description:
      "Two linked massagers that share a pulse pattern. Useful for partners who want the same rhythm without a screen.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "CN",
    weight: 140,
    length: 90,
    width: 40,
    height: 30,
    tags: [TAG.bodySafe, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 99,
  }),
  standardProduct({
    handle: "we-set-kit",
    title: "We Set Starter Kit",
    description:
      "A two-piece starter set: one personal massager and one shared ring, packed in a discreet sleeve. Includes a care cloth.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "DE",
    weight: 260,
    length: 180,
    width: 120,
    height: 50,
    tags: [TAG.bodySafe, TAG.travel],
    fulfillment: "own_stock",
    eur: 179,
  }),
  sizeProduct({
    handle: "gentle-hold",
    title: "Gentle Hold Couples Aid",
    description:
      "A soft, flexible aid for closer contact. Medical-grade silicone, boiled-clean compatible, no electronics.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "PT",
    weight: 64,
    length: 120,
    width: 70,
    height: 40,
    tags: [TAG.bodySafe],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    sizes: ["M", "L"],
    eur: 39,
  }),
  standardProduct({
    handle: "hush-shared",
    title: "Hush Shared Massager",
    description:
      "A slim shared massager with a whisper motor. Designed to sit comfortably between two people without bulky hardware.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "CN",
    weight: 74,
    length: 95,
    width: 35,
    height: 22,
    tags: [TAG.bodySafe, TAG.quiet, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 89,
  }),
  standardProduct({
    handle: "orbit-remote",
    title: "Orbit Remote Wand",
    description:
      "A small wand plus a pebble remote. Three buttons only: slower, faster, off. Charge both on one dock.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "PT",
    weight: 152,
    length: 160,
    width: 40,
    height: 40,
    tags: [TAG.bodySafe, TAG.rechargeable],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 135,
  }),
  standardProduct({
    handle: "pair-care-kit",
    title: "Pair Care Evening Kit",
    description:
      "A gel, a cloth, and a shared massager sleeve for an unhurried evening. Neutral packaging with no product silhouette.",
    categoryHandle: "shared",
    type: "Couples Accessory",
    material: SILICONE,
    origin: "DE",
    weight: 220,
    length: 160,
    width: 110,
    height: 45,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 75,
  }),
  sizeProduct({
    handle: "silk-water",
    title: "Silk Water Comfort Gel",
    description:
      "A light, water-based gel that dries clear. pH-balanced, fragrance-free, and compatible with silicone wellness tools.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "DE",
    weight: 80,
    length: 40,
    width: 40,
    height: 120,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "own_stock",
    sizes: ["50ml", "100ml"],
    eur: 22,
  }),
  standardProduct({
    handle: "olive-aloe",
    title: "Olive Aloe Intimate Gel",
    description:
      "Aloe and olive unsaponifiables in a water gel. A slightly richer slip for longer sessions, still toy-safe.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "PT",
    weight: 70,
    length: 38,
    width: 38,
    height: 115,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 24,
  }),
  sizeProduct({
    handle: "warm-glow",
    title: "Warm Glow Comfort Gel",
    description:
      "A warming water gel that stays mild on sensitive skin. No menthol, no fragrance, no oils that stain fabric.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "DE",
    weight: 78,
    length: 40,
    width: 40,
    height: 120,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    sizes: ["50ml", "100ml"],
    eur: 28,
  }),
  standardProduct({
    handle: "clean-rinse",
    title: "Clean Rinse Intimate Wash",
    description:
      "A sulfate-free wash for intimate skin and wellness tools. Rinses without a film and leaves no perfume trail.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "DE",
    weight: 210,
    length: 55,
    width: 55,
    height: 160,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 26,
  }),
  standardProduct({
    handle: "after-balm",
    title: "After Care Balm",
    description:
      "A thin balm for after a session. Panthenol and squalane, no essential oils. A little goes a long way.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "DE",
    weight: 42,
    length: 50,
    width: 50,
    height: 40,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "own_stock",
    eur: 32,
  }),
  standardProduct({
    handle: "ph-calm",
    title: "pH Calm Daily Gel",
    description:
      "A daily comfort gel with a lactic-acid buffer. Meant for ordinary days, not as a substitute for medical care.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "PT",
    weight: 68,
    length: 38,
    width: 38,
    height: 110,
    tags: [TAG.bodySafe, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 29,
  }),
  standardProduct({
    handle: "rest-oil",
    title: "Rest Body Oil",
    description:
      "A dry body oil for shoulders and thighs, not for internal use or silicone tools. Unscented, fast-absorbing.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: "Plant squalane oil",
    origin: "FR",
    weight: 90,
    length: 40,
    width: 40,
    height: 130,
    tags: [TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 34,
  }),
  standardProduct({
    handle: "travel-care-trio",
    title: "Travel Care Trio",
    description:
      "Three 20 ml bottles: comfort gel, rinse, and after balm. TSA-friendly and packed in a matte sleeve with no product art.",
    categoryHandle: "lubricants",
    type: "Intimate Care",
    material: GEL,
    origin: "DE",
    weight: 110,
    length: 140,
    width: 80,
    height: 40,
    tags: [TAG.bodySafe, TAG.travel, TAG.fragrance],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 42,
  }),
  colorProduct({
    handle: "quiet-pouch",
    title: "Quiet Travel Pouch",
    description:
      "A padded pouch with a muffled zipper. Holds a compact massager plus a cloth. Outer fabric looks like a glasses case.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: COTTON,
    origin: "PT",
    weight: 48,
    length: 160,
    width: 90,
    height: 30,
    tags: [TAG.travel],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    colors: ["Blush", "Slate", "Ivory"],
    eur: 28,
  }),
  colorProduct({
    handle: "charge-dock",
    title: "Charge Dock Stand",
    description:
      "A weighted dock that charges magnetic pins upright. Cable exits the back so the nightstand stays clear.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: ALUMINUM,
    origin: "DE",
    weight: 240,
    length: 80,
    width: 80,
    height: 45,
    tags: [TAG.rechargeable],
    fulfillment: "own_stock",
    colors: ["Slate", "Ivory"],
    eur: 39,
  }),
  standardProduct({
    handle: "dry-stand",
    title: "Dry Stand Rest",
    description:
      "A ceramic rest for air-drying washed tools. Uncoated, dishwasher-safe, no brand mark on the outside.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: "Glazed ceramic",
    origin: "PT",
    weight: 180,
    length: 90,
    width: 70,
    height: 40,
    tags: [TAG.bodySafe],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 22,
  }),
  standardProduct({
    handle: "care-cloth",
    title: "Care Cloth Pair",
    description:
      "Two organic cotton cloths for wiping wellness tools. Undyed, machine-washable, no printed logo.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: COTTON,
    origin: "PT",
    weight: 36,
    length: 200,
    width: 200,
    height: 4,
    tags: [TAG.bodySafe],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 21,
  }),
  standardProduct({
    handle: "storage-case",
    title: "Discreet Storage Case",
    description:
      "A hard case that looks like a toiletry tin. Foam insert, lockable zipper, and no window on the lid.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: ALUMINUM,
    origin: "CN",
    weight: 310,
    length: 220,
    width: 140,
    height: 60,
    tags: [TAG.travel],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    eur: 35,
  }),
  standardProduct({
    handle: "usb-cable",
    title: "Soft USB Charge Cable",
    description:
      "A braided USB-C cable with a magnetic wellness-tool tip. 80 cm, snag-resistant jacket.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: "Braided nylon",
    origin: "CN",
    weight: 24,
    length: 800,
    width: 8,
    height: 8,
    tags: [TAG.rechargeable, TAG.travel],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 20,
  }),
  standardProduct({
    handle: "travel-kit",
    title: "Travel Care Kit",
    description:
      "Pouch, cloth, and a 20 ml gel in one kit. Packed as a toiletry set so hotel staff see nothing unusual.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: COTTON,
    origin: "DE",
    weight: 130,
    length: 180,
    width: 110,
    height: 40,
    tags: [TAG.travel, TAG.bodySafe],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 48,
  }),
  colorProduct({
    handle: "gift-sleeve",
    title: "Discreet Gift Sleeve",
    description:
      "A heavy paper sleeve with a cotton ribbon. No product name on the outside. Fits most Xandria boxes.",
    categoryHandle: "storage",
    type: "Travel Accessory",
    material: "Recycled paper",
    origin: "DE",
    weight: 40,
    length: 250,
    width: 180,
    height: 8,
    tags: [TAG.travel],
    fulfillment: "dropship",
    supplier: SUPPLIER.atelier,
    colors: ["Blush", "Ivory"],
    eur: 21,
  }),
]

export const catalogImages = (handle: string) =>
  [1, 2, 3].map((n) => ({
    url: `https://picsum.photos/seed/${handle}-${n}/800/800`,
  }))

export const catalogPrices = (eur: number) => [
  { amount: eur, currency_code: "eur" as const },
  { amount: Math.round(eur * 1.1), currency_code: "usd" as const },
]
