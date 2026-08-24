/** Store listing, category, collection and pagination copy. */
export const store = {
  storePage: {
    metaTitle: "Shop all | {brand}",
    metaDescription:
      "Food, toys, and everyday care for dogs and cats. Browse the full collection, filter by price, and sort by newest.",
    heading: "Shop all",
    subheading:
      "Every {brand} product is chosen for clear ingredients, sturdy make, and tracked delivery.",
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
