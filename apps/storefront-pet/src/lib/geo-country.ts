import type { NextRequest } from "next/server"

/** Resolved storefront country after geo (or default). 30 days. */
export const GEO_COUNTRY_COOKIE = "_medusa_geo_country"

const GEO_COOKIE_MAX_AGE = 60 * 60 * 24 * 30
const LOOKUP_MS = 1500
const LOOKUP_CACHE_MS = 60 * 60 * 1000

const UNKNOWN_COUNTRY = new Set(["xx", "t1", "zz"])

const lookupCache = new Map<string, { country?: string; expires: number }>()

export function geoCookieOptions() {
  return {
    maxAge: GEO_COOKIE_MAX_AGE,
    path: "/",
    sameSite: "lax" as const,
  }
}

export function normalizeCountryCode(
  value?: string | null
): string | undefined {
  if (!value) {
    return undefined
  }
  const code = value.trim().toLowerCase()
  if (code.length !== 2 || UNKNOWN_COUNTRY.has(code)) {
    return undefined
  }
  return code
}

/**
 * Platform geo headers. Present on Vercel / Cloudflare / CloudFront.
 * Local `next dev` does not set these.
 */
export function countryFromGeoHeaders(request: NextRequest): string | undefined {
  const cfCountry = (request as NextRequest & { cf?: { country?: string } }).cf
    ?.country
  return (
    normalizeCountryCode(request.headers.get("cf-ipcountry")) ||
    normalizeCountryCode(cfCountry) ||
    normalizeCountryCode(request.headers.get("x-vercel-ip-country")) ||
    normalizeCountryCode(request.headers.get("cloudfront-viewer-country")) ||
    normalizeCountryCode(request.headers.get("fastly-client-country-code")) ||
    normalizeCountryCode(request.headers.get("x-country-code"))
  )
}

export function clientIpFromRequest(request: NextRequest): string | undefined {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const real = request.headers.get("x-real-ip")?.trim()
  const platformIp = (request as NextRequest & { ip?: string }).ip
  const ip = forwarded || real || platformIp || undefined
  if (!ip || isLoopback(ip)) {
    return undefined
  }
  return ip
}

function isLoopback(ip: string): boolean {
  return (
    ip === "::1" ||
    ip === "0:0:0:0:0:0:0:1" ||
    ip.startsWith("127.") ||
    ip.startsWith("::ffff:127.")
  )
}

/**
 * Look up a country from an IP. In development, calling with no IP uses this
 * machine's public egress (shopper IP is loopback). Never do that in
 * production: it would geo the datacenter, not the shopper.
 */
export async function lookupCountryFromIp(
  ip?: string
): Promise<string | undefined> {
  const cacheKey = ip || "egress"
  const cached = lookupCache.get(cacheKey)
  if (cached && cached.expires > Date.now()) {
    return cached.country
  }

  const country = await fetchIpWhoCountry(ip)
  lookupCache.set(cacheKey, {
    country,
    expires: Date.now() + LOOKUP_CACHE_MS,
  })
  return country
}

async function fetchIpWhoCountry(ip?: string): Promise<string | undefined> {
  const path = ip ? `/${encodeURIComponent(ip)}` : "/"
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), LOOKUP_MS)
  try {
    const response = await fetch(`https://ipwho.is${path}`, {
      signal: controller.signal,
      headers: { accept: "application/json" },
    })
    if (!response.ok) {
      return undefined
    }
    const body = (await response.json()) as {
      success?: boolean
      country_code?: string
    }
    if (body.success === false) {
      return undefined
    }
    return normalizeCountryCode(body.country_code)
  } catch {
    return undefined
  } finally {
    clearTimeout(timer)
  }
}

export function pickCountryInRegionMap(
  candidate: string | undefined,
  regionMap: Map<string, unknown>
): string | undefined {
  if (candidate && regionMap.has(candidate)) {
    return candidate
  }
  return undefined
}
