import { isPetSalesChannelName } from "../support-chat/prompts"
import type { StoryChannelKind } from "./types"

export function storyChannelKind(
  channelName: string | null | undefined
): StoryChannelKind {
  return isPetSalesChannelName(channelName) ? "pet" : "adult"
}

export function isAdultStoryChannel(
  channelName: string | null | undefined
): boolean {
  return storyChannelKind(channelName) === "adult"
}

export function storyVisibleToChannels(
  storyChannelId: string | null | undefined,
  channelIds: string[]
): boolean {
  return Boolean(storyChannelId && channelIds.includes(storyChannelId))
}
