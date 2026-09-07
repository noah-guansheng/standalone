import { MedusaError } from "@medusajs/framework/utils"

import {
  assertDropshipIngestToken,
  readIngestToken,
} from "../ingest-token"

describe("readIngestToken", () => {
  it("reads a Bearer token", () => {
    expect(readIngestToken("Bearer abc.def", undefined)).toBe("abc.def")
  })

  it("reads X-Dropship-Token when Authorization is missing", () => {
    expect(readIngestToken(undefined, "ingest-secret")).toBe("ingest-secret")
  })

  it("prefers Authorization Bearer over the custom header", () => {
    expect(readIngestToken("Bearer from-auth", "from-header")).toBe("from-auth")
  })
})

describe("assertDropshipIngestToken", () => {
  const expected = "a".repeat(32)

  it("accepts a matching token", () => {
    expect(() =>
      assertDropshipIngestToken({ provided: expected, expected })
    ).not.toThrow()
  })

  it("rejects a missing expected token", () => {
    expect(() =>
      assertDropshipIngestToken({ provided: expected, expected: "" })
    ).toThrow(MedusaError)
  })

  it("rejects a short expected token", () => {
    expect(() =>
      assertDropshipIngestToken({ provided: "short", expected: "too-short" })
    ).toThrow(MedusaError)
  })

  it("rejects a mismatch", () => {
    expect(() =>
      assertDropshipIngestToken({
        provided: "b".repeat(32),
        expected,
      })
    ).toThrow(MedusaError)
  })
})
