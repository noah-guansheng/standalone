import ProductModule from "@medusajs/medusa/product"
import { defineLink } from "@medusajs/framework/utils"

import StoryModule from "../modules/story"

// Many-to-many: a story links many products, and a product may appear in
// many stories (reviews and buying guides reuse the same products).
// The previous definition left the story side as a plain linkable
// (isList: false), which Medusa treats as "one product belongs to at most
// one story" — that would have blocked the buying guides, which link
// products already used by the single-product reviews.
export default defineLink(
  { linkable: StoryModule.linkable.story, isList: true },
  { linkable: ProductModule.linkable.product, isList: true }
)
