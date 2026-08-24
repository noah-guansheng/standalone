$ErrorActionPreference = "Stop"
$pk = "pk_27ca2ef20baa48aff544a0b6c58e5ed60d2be2a007b46c119fe3c24ca9291c8f"
$h = @{ "x-publishable-api-key" = $pk }
$base = "http://localhost:9000/store"

function J($obj) { $obj | ConvertTo-Json -Depth 8 -Compress }

# 1. Region (seed has exactly one: Europe)
$regions = Invoke-RestMethod ("$base/regions" + "?limit=5&fields=" + "*payment_providers") -Headers $h
$region = $regions.regions | Where-Object { ($_.payment_providers | ForEach-Object { $_.id }) -contains "pp_mock" } | Select-Object -First 1
$regionId = $region.id
Write-Host "REGION: $($region.name) $regionId providers=$(J($region.payment_providers))"

# 2. First product variant
$products = Invoke-RestMethod ("$base/products" + "?limit=1&fields=" + "*variants") -Headers $h
$vid = $products.products[0].variants[0].id
Write-Host "VARIANT: $vid"

# 3. Create cart
$cart = Invoke-RestMethod -Method Post "$base/carts" -Headers $h -ContentType "application/json" -Body (J(@{
  region_id = $regionId
  items = @(@{ variant_id = $vid; quantity = 1 })
}))
$cartId = $cart.cart.id
Write-Host "CART: $cartId total=$($cart.cart.total)"

# 4. Guest email + shipping address
$cart = Invoke-RestMethod -Method Post "$base/carts/$cartId" -Headers $h -ContentType "application/json" -Body (J(@{
  email = "check-guest@example.com"
  shipping_address = @{
    first_name = "Check"; last_name = "Guest"
    address_1 = "1 Test Street"; city = "Copenhagen"; postal_code = "1000"; country_code = "dk"
  }
}))

# 5. Shipping method
$opts = Invoke-RestMethod "$base/shipping-options?cart_id=$cartId" -Headers $h
$optId = $opts.shipping_options[0].id
Invoke-RestMethod -Method Post "$base/carts/$cartId/shipping-methods" -Headers $h -ContentType "application/json" -Body (J(@{ option_id = $optId })) | Out-Null
Write-Host "SHIPPING: $optId"

# 6. Initiate mock payment session (mirrors js-sdk initiatePaymentSession:
#    create the collection from the cart first, then the session)
$cart = Invoke-RestMethod ("$base/carts/$cartId" + "?fields=" + "*payment_collection") -Headers $h
$paycolId = $cart.cart.payment_collection.id
if (-not $paycolId) {
  $col = Invoke-RestMethod -Method Post "$base/payment-collections" -Headers $h -ContentType "application/json" -Body (J(@{ cart_id = $cartId }))
  $paycolId = $col.payment_collection.id
}
Write-Host "PAYCOL: $paycolId"
$sess = Invoke-RestMethod -Method Post "$base/payment-collections/$paycolId/payment-sessions" -Headers $h -ContentType "application/json" -Body (J(@{ provider_id = "pp_mock" }))
$sessionId = $sess.payment_collection.payment_sessions[0].id
Write-Host "SESSION: $sessionId provider=$($sess.payment_collection.payment_sessions[0].provider_id) status=$($sess.payment_collection.payment_sessions[0].status)"
Write-Host "SESSION DATA: $(J($sess.payment_collection.payment_sessions[0].data))"

# 7. Complete cart
$done = Invoke-RestMethod -Method Post "$base/carts/$cartId/complete" -Headers $h -ContentType "application/json" -Body "{}"
Write-Host "COMPLETE TYPE: $($done.type)"
if ($done.type -eq "order") {
  Write-Host "ORDER: $($done.order.id) payment_status=$($done.order.payment_status) total=$($done.order.total)"
} else {
  Write-Host "COMPLETE BODY: $(J($done))"
}

# 8. Error path: unknown provider webhook -> expect 404
try {
  Invoke-RestMethod -Method Post "http://localhost:9000/hooks/payment/doesnotexist" -Headers $h -ContentType "application/json" -Body '{"event":"payment.captured"}'
  Write-Host "WEBHOOK UNKNOWN: 200 (unexpected)"
} catch {
  $code = $_.Exception.Response.StatusCode.value__
  Write-Host "WEBHOOK UNKNOWN: $code (expect 404)"
}

# 9. Simulate route missing session_id -> expect 400
try {
  Invoke-RestMethod -Method Post "http://localhost:9000/hooks/payment/mock/simulate" -Headers $h -ContentType "application/json" -Body '{}'
  Write-Host "SIMULATE BAD: 200 (unexpected)"
} catch {
  $code = $_.Exception.Response.StatusCode.value__
  Write-Host "SIMULATE BAD: $code (expect 400)"
}

Write-Host "SESSION_ID=$sessionId ORDER_ID=$($done.order.id)"
