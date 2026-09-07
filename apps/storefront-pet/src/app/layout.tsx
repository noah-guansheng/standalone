import { headers } from "next/headers"

import { BRAND_NAME } from "@lib/brand"
import { COUNTRY_HEADER } from "@lib/i18n/constants"
import { getHtmlLang, getLocaleForCountry } from "@lib/i18n/locales"
import { buildOrganization } from "@lib/seo/json-ld"
import { getBaseURL } from "@lib/util/env"
import JsonLd from "@modules/common/components/json-ld"
import TrackingScripts from "@modules/layout/components/tracking"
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
 * their "| The Happy Tail" suffix via the i18n dictionaries.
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

const consentModeDefaultScript = `window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{
  ad_storage:'denied',
  analytics_storage:'denied',
  ad_user_data:'denied',
  ad_personalization:'denied',
  wait_for_update:500
});
gtag('set','ads_data_redaction',true);`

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
        <script dangerouslySetInnerHTML={{ __html: consentModeDefaultScript }} />
        <TrackingScripts />
        <JsonLd data={buildOrganization()} />
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
