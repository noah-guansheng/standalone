import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto"

const PREFIX = "enc:v1:"
const SALT = "dtc-store-settings-v1"

function encryptionKey(): Buffer {
  const secret =
    process.env.COOKIE_SECRET ||
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === "test" ? "test-store-settings-secret" : "")
  if (!secret) {
    throw new Error("COOKIE_SECRET or JWT_SECRET is required to encrypt store settings.")
  }
  return scryptSync(secret, SALT, 32)
}

export function encryptSettingValue(plain: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv)
  const encrypted = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${PREFIX}${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`
}

export function decryptSettingValue(stored: string): string {
  if (!stored.startsWith(PREFIX)) {
    return stored
  }
  const packed = stored.slice(PREFIX.length)
  const [ivHex, tagHex, dataHex] = packed.split(":")
  if (!ivHex || !tagHex || !dataHex) {
    throw new Error("Stored secret is malformed.")
  }
  const decipher = createDecipheriv(
    "aes-256-gcm",
    encryptionKey(),
    Buffer.from(ivHex, "hex")
  )
  decipher.setAuthTag(Buffer.from(tagHex, "hex"))
  return Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]).toString("utf8")
}

export function isEncryptedSettingValue(stored: string): boolean {
  return stored.startsWith(PREFIX)
}
