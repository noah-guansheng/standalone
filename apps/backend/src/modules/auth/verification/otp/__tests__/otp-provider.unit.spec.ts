import { MedusaError } from "@medusajs/framework/utils"

import { OtpVerificationProvider } from "../index"
import { hashOtpCode } from "../otp-code"

type StoredVerification = {
  id: string
  auth_identity_id: string
  entity_id: string
  entity_type: string
  code_provider: string
  provider_metadata: { token_hash: string } | null
  requested_at: Date
  verified_at: Date | null
  metadata: Record<string, unknown> | null
}

function createService(existing: StoredVerification[] = []) {
  const store = [...existing]
  return {
    store,
    list: jest.fn(async (filters: Record<string, unknown>) => {
      const metadata = filters.provider_metadata as
        | { token_hash?: string }
        | undefined
      if (metadata?.token_hash) {
        return store.filter(
          (row) => row.provider_metadata?.token_hash === metadata.token_hash
        )
      }
      return store.filter(
        (row) =>
          row.auth_identity_id === filters.auth_identity_id &&
          row.entity_id === filters.entity_id &&
          row.entity_type === filters.entity_type
      )
    }),
    create: jest.fn(async (data: Record<string, unknown>) => {
      const row = {
        id: `ver_${store.length + 1}`,
        ...data,
      } as StoredVerification
      store.push(row)
      return row
    }),
    update: jest.fn(async (data: Record<string, unknown>) => {
      const idx = store.findIndex((row) => row.id === data.id)
      store[idx] = { ...store[idx], ...data } as StoredVerification
      return store[idx]
    }),
  }
}

const REQUEST = {
  auth_identity_id: "authid_1",
  entity_id: "guest.order@example.com",
  entity_type: "email",
  code_provider: "otp",
}

describe("OtpVerificationProvider", () => {
  it("stores a hash of the 6-digit code, not the code itself", async () => {
    const service = createService()
    const provider = new OtpVerificationProvider({
      authVerificationService: service,
    })

    const result = await provider.request(REQUEST)

    expect(result.code).toMatch(/^\d{6}$/)
    expect(result.expires_at).toBeInstanceOf(Date)
    expect(service.create).toHaveBeenCalledTimes(1)
    const stored = service.store[0]
    expect(stored.provider_metadata?.token_hash).toEqual(hashOtpCode(result.code!))
    expect(stored).not.toHaveProperty("code")
    expect(stored.provider_metadata).not.toHaveProperty("code")
  })

  it("returns an already-verified record without issuing a new code", async () => {
    const service = createService([
      {
        id: "ver_existing",
        ...REQUEST,
        provider_metadata: { token_hash: "abc" },
        requested_at: new Date(),
        verified_at: new Date(),
        metadata: null,
      },
    ])
    const provider = new OtpVerificationProvider({
      authVerificationService: service,
    })

    const result = await provider.request(REQUEST)

    expect(result.id).toEqual("ver_existing")
    expect(result.code).toBeUndefined()
    expect(service.create).not.toHaveBeenCalled()
    expect(service.update).not.toHaveBeenCalled()
  })

  it("confirms a matching unused code", async () => {
    const code = "123456"
    const service = createService([
      {
        id: "ver_1",
        ...REQUEST,
        provider_metadata: { token_hash: hashOtpCode(code) },
        requested_at: new Date(),
        verified_at: null,
        metadata: null,
      },
    ])
    const provider = new OtpVerificationProvider({
      authVerificationService: service,
    })

    const confirmed = await provider.confirm({
      code,
      code_provider: "otp",
    })

    expect(confirmed.verified_at).toBeInstanceOf(Date)
  })

  it("rejects an unknown or expired code with MedusaError", async () => {
    const service = createService([
      {
        id: "ver_1",
        ...REQUEST,
        provider_metadata: { token_hash: hashOtpCode("111111") },
        requested_at: new Date(Date.now() - 11 * 60 * 1000),
        verified_at: null,
        metadata: null,
      },
    ])
    const provider = new OtpVerificationProvider(
      { authVerificationService: service },
      { ttl_seconds: 600 }
    )

    await expect(
      provider.confirm({ code: "000000", code_provider: "otp" })
    ).rejects.toBeInstanceOf(MedusaError)

    await expect(
      provider.confirm({ code: "111111", code_provider: "otp" })
    ).rejects.toBeInstanceOf(MedusaError)
  })
})
