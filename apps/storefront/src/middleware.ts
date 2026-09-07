import { HttpTypes } from "@medusajs/types"
import { NextRequest, NextResponse } from "next/server"

import { COUNTRY_HEADER } from "@lib/i18n/constants"
import {
  GEO_COUNTRY_COOKIE,
  clientIpFromRequest,
  countryFromGeoHeaders,
  geoCookieOptions,
  lookupCountryFromIp,
  normalizeCountryCode,
  pickCountryInRegionMap,
} from "@lib/geo-country"
import { isIndexableCountry } from "@lib/seo/indexable-country"
import { isRetiredProductHandle } from "@lib/util/retired-product"
import { AGE_GATE_COOKIE } from "@lib/brand"

const BACKEND_URL = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
const PUBLISHABLE_API_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
const DEFAULT_REGION = process.env.NEXT_PUBLIC_DEFAULT_REGION || "dk"

const regionMapCache = {
  regionMap: new Map<string, HttpTypes.StoreRegion>(),
  regionMapUpdated: Date.now(),
}

async function getRegionMap(cacheId: string) {
  const { regionMap, regionMapUpdated } = regionMapCache

  if (!BACKEND_URL) {
    throw new Error(
      "Middleware.ts: Error fetching regions. Did you set up regions in your Medusa Admin and define a NEXT_PUBLIC_MEDUSA_BACKEND_URL environment variable."
    )
  }

  if (
    !regionMap.keys().next().value ||
    regionMapUpdated < Date.now() - 3600 * 1000
  ) {
    // Fetch regions from Medusa. We can't use the JS client here because middleware is running on Edge and the client needs a Node environment.
    const response = await fetch(`${BACKEND_URL}/store/regions`, {
      method: "GET",
      headers: {
        "x-publishable-api-key": PUBLISHABLE_API_KEY!,
      },
      next: {
        revalidate: 3600,
        tags: [`regions-${cacheId}`],
      },
      cache: "force-cache",
    })

    if (!response.ok) {
      throw new Error(`Backend returned ${response.status}`)
    }

    const json = await response.json()

    const { regions } = json

    if (!regions?.length) {
      return new Map<string, HttpTypes.StoreRegion>()
    }

    // Create a map of country codes to regions.
    regions.forEach((region: HttpTypes.StoreRegion) => {
      region.countries?.forEach((c) => {
        regionMapCache.regionMap.set(c.iso_2 ?? "", region)
      })
    })

    regionMapCache.regionMapUpdated = Date.now()
  }

  return regionMapCache.regionMap
}

/**
 * Resolve a Medusa country code for this request.
 * URL wins (shared links). Then cookie, platform geo headers, IP lookup.
 * Only countries attached to a Medusa region are used; others fall back.
 */
async function getCountryCode(
  request: NextRequest,
  regionMap: Map<string, HttpTypes.StoreRegion | number>
) {
  const urlCountryCode = normalizeCountryCode(
    request.nextUrl.pathname.split("/")[1]
  )
  const urlMatch = pickCountryInRegionMap(urlCountryCode, regionMap)
  if (urlMatch) {
    return urlMatch
  }

  const headerMatch = pickCountryInRegionMap(
    countryFromGeoHeaders(request),
    regionMap
  )
  if (headerMatch) {
    return headerMatch
  }

  const cookieMatch = pickCountryInRegionMap(
    normalizeCountryCode(request.cookies.get(GEO_COUNTRY_COOKIE)?.value),
    regionMap
  )
  if (cookieMatch) {
    return cookieMatch
  }

  const clientIp = clientIpFromRequest(request)
  const allowEgressLookup =
    process.env.NODE_ENV === "development" && !clientIp
  if (clientIp || allowEgressLookup) {
    const lookedUp = pickCountryInRegionMap(
      await lookupCountryFromIp(clientIp),
      regionMap
    )
    if (lookedUp) {
      return lookedUp
    }
  }

  if (regionMap.has(DEFAULT_REGION)) {
    return DEFAULT_REGION
  }
  return regionMap.keys().next().value
}

function applyRobotsHeader(response: NextResponse, country: string) {
  if (!isIndexableCountry(country)) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow")
  }
  return response
}

function redirectRetiredProduct(request: NextRequest, country: string) {
  const parts = request.nextUrl.pathname.split("/").filter(Boolean)
  let handle: string | undefined
  let countryInPath: string | undefined
  if (parts[0] === "products" && parts[1]) {
    handle = decodeURIComponent(parts[1])
  } else if (parts[1] === "products" && parts[2]) {
    countryInPath = parts[0]
    handle = decodeURIComponent(parts[2])
  }
  if (!handle || !isRetiredProductHandle(handle)) {
    return null
  }
  const url = request.nextUrl.clone()
  url.pathname = `/${(countryInPath || country).toLowerCase()}/store`
  url.search = ""
  return applyRobotsHeader(
    NextResponse.redirect(url, 301),
    countryInPath || country
  )
}


/** Mark HTML navigations missing age verification for downstream layouts. */
function withAgeGateHeader(request: NextRequest, headers: Headers) {
  const verified = Boolean(request.cookies.get(AGE_GATE_COOKIE)?.value?.trim())
  headers.set("x-age-verified", verified ? "1" : "0")
  return verified
}

/**
 * Middleware to handle region selection and onboarding status.
 */
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.includes(".")) {
    return NextResponse.next()
  }

  const retired = redirectRetiredProduct(
    request,
    DEFAULT_REGION
  )
  if (retired) {
    return retired
  }

  const cacheIdCookie = request.cookies.get("_medusa_cache_id")
  const cacheId = cacheIdCookie?.value || crypto.randomUUID()

  const regionMap = await getRegionMap(cacheId)
  const countryCode = await getCountryCode(request, regionMap)

  // if the url has the country, use it, otherwise use the default region
  const country = countryCode || DEFAULT_REGION
  const firstPathSegment = request.nextUrl.pathname.split("/")[1]?.toLowerCase()
  const urlHasCountry = firstPathSegment === country.toLowerCase()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set(COUNTRY_HEADER, country)
  withAgeGateHeader(request, requestHeaders)

  if (urlHasCountry) {
    if (!cacheIdCookie) {
      const response = NextResponse.next({ request: { headers: requestHeaders } })
      response.cookies.set("_medusa_cache_id", cacheId, {
        maxAge: 60 * 60 * 24,
      })
      return applyRobotsHeader(response, country)
    }
    return applyRobotsHeader(
      NextResponse.next({ request: { headers: requestHeaders } }),
      country
    )
  }

  // if the url doesn't have the country, redirect to it
  const redirectPath =
    request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname
  const queryString = request.nextUrl.search || ""
  const redirectUrl = `${request.nextUrl.origin}/${country}${redirectPath}${queryString}`

  const response = NextResponse.redirect(redirectUrl, 307)
  response.cookies.set(GEO_COUNTRY_COOKIE, country, geoCookieOptions())
  return applyRobotsHeader(response, country)
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|images|assets|opengraph-image|twitter-image|icon|png|svg|jpg|jpeg|gif|webp).*)",
  ],
}
