import SalesChannelModule from "@medusajs/medusa/sales-channel"
import { defineLink } from "@medusajs/framework/utils"

import StoryModule from "../modules/story"

// A story belongs to exactly one sales channel, but a channel has many
// stories. Plain linkables default to isList: false on BOTH sides, which
// Medusa treats as one-to-one: with the two seeded stories already linked
// to Pet Storefront, any new story failed to save with
// "Cannot create multiple links between 'story' and 'sales_channel'".
// isList here describes the side as seen from the other entity:
// stories are a list from a channel's view, the channel is a single
// from a story's view.
export default defineLink(
  { linkable: StoryModule.linkable.story, isList: true },
  { linkable: SalesChannelModule.linkable.salesChannel, isList: false }
)
