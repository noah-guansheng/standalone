import {
  emailsMatch,
  normalizeCustomerEmail,
  selectClaimablePetGuestOrders,
  type ClaimableOrderRow,
} from "../select-claimable-orders"

const PET = "sc_pet"
const ADULT = "sc_adult"
const REGISTERED = "cus_registered"

function order(overrides: Partial<ClaimableOrderRow> & { id: string }): ClaimableOrderRow {
  return {
    email: "alex@example.com",
    customer_id: "cus_guest",
    sales_channel_id: PET,
    customer: { id: "cus_guest", has_account: false },
    ...overrides,
  }
}

describe("normalizeCustomerEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeCustomerEmail("  Alex@Example.COM ")).toBe("alex@example.com")
  })
})

describe("emailsMatch", () => {
  it("matches ignoring case and surrounding space", () => {
    expect(emailsMatch("Alex@Example.com", "  alex@example.com")).toBe(true)
  })

  it("rejects empty or missing values", () => {
    expect(emailsMatch("", "a@b.c")).toBe(false)
    expect(emailsMatch("a@b.c", null)).toBe(false)
  })
})

describe("selectClaimablePetGuestOrders", () => {
  const base = {
    registeredCustomerId: REGISTERED,
    registeredEmail: "alex@example.com",
    petSalesChannelId: PET,
  }

  it("selects a pet guest order with the same email", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [order({ id: "order_pet_guest" })],
    })
    expect(ids).toEqual(["order_pet_guest"])
  })

  it("matches guest order email case-insensitively", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      registeredEmail: "Alex@Example.COM",
      orders: [order({ id: "order_case", email: "alex@example.com" })],
    })
    expect(ids).toEqual(["order_case"])
  })

  it("skips adult-channel guest orders", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [order({ id: "order_adult", sales_channel_id: ADULT })],
    })
    expect(ids).toEqual([])
  })

  it("skips orders already owned by the registered customer", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [
        order({
          id: "order_mine",
          customer_id: REGISTERED,
          customer: { id: REGISTERED, has_account: true },
        }),
      ],
    })
    expect(ids).toEqual([])
  })

  it("skips orders owned by a different registered customer", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [
        order({
          id: "order_other",
          customer_id: "cus_other_registered",
          customer: { id: "cus_other_registered", has_account: true },
        }),
      ],
    })
    expect(ids).toEqual([])
  })

  it("skips email mismatches even on the pet channel", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [order({ id: "order_other_email", email: "other@example.com" })],
    })
    expect(ids).toEqual([])
  })

  it("keeps a guest order that has no customer record loaded", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [
        order({
          id: "order_orphan",
          customer_id: "cus_guest",
          customer: null,
        }),
      ],
    })
    expect(ids).toEqual(["order_orphan"])
  })

  it("selects only pet guest rows from a mixed list", () => {
    const ids = selectClaimablePetGuestOrders({
      ...base,
      orders: [
        order({ id: "order_pet_guest" }),
        order({ id: "order_adult", sales_channel_id: ADULT }),
        order({ id: "order_other_email", email: "other@example.com" }),
      ],
    })
    expect(ids).toEqual(["order_pet_guest"])
  })
})
