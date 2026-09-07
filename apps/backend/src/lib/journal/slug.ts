export function slugifyHandle(value: string | null | undefined): string {
  if (typeof value !== "string") {
    return ""
  }
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
}

export function nextUniqueHandle(
  base: string,
  taken: Set<string>,
  excludeId?: string
): string {
  const handle = slugifyHandle(base) || "story"
  if (!taken.has(handle)) {
    return handle
  }
  for (let index = 2; index < 1000; index += 1) {
    const candidate = `${handle}-${index}`
    if (!taken.has(candidate)) {
      return candidate
    }
  }
  return excludeId
    ? `${handle}-${excludeId.slice(-6)}`
    : `${handle}-${Date.now().toString(36)}`
}
