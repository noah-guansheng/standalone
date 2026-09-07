const RETIRED_PREFIXES = [
  "import-",
  "quiet-massage-stone-seo-draft-",
] as const

const RETIRED_HANDLES = new Set([
  "interactive-treat-dispenser",
  "automatic-pet-feeder-cat-bowl-dog-bowl-pet-feeder-dog-food-bowl",
  "automatic-pet-feeder-pet-water-fountain-cat-bowl-pet-feeder-water-food-c",
  "automatic-pet-feeder-pet-water-fountain-pet-feeder-cat-food-bowl-pet",
  "cat-litter-box-fully-enclosed-anti-splash-oversized-pet",
  "cat-litter-box-semi-enclosed-anti-splash-extra-large-oversized",
  "dog-toy-squeaky-toy-chew-resistant-teeth-cleaning-pet",
  "pet-toy-dog-toy-chew-resistant-teeth-cleaning-pet",
  "pet-toy-squeaky-toy-chew-resistant-pet-dog",
])

/** Test, import leftover, and unpublished supplier handles. */
export function isRetiredProductHandle(handle?: string | null): boolean {
  if (!handle) {
    return false
  }
  if (RETIRED_HANDLES.has(handle)) {
    return true
  }
  return RETIRED_PREFIXES.some((prefix) => handle.startsWith(prefix))
}
