/**
 * Smoke-check S3 + CloudFront using the same env keys Medusa file-s3 reads.
 * Does not start the API. Run from apps/backend after filling .env:
 *
 *   npm run check:s3
 *
 * Never logs access keys. Uploads a tiny object, reads it, then deletes it.
 */

import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { loadEnv, MedusaError } from "@medusajs/framework/utils"
import { randomUUID } from "node:crypto"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const PREFIX = "[s3-check]"

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? ""
  if (!value) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `${PREFIX} ${name} is empty. Put it in apps/backend/.env (gitignored).`
    )
  }
  return value
}

async function main(): Promise<void> {
  const bucket = requiredEnv("S3_BUCKET")
  const region = requiredEnv("S3_REGION")
  const fileUrl = requiredEnv("S3_FILE_URL").replace(/\/+$/, "")
  const accessKeyId = requiredEnv("S3_ACCESS_KEY_ID")
  const secretAccessKey = requiredEnv("S3_SECRET_ACCESS_KEY")
  const endpoint = process.env.S3_ENDPOINT?.trim() || undefined

  const key = `s3-check/${randomUUID()}.txt`
  const body = `s3-check ${new Date().toISOString()}\n`
  const client = new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  })

  console.log(`${PREFIX} bucket=${bucket} region=${region}`)
  console.log(`${PREFIX} file_url=${fileUrl}`)
  console.log(`${PREFIX} put ${key}`)

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: "text/plain; charset=utf-8",
      CacheControl: "no-store",
    })
  )
  await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))
  console.log(`${PREFIX} IAM upload and HeadObject ok`)

  const publicUrl = `${fileUrl}/${key}`
  let cloudfrontOk = false
  try {
    const response = await fetch(publicUrl, {
      signal: AbortSignal.timeout(15_000),
    })
    const text = await response.text()
    if (!response.ok) {
      console.log(
        `${PREFIX} CloudFront GET ${response.status}. IAM is fine; wait until the distribution is Deployed and the OAC bucket policy is saved. url=${publicUrl}`
      )
    } else if (!text.includes("s3-check")) {
      console.log(
        `${PREFIX} CloudFront GET 200 but body did not match. url=${publicUrl}`
      )
    } else {
      cloudfrontOk = true
      console.log(`${PREFIX} CloudFront GET ok`)
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.log(
      `${PREFIX} CloudFront GET failed (${message}). IAM is fine; CDN may still be deploying.`
    )
  }

  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
  console.log(`${PREFIX} deleted ${key}`)

  if (!cloudfrontOk) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      `${PREFIX} S3 write works, but CloudFront is not serving the object yet.`
    )
  }
  console.log(`${PREFIX} ok`)
}

main().catch((error) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(message)
  process.exit(1)
})
