/**
 * Operator-facing store settings. Env remains the fallback when Admin is empty.
 * Secrets are stored encrypted; GET never returns the raw secret.
 */

export type SettingGroup =
  | "storefront"
  | "nowpayments"
  | "email"
  | "support"
  | "ads"
  | "files"

export type SettingDefinition = {
  key: string
  env: string
  group: SettingGroup
  label: string
  help: string
  secret: boolean
  placeholder?: string
}

export const STORE_SETTING_DEFINITIONS: SettingDefinition[] = [
  {
    key: "backend_public_url",
    env: "BACKEND_PUBLIC_URL",
    group: "storefront",
    label: "Backend public URL",
    help: "Public API origin used for NOWPayments IPN. Example: https://api.example.com",
    secret: false,
    placeholder: "https://api.example.com",
  },
  {
    key: "storefront_url",
    env: "STOREFRONT_URL",
    group: "storefront",
    label: "Xandria storefront URL",
    help: "Adult shop origin. Used in order emails and crypto return URLs.",
    secret: false,
    placeholder: "https://shopxandria.com",
  },
  {
    key: "pet_storefront_url",
    env: "PET_STOREFRONT_URL",
    group: "storefront",
    label: "Happy Tail storefront URL",
    help: "Pet shop origin.",
    secret: false,
    placeholder: "https://thehappytail.shop",
  },
  {
    key: "nowpayments_sandbox",
    env: "NOWPAYMENTS_SANDBOX",
    group: "nowpayments",
    label: "NOWPayments sandbox",
    help: "Set to true for api-sandbox.nowpayments.io. Use false in production.",
    secret: false,
    placeholder: "false",
  },
  {
    key: "nowpayments_adult_api_key",
    env: "NOWPAYMENTS_ADULT_API_KEY",
    group: "nowpayments",
    label: "Xandria NOWPayments API key",
    help: "Adult merchant API key. Leave blank to keep the current value.",
    secret: true,
  },
  {
    key: "nowpayments_adult_ipn_secret",
    env: "NOWPAYMENTS_ADULT_IPN_SECRET",
    group: "nowpayments",
    label: "Xandria NOWPayments IPN secret",
    help: "HMAC secret for /hooks/payment/nowpayments_adult.",
    secret: true,
  },
  {
    key: "nowpayments_pet_api_key",
    env: "NOWPAYMENTS_PET_API_KEY",
    group: "nowpayments",
    label: "Happy Tail NOWPayments API key",
    help: "Pet merchant API key. Optional until that account is ready.",
    secret: true,
  },
  {
    key: "nowpayments_pet_ipn_secret",
    env: "NOWPAYMENTS_PET_IPN_SECRET",
    group: "nowpayments",
    label: "Happy Tail NOWPayments IPN secret",
    help: "HMAC secret for /hooks/payment/nowpayments_pet.",
    secret: true,
  },
  {
    key: "resend_api_key",
    env: "RESEND_API_KEY",
    group: "email",
    label: "Resend API key",
    help: "Empty keeps order mail in the local outbox.",
    secret: true,
  },
  {
    key: "resend_from",
    env: "RESEND_FROM",
    group: "email",
    label: "From address",
    help: "Example: Xandria <orders@mail.shopxandria.com>",
    secret: false,
  },
  {
    key: "support_inbox_email",
    env: "SUPPORT_INBOX_EMAIL",
    group: "email",
    label: "Support inbox",
    help: "Where contact-form mail is delivered.",
    secret: false,
  },
  {
    key: "openai_api_key",
    env: "OPENAI_API_KEY",
    group: "support",
    label: "Support chat API key",
    help: "OpenAI-compatible key. Empty serves the canned FAQ reply.",
    secret: true,
  },
  {
    key: "openai_base_url",
    env: "OPENAI_BASE_URL",
    group: "support",
    label: "Support chat base URL",
    help: "Default https://api.openai.com/v1",
    secret: false,
  },
  {
    key: "openai_model",
    env: "OPENAI_MODEL",
    group: "support",
    label: "Support chat model",
    help: "Default gpt-4o-mini",
    secret: false,
  },
  {
    key: "meta_pixel_id",
    env: "META_PIXEL_ID",
    group: "ads",
    label: "Meta Pixel ID",
    help: "Empty skips CAPI Purchase events.",
    secret: false,
  },
  {
    key: "meta_capi_access_token",
    env: "META_CAPI_ACCESS_TOKEN",
    group: "ads",
    label: "Meta CAPI token",
    help: "Server-side Purchase events.",
    secret: true,
  },
  {
    key: "meta_capi_test_event_code",
    env: "META_CAPI_TEST_EVENT_CODE",
    group: "ads",
    label: "Meta CAPI test code",
    help: "Optional Events Manager test code.",
    secret: false,
  },
  {
    key: "dropship_ingest_token",
    env: "DROPSHIP_INGEST_TOKEN",
    group: "files",
    label: "1688 ingest token",
    help: "Bearer token for POST /hooks/dropship-listings. Min 32 characters.",
    secret: true,
  },
  {
    key: "s3_file_url",
    env: "S3_FILE_URL",
    group: "files",
    label: "S3 public file URL",
    help: "CloudFront origin for uploaded files. Keep the S3 bucket private. Also set these in the server env and restart once so the file module registers.",
    secret: false,
    placeholder: "https://d2dvyz9h3vne9m.cloudfront.net",
  },
  {
    key: "s3_bucket",
    env: "S3_BUCKET",
    group: "files",
    label: "S3 bucket",
    help: "",
    secret: false,
    placeholder: "xandria-media-prod",
  },
  {
    key: "s3_region",
    env: "S3_REGION",
    group: "files",
    label: "S3 region",
    help: "",
    secret: false,
    placeholder: "ap-east-1",
  },
  {
    key: "s3_endpoint",
    env: "S3_ENDPOINT",
    group: "files",
    label: "S3 endpoint",
    help: "Optional custom endpoint (R2).",
    secret: false,
  },
  {
    key: "s3_access_key_id",
    env: "S3_ACCESS_KEY_ID",
    group: "files",
    label: "S3 access key",
    help: "",
    secret: true,
  },
  {
    key: "s3_secret_access_key",
    env: "S3_SECRET_ACCESS_KEY",
    group: "files",
    label: "S3 secret key",
    help: "",
    secret: true,
  },
]

export const STORE_SETTING_BY_KEY = Object.fromEntries(
  STORE_SETTING_DEFINITIONS.map((item) => [item.key, item])
) as Record<string, SettingDefinition>

export const STORE_SETTING_GROUPS: { id: SettingGroup; label: string }[] = [
  { id: "storefront", label: "Storefront URLs" },
  { id: "nowpayments", label: "NOWPayments" },
  { id: "email", label: "Email" },
  { id: "support", label: "Support chat" },
  { id: "ads", label: "Meta ads" },
  { id: "files", label: "Files and 1688 ingest" },
]
