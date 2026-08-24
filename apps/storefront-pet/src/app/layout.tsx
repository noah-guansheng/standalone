import { headers } from "next/headers"

import { BRAND_NAME } from "@lib/brand"
import { COUNTRY_HEADER } from "@lib/i18n/constants"
import { getHtmlLang, getLocaleForCountry } from "@lib/i18n/locales"
import { buildOrganization } from "@lib/seo/json-ld"
import { getBaseURL } from "@lib/util/env"
import JsonLd from "@modules/common/components/json-ld"
import { Manrope, Outfit } from "next/font/google"
import { Metadata } from "next"
import "styles/globals.css"

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
})

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
})

const baseURL = new URL(getBaseURL())

/**
 * Site-wide metadata defaults: canonical base, Open Graph identity and
 * robots policy. Page-level generateMetadata extends these; page titles own
 * their "| Rowan" suffix via the i18n dictionaries.
 */
export const metadata: Metadata = {
  metadataBase: baseURL,
  title: `${BRAND_NAME} | Thoughtful care for dogs and cats`,
  // No url here on purpose: Next.js derives each page's og:url from its own
  // alternates.canonical, so social shares point to the shared page instead
  // of the homepage.
  openGraph: {
    type: "website",
    siteName: BRAND_NAME,
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default async function RootLayout(props: {
  children: React.ReactNode
}) {
  const headerList = await headers()
  const countryCode = headerList.get(COUNTRY_HEADER) ?? undefined
  const lang = getHtmlLang(getLocaleForCountry(countryCode))

  return (
    <html
      lang={lang}
      data-mode="light"
      className={`${outfit.variable} ${manrope.variable}`}
    >
      <body>
        <JsonLd data={buildOrganization()} />
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
