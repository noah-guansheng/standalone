import { ImageResponse } from "next/og"

import { BRAND_NAME, BRAND_TAGLINE } from "@lib/brand"

export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const alt = BRAND_NAME

/**
 * Default Open Graph image for every page that does not provide its own
 * (home, static pages, listing pages). Product pages override this with the
 * product thumbnail via openGraph.images.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: "#fefefd",
          color: "#1c1917",
        }}
      >
        <div
          style={{
            width: 72,
            height: 4,
            borderRadius: 2,
            background: "#3F6B4F",
            marginBottom: 40,
            display: "flex",
          }}
        />
        <div
          style={{
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: "-0.02em",
            display: "flex",
          }}
        >
          {BRAND_NAME}
        </div>
        <div
          style={{
            fontSize: 32,
            color: "#57534e",
            marginTop: 24,
            display: "flex",
          }}
        >
          {BRAND_TAGLINE}
        </div>
      </div>
    ),
    size
  )
}
