# Pet Guest Orders

How Rowan attaches guest checkout orders to a later-registered account, without changing Velora.

## When this applies

Guest checkout on `apps/storefront-pet`, `customer.created`, `order.placed`, or `GET /store/orders`. Do not use this path to auto-merge Velora (adult / Default Sales Channel) orders.

## Overview

Medusa keeps a guest customer (`has_account: false`) and a registered customer (`has_account: true`) as separate rows even when the email matches. Account `GET /store/orders` filters by `customer_id` of the logged-in actor, so Rowan shoppers would not see a guest pet order after they register.

Velora keeps the transfer-request flow (privacy). Rowan claims **Pet Storefront** channel orders only, after a registered customer exists for that email (this app creates the customer record after email OTP when verification is on).

## Scenario: Claim pet guest orders after register

### 1. Scope / Trigger

Cross-layer: pet guest cart complete -> guest customer + order on channel `Pet Storefront` -> register/verify on Rowan -> registered customer created -> claim updates `order.customer_id` -> Rowan account list shows the order. Velora guest orders stay on the guest customer.

### 2. Signatures

- `selectClaimablePetGuestOrders({ orders, registeredCustomerId, registeredEmail, petSalesChannelId }): string[]`
- `claimPetGuestOrdersForCustomer(container, customerId): Promise<{ claimedOrderIds: string[] }>`
- `claimPetGuestOrdersForPlacedOrder(container, orderId): Promise<{ claimedOrderIds: string[] }>`
- `normalizeCustomerEmail(email): string` (trim + lower-case)
- Subscribers: `CustomerWorkflowEvents.CREATED`, `OrderWorkflowEvents.PLACED`
- Middleware `prepareStoreOrderList` on `GET /store/orders`

### 3. Contracts

- Channel name is `PET_SALES_CHANNEL_NAME` (`"Pet Storefront"` in `pet-catalog-data.ts`). Adult channel is never claimed.
- Claim only when the target customer `has_account === true` and emails match (case-insensitive).
- Skip orders whose current customer `has_account === true` (do not steal another account).
- `GET /store/orders` sets `filterableFields.sales_channel_id` from `publishable_key_context.sales_channel_ids` so Rowan lists pet orders and Velora lists adult orders.
- Rowan `listOrders` uses `cache: "no-store"` so the claim middleware runs on each account visit. Velora keeps `force-cache`.
- Claim middleware runs on authenticated list; failures are logged and must not fail the GET.
- Logs: `[pet-order-claim] claimed n=<n> for customer <id> ids=<order ids>` (no email).

### 4. Validation & Error Matrix

| Condition | Result |
|-----------|--------|
| Missing `customerId` / `orderId` | `MedusaError` `INVALID_DATA` |
| Order id not found (placed-order path) | `MedusaError` `NOT_FOUND`; subscriber catches |
| Guest `customer.created` (`has_account` false) | No-op `claimedOrderIds: []` |
| Pet channel not seeded | No-op |
| Adult-channel guest order | Not selected |
| Email mismatch | Not selected |
| Subscriber / middleware error | Log `[pet-order-claim] failed: ...`; do not rethrow |

### 5. Good / Base / Bad Cases

- **Good**: Guest pet order, then register with the same email (OTP verified). Rowan `/account/orders` lists that order. Velora account still does not list it (channel filter) and does not auto-claim adult guest orders.
- **Base**: Already-registered Rowan customer guest-checks out with the same email. `order.placed` claim attaches the new pet order.
- **Bad**: Auto-updating every order with that email, including Default Sales Channel / `has_account: true` owners.

### 6. Tests Required

- `src/lib/pet-order-claim/__tests__/select-claimable-orders.unit.spec.ts`
- Assertion points: pet + matching email is selected; adult channel skipped; other registered owner skipped; case-insensitive email; mixed list returns only the pet guest id.

PowerShell:

```powershell
$env:TEST_TYPE='unit'
$env:NODE_OPTIONS='--experimental-vm-modules'
npx jest src/lib/pet-order-claim/__tests__/select-claimable-orders.unit.spec.ts --runInBand --forceExit
```

### 7. Wrong vs Correct

#### Wrong

```
await orderModule.updateOrders(
  allOrdersWithEmail.map((id) => ({ id, customer_id: registeredId }))
)
```

#### Correct

```
const claimedOrderIds = selectClaimablePetGuestOrders({
  orders,
  registeredCustomerId,
  registeredEmail,
  petSalesChannelId,
})
await orderModule.updateOrders(
  claimedOrderIds.map((id) => ({ id, customer_id: registeredId }))
)
```

## Common Mistakes

- Treating this as a storefront permissions bug. Guest checkout is required; the gap is `customer_id` on pet orders.
- Auto-claiming adult orders because "same email".
- Logging `order.email` on claim success.
- Letting a claim throw from a subscriber (can retry and disrupt checkout) or from `GET /store/orders` (empty account page).
