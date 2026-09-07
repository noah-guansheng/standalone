/** Store listing, category, collection and pagination copy. */
export const store = {
  storePage: {
    metaTitle: "Shop all | {brand}",
    metaDescription:
      "Body-safe intimate wellness essentials. Browse the full collection, filter by price, and sort by newest.",
    heading: "Shop all",
    subheading:
      "Every {brand} piece is body-safe, discreetly packaged, and shipped with care.",
  },
  emptyProducts: {
    title: "Nothing here yet",
    description:
      "No products match these filters. Try removing one, or browse the full collection.",
    actionLabel: "Show all products",
  },
  categoryPage: {
    metaTitle: "{name} | {brand}",
    metaDescriptionFallback: "{name} from the {brand} collection.",
    metaByHandle: {
      "personal-massagers":
        "Quiet personal massagers for solo wellness. Body-safe materials, discreet packaging, and private fulfillment from {brand}.",
      personal:
        "Everyday personal massagers for compact daily self-care. Discreet packaging and private fulfillment from {brand}.",
      dual:
        "Dual-comfort massagers with a softer pace for layered wellness routines. Discreetly shipped by {brand}.",
      couples:
        "Shared wellness pieces designed for partners. Body-safe materials and discreet packaging from {brand}.",
      shared:
        "Shared wellness accessories for two. Discreet packaging and private fulfillment from {brand}.",
      care:
        "Comfort gels, washes, and aftercare for intimate skin. Calm formulas, discreetly shipped by {brand}.",
      lubricants:
        "Water-based comfort gels and daily formulas. Discreet packaging from {brand}.",
      accessories:
        "Charging, storage, and discreet travel pieces for everyday care from {brand}.",
      storage:
        "Pouches, docks, and quiet storage for wellness essentials from {brand}.",
    },
  },
  collectionPage: {
    metaTitle: "{title} | {brand}",
    metaDescription: "{title} collection",
  },
  pagination: {
    ellipsis: "...",
  },
  refinement: {
    sortBy: "Sort by",
    price: "Price",
    options: "Options",
    optionFallback: "Option",
    sortOptions: {
      newestFirst: "Newest first",
      priceLowToHigh: "Price: low to high",
      priceHighToLow: "Price: high to low",
    },
    priceRanges: {
      under_25: "Under 25",
      "25_to_50": "25 to 50",
      "50_to_100": "50 to 100",
      over_100: "Over 100",
    },
  },
}
