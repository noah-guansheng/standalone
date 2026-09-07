const checkEnvVariables = require("./check-env-variables")

checkEnvVariables()

/**
 * Medusa Cloud-related environment variables
 */
const S3_HOSTNAME = process.env.MEDUSA_CLOUD_S3_HOSTNAME
const S3_PATHNAME = process.env.MEDUSA_CLOUD_S3_PATHNAME

/**
 * Production image hosts: wildcard placeholders for Railway / Vercel, plus the
 * backend origin from NEXT_PUBLIC_MEDUSA_BACKEND_URL when it is a real URL.
 * Do not hardcode a hostname that has not been deployed yet.
 */
function productionImagePatterns() {
  const patterns = [
    { protocol: "https", hostname: "*.up.railway.app" },
    { protocol: "https", hostname: "*.railway.app" },
    { protocol: "https", hostname: "*.vercel.app" },
  ]

  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL
  if (!backendUrl) {
    return patterns
  }

  try {
    const parsed = new URL(backendUrl)
    const hostname = parsed.hostname
    if (!hostname || hostname === "localhost" || hostname === "127.0.0.1") {
      return patterns
    }
    const protocol = parsed.protocol === "http:" ? "http" : "https"
    patterns.push({ protocol, hostname })
  } catch {
    // Invalid URL at config load: skip. Build still succeeds with wildcards.
  }

  return patterns
}

/**
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      {
        source: "/categories/vibrators",
        destination: "/categories/personal-massagers",
        permanent: true,
      },
      {
        source: "/categories/vibrators/:path*",
        destination: "/categories/personal-massagers/:path*",
        permanent: true,
      },
      {
        source: "/:countryCode/categories/vibrators",
        destination: "/:countryCode/categories/personal-massagers",
        permanent: true,
      },
      {
        source: "/:countryCode/categories/vibrators/:path*",
        destination: "/:countryCode/categories/personal-massagers/:path*",
        permanent: true,
      },
    ]
  },

  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  images: {
    // Optimized locally (sharp is installed): resizes remote placeholders to
    // the rendered size, serves AVIF/WebP, and caches them (AC5 performance).
    // Device sizes capped at 1920px - nothing in the layout renders wider.
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1600, 1920],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
      },
      {
        protocol: "https",
        hostname: "*.alicdn.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
      },
      {
        protocol: "https",
        hostname: "*.cloudfront.net",
      },
      ...productionImagePatterns(),
      ...(S3_HOSTNAME && S3_PATHNAME
        ? [
            {
              protocol: "https",
              hostname: S3_HOSTNAME,
              pathname: S3_PATHNAME,
            },
          ]
        : []),
    ],
  },
}

module.exports = nextConfig
