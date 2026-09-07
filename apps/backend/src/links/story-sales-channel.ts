import SalesChannelModule from "@medusajs/medusa/sales-channel"
import { defineLink } from "@medusajs/framework/utils"

import StoryModule from "../modules/story"

export default defineLink(
  StoryModule.linkable.story,
  SalesChannelModule.linkable.salesChannel
)
