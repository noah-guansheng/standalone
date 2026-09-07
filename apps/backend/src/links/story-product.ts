import ProductModule from "@medusajs/medusa/product"
import { defineLink } from "@medusajs/framework/utils"

import StoryModule from "../modules/story"

export default defineLink(StoryModule.linkable.story, {
  linkable: ProductModule.linkable.product,
  isList: true,
})
