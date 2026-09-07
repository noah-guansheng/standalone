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
    /** Handle-keyed SEO when Medusa category.description is empty. */
    metaByHandle: {
      dogs: "Shop dog food, toys, and everyday care for dogs at {brand}. Practical picks for walks, meals, and play.",
      "dog-food":
        "Browse dog food and treats at {brand}. Clear recipes for everyday feeding routines at home.",
      "dog-toys":
        "Find dog toys for chew, fetch, and enrichment at {brand}. Sturdy playthings for active dogs.",
      cats: "Shop cat food, toys, and everyday care for cats at {brand}. Soft routines for indoor and curious cats.",
      "cat-food":
        "Browse cat food and treats at {brand}. Clear recipes chosen for everyday feline feeding.",
      "cat-toys":
        "Find cat toys for chase, pounce, and enrichment at {brand}. Play picks for curious cats.",
      "cat-care":
        "Cat care essentials at {brand}: grooming, litter helpers, and daily comfort for cats at home.",
      "care-pets":
        "Pet care essentials for dogs and cats at {brand}: grooming, wellness, and everyday comfort.",
      "pet-grooming":
        "Pet grooming tools and care supplies at {brand}. Keep coats, nails, and skin routines simple.",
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
