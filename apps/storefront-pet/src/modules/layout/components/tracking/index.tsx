"use client"

import { COOKIE_CONSENT_KEY } from "@lib/brand"
import {
  CONSENT_CHANGED_EVENT,
  readConsentCookie,
  type CookieConsentChoice,
} from "@lib/analytics/consent"
import { pushDataLayer } from "@lib/analytics/data-layer"
import Script from "next/script"
import { useEffect, useState } from "react"

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID

function applyConsent(choice: CookieConsentChoice | null) {
  const granted = choice === "marketing" ? "granted" : "denied"
  pushDataLayer({
    event: "consent_update",
    consent: granted,
  })
  const w = window as Window & {
    gtag?: (...args: unknown[]) => void
  }
  w.gtag?.("consent", "update", {
    ad_storage: granted,
    analytics_storage: granted,
    ad_user_data: granted,
    ad_personalization: granted,
  })
}

/**
 * Consent Mode v2 defaults to denied. GTM / Meta Pixel load only after
 * marketing consent. Essential-only (or the legacy "accepted" cookie) never
 * enables ads storage.
 */
export default function TrackingScripts() {
  const [choice, setChoice] = useState<CookieConsentChoice | null>(null)

  useEffect(() => {
    const sync = () => setChoice(readConsentCookie(COOKIE_CONSENT_KEY))
    sync()
    window.addEventListener(CONSENT_CHANGED_EVENT, sync)
    return () => window.removeEventListener(CONSENT_CHANGED_EVENT, sync)
  }, [])

  useEffect(() => {
    applyConsent(choice)
  }, [choice])

  const marketing = choice === "marketing"

  return (
    <>
      {marketing && GTM_ID ? (
        <>
          <Script id="gtm" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              className="hidden"
              title="Google Tag Manager"
            />
          </noscript>
        </>
      ) : null}
      {marketing && META_PIXEL_ID ? (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init','${META_PIXEL_ID}');
fbq('track','PageView');`}
        </Script>
      ) : null}
    </>
  )
}
