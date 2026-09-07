import { headers } from "next/headers"

import { AGE_GATE_COOKIE, BRAND_NAME } from "@lib/brand"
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
 * their "| Xandria" suffix via the i18n dictionaries.
 */
export const metadata: Metadata = {
  metadataBase: baseURL,
  title: `${BRAND_NAME} | Intimate wellness, thoughtfully made`,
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

/**
 * Runs before first paint: if the age-verification cookie exists the gate is
 * hidden and scrolling unlocked immediately (no flash). The gate markup is
 * always present in the SSR output so hydration stays identical for all
 * visitors; the script only toggles classes, which React never reconciles.
 */
const ageGatePrePaintScript = `(function () {
  try {
    var verified = document.cookie
      .split("; ")
      .some(function (entry) { return entry.indexOf("${AGE_GATE_COOKIE}=") === 0; });
    if (verified) {
      document.documentElement.classList.add("age-verified");
    } else {
      document.documentElement.classList.add("age-gate-open");
    }
  } catch (error) {
    document.documentElement.classList.add("age-gate-open");
  }
})();`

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
        <script dangerouslySetInnerHTML={{ __html: ageGatePrePaintScript }} />
        <script dangerouslySetInnerHTML={{ __html: consentModeDefaultScript }} />
        <TrackingScripts />
        <JsonLd data={buildOrganization()} />
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
