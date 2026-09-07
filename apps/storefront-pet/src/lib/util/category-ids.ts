import { HttpTypes } from "@medusajs/types"

function collectFromChildren(category: HttpTypes.StoreProductCategory): string[] {
  const ids = [category.id]
  for (const child of category.category_children ?? []) {
    if (!child?.id) {
      continue
    }
    ids.push(
      ...collectFromChildren(child as HttpTypes.StoreProductCategory)
    )
  }
  return ids
}

function collectFromFlatList(
  rootId: string,
  all: HttpTypes.StoreProductCategory[]
): string[] {
  const childrenByParent = new Map<string, string[]>()
  for (const item of all) {
    const parentId = item.parent_category?.id
    if (!parentId || !item.id) {
      continue
    }
    const list = childrenByParent.get(parentId) ?? []
    list.push(item.id)
    childrenByParent.set(parentId, list)
  }

  const ids = [rootId]
  const stack = [...(childrenByParent.get(rootId) ?? [])]
  while (stack.length) {
    const id = stack.pop()!
    if (ids.includes(id)) {
      continue
    }
    ids.push(id)
    stack.push(...(childrenByParent.get(id) ?? []))
  }
  return ids
}

/** Parent category pages include products linked to any descendant. */
export function categoryAndDescendantIds(
  category: HttpTypes.StoreProductCategory,
  allCategories?: HttpTypes.StoreProductCategory[]
): string[] {
  const merged = new Set(collectFromChildren(category))
  if (allCategories?.length) {
    for (const id of collectFromFlatList(category.id, allCategories)) {
      merged.add(id)
    }
  }
  return Array.from(merged)
}
