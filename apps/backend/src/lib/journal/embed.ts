import { MedusaError } from "@medusajs/framework/utils"

const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
])

const VIMEO_HOSTS = new Set(["vimeo.com", "www.vimeo.com", "player.vimeo.com"])

export function isAllowlistedEmbedHost(hostname: string): boolean {
  const host = hostname.toLowerCase()
  return YOUTUBE_HOSTS.has(host) || VIMEO_HOSTS.has(host)
}

export function parseOperatorMediaUrl(
  raw: string | null | undefined
): URL | null {
  if (typeof raw !== "string" || !raw.trim()) {
    return null
  }
  try {
    const url = new URL(raw.trim())
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return null
    }
    return url
  } catch {
    return null
  }
}

export function deriveEmbedUrl(raw: string | null | undefined): string | null {
  const url = parseOperatorMediaUrl(raw)
  if (!url || !isAllowlistedEmbedHost(url.hostname)) {
    return null
  }

  const host = url.hostname.toLowerCase()
  if (YOUTUBE_HOSTS.has(host)) {
    const id = youtubeIdFromUrl(url)
    return id ? `https://www.youtube.com/embed/${id}` : null
  }

  const vimeoId = vimeoIdFromUrl(url)
  return vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : null
}

export function assertAllowlistedEmbedUrl(
  raw: string | null | undefined
): string {
  const embed = deriveEmbedUrl(raw)
  if (!embed) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Embed URL must be a YouTube or Vimeo link."
    )
  }
  return embed
}

function youtubeIdFromUrl(url: URL): string | null {
  const host = url.hostname.toLowerCase()
  if (host === "youtu.be") {
    return firstPathSegment(url.pathname)
  }
  if (url.pathname.startsWith("/embed/")) {
    return firstPathSegment(url.pathname.replace("/embed", ""))
  }
  if (url.pathname.startsWith("/shorts/")) {
    return firstPathSegment(url.pathname.replace("/shorts", ""))
  }
  const fromQuery = url.searchParams.get("v")
  return fromQuery && isMediaId(fromQuery) ? fromQuery : null
}

function vimeoIdFromUrl(url: URL): string | null {
  const parts = url.pathname.split("/").filter(Boolean)
  if (url.hostname.toLowerCase() === "player.vimeo.com") {
    if (parts[0] === "video" && isMediaId(parts[1] ?? "")) {
      return parts[1]
    }
    return null
  }
  const id = parts.find((part) => /^\d+$/.test(part))
  return id ?? null
}

function firstPathSegment(pathname: string): string | null {
  const segment = pathname.split("/").filter(Boolean)[0]
  return segment && isMediaId(segment) ? segment : null
}

function isMediaId(value: string): boolean {
  return /^[A-Za-z0-9_-]{6,20}$/.test(value) || /^\d{6,12}$/.test(value)
}
