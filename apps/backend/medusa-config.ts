import path from 'node:path'

import { loadEnv, defineConfig, Modules, ContainerRegistrationKeys } from '@medusajs/framework/utils'

import { buildNowpaymentsProviderRegistrations } from './src/modules/payment/providers/nowpayments/channels'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

/**
 * Pin Admin Vite to this workspace's React 18. The storefront hoists React 19
 * to the repo root; without aliases Vite prebundles both copies and the
 * dashboard crashes with "Objects are not valid as a React child" ($$typeof).
 */
function adminReactAliases(): Record<string, string> {
  const react = path.resolve(process.cwd(), 'node_modules/react')
  const reactDom = path.resolve(process.cwd(), 'node_modules/react-dom')
  return {
    react,
    'react/jsx-runtime': path.join(react, 'jsx-runtime.js'),
    'react/jsx-dev-runtime': path.join(react, 'jsx-dev-runtime.js'),
    'react-dom': reactDom,
    'react-dom/client': path.join(reactDom, 'client.js'),
  }
}

function databaseDriverOptions(): Record<string, unknown> {
  // Local docker-compose.prod.yml and EC2 Compose talk to Postgres without TLS.
  // Managed Postgres with TLS: rejectUnauthorized false is the Medusa default.
  if (
    process.env.DATABASE_SSL === "false" ||
    process.env.DATABASE_SSL === "disable"
  ) {
    return { ssl: false, connection: { ssl: false } }
  }
  if (process.env.NODE_ENV === "production") {
    return { connection: { ssl: { rejectUnauthorized: false } } }
  }
  return {}
}

module.exports = defineConfig({
  admin: {
    storefrontUrl: process.env.STOREFRONT_URL || 'http://localhost:8000',
    vite: () => ({
      resolve: {
        dedupe: ['react', 'react-dom'],
        alias: adminReactAliases(),
      },
    }),
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    databaseDriverOptions: databaseDriverOptions(),
    redisUrl: process.env.REDIS_URL,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
      authVerificationsPerActor: {
        customer: [{ entity_type: 'email', auth_provider: 'emailpass' }],
      },
    }
  },
  // Redis-backed event bus / workflow engine / cache / locking.
  // Mirrors the module set Medusa Cloud auto-registers when REDIS_URL is set
  // (define-config in @medusajs/utils only does that for EXECUTION_CONTEXT=cloud).
  modules: [
    {
      resolve: '@medusajs/medusa/cache-redis',
      options: { redisUrl: process.env.REDIS_URL },
    },
    {
      resolve: '@medusajs/medusa/event-bus-redis',
      options: {
        redisUrl: process.env.REDIS_URL,
        workerOptions: { concurrency: 1 },
      },
    },
    {
      resolve: '@medusajs/medusa/workflow-engine-redis',
      options: { redis: { redisUrl: process.env.REDIS_URL } },
    },
    {
      resolve: '@medusajs/medusa/locking',
      options: {
        providers: [
          {
            id: 'locking-redis',
            resolve: '@medusajs/medusa/locking-redis',
            is_default: true,
            options: { redisUrl: process.env.REDIS_URL },
          },
        ],
      },
    },
    // Payment channels live in src/modules/payment/providers (design.md §3.1).
    // Each provider registers as `pp_<identifier>`; which channels are offered
    // at checkout is controlled by each region's payment_providers links.
    {
      resolve: '@medusajs/medusa/payment',
      options: {
        providers: [
          { resolve: './src/modules/payment/providers/mock' },
          ...buildNowpaymentsProviderRegistrations(process.env),
        ],
      },
    },
    // Email: Resend when RESEND_API_KEY is set; otherwise HTML is written to
    // .medusa/email-outbox so order/fulfillment notifications can be verified locally.
    {
      resolve: '@medusajs/medusa/notification',
      options: {
        providers: [
          {
            resolve: '@medusajs/medusa/notification-local',
            id: 'local',
            options: {
              name: 'Local Notification Provider',
              channels: ['feed'],
            },
          },
          {
            resolve: './src/modules/notification/providers/resend',
            id: 'resend',
            options: {
              channels: ['email'],
              api_key: process.env.RESEND_API_KEY,
              from:
                process.env.RESEND_FROM ||
                'Xandria <orders@mail.shopxandria.com>',
            },
          },
        ],
      },
    },
    // Customer email OTP (6-digit). Replaces the default Auth module so we can
    // register the otp verification provider next to emailpass.
    {
      resolve: '@medusajs/medusa/auth',
      dependencies: [Modules.CACHE, ContainerRegistrationKeys.LOGGER],
      options: {
        mfa: {
          encryption_key: process.env.AUTH_MFA_ENCRYPTION_KEY,
        },
        providers: [
          {
            resolve: '@medusajs/medusa/auth-emailpass',
            id: 'emailpass',
          },
        ],
        verification: {
          providers: [
            {
              resolve: './src/modules/auth/verification/otp',
              id: 'otp',
              options: { ttl_seconds: 600, digits: 6 },
            },
          ],
        },
      },
    },
    // First custom data module: shoppable journal stories.
    {
      resolve: './src/modules/story',
    },
    // Operator settings (Admin /app/store-settings). Overlay on env at runtime.
    {
      resolve: './src/modules/store-settings',
    },
    ...fileModuleConfig(),
  ],
})

function isS3FileConfigured(): boolean {
  return Boolean(
    process.env.S3_FILE_URL &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY &&
      process.env.S3_REGION &&
      process.env.S3_BUCKET
  )
}

function fileModuleConfig(): Record<string, unknown>[] {
  if (!isS3FileConfigured()) {
    return []
  }
  return [
    {
      resolve: '@medusajs/medusa/file',
      options: {
        providers: [
          {
            resolve: '@medusajs/medusa/file-s3',
            id: 's3',
            options: {
              file_url: process.env.S3_FILE_URL,
              access_key_id: process.env.S3_ACCESS_KEY_ID,
              secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
              region: process.env.S3_REGION,
              bucket: process.env.S3_BUCKET,
              endpoint: process.env.S3_ENDPOINT,
              // New AWS buckets block ACLs (Bucket owner enforced). Omit ACL
              // so PutObject works; serve files through CloudFront, not public-read.
              acl: false,
            },
          },
        ],
      },
    },
  ]
}
