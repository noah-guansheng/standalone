/**
 * Pet catalog used by `pet-catalog-seed.ts`.
 *
 * Family-safe copy for dogs and cats: food, toys, and everyday care.
 * Handles must not collide with the adult wellness catalog.
 */

import type { CatalogCategory, CatalogProduct } from "./catalog-data"

export const ROWAN_PICKS_HANDLE = "rowan-picks"

/** 1688 leftovers that must stay unpublished and 301 to /store. */
export const RETIRED_PET_IMPORT_HANDLES = [
  "interactive-treat-dispenser",
  "automatic-pet-feeder-cat-bowl-dog-bowl-pet-feeder-dog-food-bowl",
  "automatic-pet-feeder-pet-water-fountain-cat-bowl-pet-feeder-water-food-c",
  "automatic-pet-feeder-pet-water-fountain-pet-feeder-cat-food-bowl-pet",
  "cat-litter-box-fully-enclosed-anti-splash-oversized-pet",
  "cat-litter-box-semi-enclosed-anti-splash-extra-large-oversized",
  "dog-toy-squeaky-toy-chew-resistant-teeth-cleaning-pet",
  "pet-toy-dog-toy-chew-resistant-teeth-cleaning-pet",
  "pet-toy-squeaky-toy-chew-resistant-pet-dog",
] as const

export const PET_SALES_CHANNEL_NAME = "Pet Storefront"

export const PET_API_KEY_TITLE = "Pet Storefront"

export const PET_CATALOG_CATEGORIES: CatalogCategory[] = [
  {
    handle: "dogs",
    name: "Dogs",
    description: "Food, toys, and everyday supplies for dogs.",
  },
  {
    handle: "dog-food",
    name: "Dog Food",
    description: "Dry food, wet food, and treats for dogs.",
    parentHandle: "dogs",
  },
  {
    handle: "dog-toys",
    name: "Dog Toys",
    description: "Chews and play toys for daily walks and rest time.",
    parentHandle: "dogs",
  },
  {
    handle: "cats",
    name: "Cats",
    description: "Food, toys, and everyday supplies for cats.",
  },
  {
    handle: "cat-food",
    name: "Cat Food",
    description: "Dry food, wet food, and treats for cats.",
    parentHandle: "cats",
  },
  {
    handle: "cat-care",
    name: "Cat Care",
    description: "Litter and grooming supplies for indoor cats.",
    parentHandle: "cats",
  },
  {
    handle: "cat-toys",
    name: "Cat Toys",
    description: "Lightweight toys for indoor play.",
    parentHandle: "cats",
  },
  {
    handle: "care-pets",
    name: "Care",
    description: "Grooming and daily care for dogs and cats.",
  },
  {
    handle: "pet-grooming",
    name: "Grooming",
    description: "Brushes and coat care for dogs and cats.",
    parentHandle: "care-pets",
  },
]

const TAG = {
  daily: "Daily",
  vet: "Vet-informed",
  indoor: "Indoor",
  easyOpen: "Easy-open",
} as const

const SUPPLIER = {
  nordic: "Nordic Pet Supply",
  harbor: "Harbor Pet Goods",
} as const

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
      sku: `${product.handle.replace(/-/g, "_").toUpperCase()}-${size.replace(/\s+/g, "").toUpperCase()}`,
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

export const PET_CATALOG_PRODUCTS: CatalogProduct[] = [
  sizeProduct({
    handle: "meadow-kibble",
    title: "Meadow Dry Dog Food",
    description:
      "A complete dry recipe with chicken and rice for adult dogs. Crunchy kibble in a resealable bag for daily feeding.",
    categoryHandle: "dog-food",
    type: "Dog Food",
    material: "Chicken and rice kibble",
    origin: "DE",
    weight: 2000,
    tags: [TAG.daily, TAG.vet],
    fulfillment: "own_stock",
    sizes: ["2 kg", "5 kg"],
    eur: 22,
  }),
  standardProduct({
    handle: "brook-stew",
    title: "Brook Wet Dog Food",
    description:
      "A slow-cooked wet recipe with turkey and vegetables. Easy to serve as a full meal or mixed with dry food.",
    categoryHandle: "dog-food",
    type: "Dog Food",
    material: "Turkey stew in gravy",
    origin: "NL",
    weight: 400,
    tags: [TAG.daily, TAG.easyOpen],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 3.5,
  }),
  standardProduct({
    handle: "cedar-tug",
    title: "Cedar Rope Tug",
    description:
      "A sturdy cotton rope toy for fetch and gentle tug play. Knotted ends are easy to hold on walks.",
    categoryHandle: "dog-toys",
    type: "Dog Toy",
    material: "Cotton rope",
    origin: "PT",
    weight: 180,
    length: 320,
    width: 60,
    height: 60,
    tags: [TAG.daily],
    fulfillment: "own_stock",
    eur: 12,
    isBestseller: true,
  }),
  sizeProduct({
    handle: "orchard-bites",
    title: "Orchard Dog Treats",
    description:
      "Soft training bites made with apple and chicken. Small pieces for pocket treats on walks.",
    categoryHandle: "dog-food",
    type: "Dog Food",
    material: "Chicken and apple bites",
    origin: "DE",
    weight: 200,
    tags: [TAG.daily, TAG.easyOpen],
    fulfillment: "own_stock",
    sizes: ["200 g", "500 g"],
    eur: 8,
  }),
  sizeProduct({
    handle: "heather-kibble",
    title: "Heather Dry Cat Food",
    description:
      "A complete dry recipe with salmon for adult cats. Small kibble sized for indoor feeding.",
    categoryHandle: "cat-food",
    type: "Cat Food",
    material: "Salmon and rice kibble",
    origin: "DE",
    weight: 1500,
    tags: [TAG.daily, TAG.vet, TAG.indoor],
    fulfillment: "own_stock",
    sizes: ["1.5 kg", "3 kg"],
    eur: 18,
  }),
  standardProduct({
    handle: "mist-pate",
    title: "Mist Wet Cat Food",
    description:
      "A smooth pate with chicken for adult cats. Single-serve trays that are simple to open at mealtime.",
    categoryHandle: "cat-food",
    type: "Cat Food",
    material: "Chicken pate",
    origin: "NL",
    weight: 85,
    tags: [TAG.daily, TAG.easyOpen, TAG.indoor],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    eur: 1.8,
  }),
  standardProduct({
    handle: "garden-nibbles",
    title: "Garden Cat Treats",
    description:
      "Crunchy treats with chicken for indoor cats. A small bag for reward moments during play.",
    categoryHandle: "cat-food",
    type: "Cat Food",
    material: "Chicken crunch treats",
    origin: "DE",
    weight: 60,
    tags: [TAG.daily, TAG.indoor],
    fulfillment: "own_stock",
    eur: 5,
  }),
  sizeProduct({
    handle: "clay-litter",
    title: "Clay Clumping Litter",
    description:
      "A low-dust clumping clay litter for indoor cats. Forms firm clumps that are easy to scoop each day.",
    categoryHandle: "cat-care",
    type: "Pet Care",
    material: "Natural clay",
    origin: "ES",
    weight: 5000,
    tags: [TAG.indoor, TAG.daily],
    fulfillment: "dropship",
    supplier: SUPPLIER.harbor,
    sizes: ["5 kg", "10 kg"],
    eur: 14,
    isBestseller: true,
  }),
  standardProduct({
    handle: "grove-brush",
    title: "Grove Grooming Brush",
    description:
      "A dual-sided brush for dogs and cats. Soft pins for daily coat care and a firm side for loose hair.",
    categoryHandle: "pet-grooming",
    type: "Pet Care",
    material: "Beech wood and steel pins",
    origin: "DE",
    weight: 140,
    length: 190,
    width: 80,
    height: 40,
    tags: [TAG.daily, TAG.vet],
    fulfillment: "own_stock",
    eur: 16,
    isBestseller: true,
  }),
  standardProduct({
    handle: "pine-ball",
    title: "Pine Feather Ball",
    description:
      "A lightweight felt ball with a feather tail for indoor cats. Sized for batting across hard floors.",
    categoryHandle: "cat-toys",
    type: "Cat Toy",
    material: "Wool felt and feathers",
    origin: "PT",
    weight: 30,
    length: 80,
    width: 80,
    height: 80,
    tags: [TAG.indoor],
    fulfillment: "dropship",
    supplier: SUPPLIER.nordic,
    eur: 7,
    isBestseller: true,
  }),
  standardProduct({
    handle: "grooming-play-set",
    title: "Grooming Play Set",
    description:
      "A Grove grooming brush and Cedar rope tug together. Daily coat care and a walk toy in one set.",
    categoryHandle: "pet-grooming",
    type: "Pet Care",
    material: "Beech wood, steel pins, and cotton rope",
    origin: "DE",
    weight: 320,
    length: 320,
    width: 80,
    height: 60,
    tags: [TAG.daily],
    fulfillment: "own_stock",
    eur: 24.9,
  }),
  standardProduct({
    handle: "cat-care-set",
    title: "Cat Care Set",
    description:
      "Clay clumping litter and Garden cat treats together. Everyday indoor care in one set.",
    categoryHandle: "cat-care",
    type: "Pet Care",
    material: "Natural clay and chicken crunch treats",
    origin: "ES",
    weight: 5060,
    tags: [TAG.indoor, TAG.daily],
    fulfillment: "own_stock",
    eur: 18.9,
  }),
]
