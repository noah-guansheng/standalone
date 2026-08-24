$ErrorActionPreference = "Stop"
$pk = "pk_27ca2ef20baa48aff544a0b6c58e5ed60d2be2a007b46c119fe3c24ca9291c8f"
$h = @{ "x-publishable-api-key" = $pk }
$base = "http://localhost:9000/store"

function J($obj) { $obj | ConvertTo-Json -Depth 8 -Compress }

$regions = Invoke-RestMethod ("$base/regions" + "?limit=5&fields=" + "*payment_providers") -Headers $h
$regionId = $regions.regions[0].id
$products = Invoke-RestMethod ("$base/products" + "?limit=1&fields=" + "*variants") -Headers $h
$vid = $products.products[0].variants[0].id

$cart = Invoke-RestMethod -Method Post "$base/carts" -Headers $h -ContentType "application/json" -Body (J(@{
  region_id = $regionId
  items = @(@{ variant_id = $vid; quantity = 1 })
}))
$cartId = $cart.cart.id
Invoke-RestMethod -Method Post "$base/carts/$cartId" -Headers $h -ContentType "application/json" -Body (J(@{
  email = "rawhook-guest@example.com"
  shipping_address = @{
    first_name = "Rawhook"; last_name = "Guest"
    address_1 = "3 Test Street"; city = "Paris"; postal_code = "75001"; country_code = "fr"
  }
})) | Out-Null
$opts = Invoke-RestMethod "$base/shipping-options?cart_id=$cartId" -Headers $h
Invoke-RestMethod -Method Post "$base/carts/$cartId/shipping-methods" -Headers $h -ContentType "application/json" -Body (J(@{ option_id = $opts.shipping_options[0].id })) | Out-Null

$col = Invoke-RestMethod -Method Post "$base/payment-collections" -Headers $h -ContentType "application/json" -Body (J(@{ cart_id = $cartId }))
$sess = Invoke-RestMethod -Method Post "$base/payment-collections/$($col.payment_collection.id)/payment-sessions" -Headers $h -ContentType "application/json" -Body (J(@{ provider_id = "pp_mock" }))
$sessionId = $sess.payment_collection.payment_sessions[0].id
$intentId = $sess.payment_collection.payment_sessions[0].data.mock_intent_id
Write-Host "CART=$cartId SESSION=$sessionId INTENT=$intentId"

# Real gateway-style delivery: POST straight to the unified webhook route.
$body = J(@{ event = "payment.captured"; session_id = $sessionId; intent_id = $intentId })
$resp = Invoke-WebRequest -Method Post "http://localhost:9000/hooks/payment/mock" -ContentType "application/json" -Body $body
Write-Host "WEBHOOK ROUTE STATUS: $($resp.StatusCode) (expect 200)"

# Duplicate delivery via the same route (idempotency)
$resp2 = Invoke-WebRequest -Method Post "http://localhost:9000/hooks/payment/mock" -ContentType "application/json" -Body $body
Write-Host "WEBHOOK ROUTE DUP STATUS: $($resp2.StatusCode) (expect 200)"

Write-Host "waiting for delayed webhook processing (5s delay)..."
Start-Sleep -Seconds 14

$orderId = docker exec medusa-postgres psql -U medusa -d medusa -t -A -c "select order_id from order_cart where cart_id='$cartId';"
$orderId = ($orderId | Select-Object -First 1).Trim()
$orderCount = (docker exec medusa-postgres psql -U medusa -d medusa -t -A -c "select count(*) from order_cart where cart_id='$cartId';").Trim()
Write-Host "ORDER COUNT for cart: $orderCount (expect 1)"
if ($orderId) {
  $url = "http://localhost:9000/store/orders/$orderId" + "?fields=" + "+payment_status,*payment_collections.payments.captures"
  $o = Invoke-RestMethod $url -Headers $h
  Write-Host "ORDER: $orderId payment_status=$($o.order.payment_status)"
  Write-Host "CAPTURE COUNT: $($o.order.payment_collections[0].payments[0].captures.Count) (expect 1)"
} else {
  Write-Host "NO ORDER CREATED for cart=$cartId"
}
