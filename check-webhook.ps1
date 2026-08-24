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
  items = @(@{ variant_id = $vid; quantity = 2 })
}))
$cartId = $cart.cart.id
Invoke-RestMethod -Method Post "$base/carts/$cartId" -Headers $h -ContentType "application/json" -Body (J(@{
  email = "webhook-guest@example.com"
  shipping_address = @{
    first_name = "Webhook"; last_name = "Guest"
    address_1 = "2 Test Street"; city = "Berlin"; postal_code = "10115"; country_code = "de"
  }
})) | Out-Null
$opts = Invoke-RestMethod "$base/shipping-options?cart_id=$cartId" -Headers $h
Invoke-RestMethod -Method Post "$base/carts/$cartId/shipping-methods" -Headers $h -ContentType "application/json" -Body (J(@{ option_id = $opts.shipping_options[0].id })) | Out-Null

$col = Invoke-RestMethod -Method Post "$base/payment-collections" -Headers $h -ContentType "application/json" -Body (J(@{ cart_id = $cartId }))
$paycolId = $col.payment_collection.id
$sess = Invoke-RestMethod -Method Post "$base/payment-collections/$paycolId/payment-sessions" -Headers $h -ContentType "application/json" -Body (J(@{ provider_id = "pp_mock" }))
$sessionId = $sess.payment_collection.payment_sessions[0].id
Write-Host "CART=$cartId SESSION=$sessionId"

# Webhook-driven completion: fire the mock simulate webhook (payment.captured),
# then fire the SAME webhook again (duplicate delivery); the workflow must not
# create a second order or double-capture.
Invoke-RestMethod -Method Post "http://localhost:9000/hooks/payment/mock/simulate" -Headers $h -ContentType "application/json" -Body (J(@{ session_id = $sessionId })) | Out-Null
Invoke-RestMethod -Method Post "http://localhost:9000/hooks/payment/mock/simulate" -Headers $h -ContentType "application/json" -Body (J(@{ session_id = $sessionId })) | Out-Null
Write-Host "WEBHOOKS DISPATCHED (x2)"

Start-Sleep -Seconds 15

$orderId = docker exec medusa-postgres psql -U medusa -d medusa -t -A -c "select order_id from order_cart where cart_id='$cartId';"
$orderId = ($orderId | Select-Object -First 1).Trim()
if ($orderId) {
  $url = "http://localhost:9000/store/orders/$orderId" + "?fields=" + "+payment_status,*payment_collections.payments.captures"
  $o = Invoke-RestMethod $url -Headers $h
  Write-Host "ORDER: $orderId payment_status=$($o.order.payment_status)"
  $captures = $o.order.payment_collections[0].payments[0].captures
  Write-Host "CAPTURE COUNT: $($captures.Count) (expect 1)"
} else {
  Write-Host "NO ORDER CREATED for cart=$cartId"
}
$orderCount = docker exec medusa-postgres psql -U medusa -d medusa -t -A -c "select count(*) from order_cart where cart_id='$cartId';"
Write-Host "ORDER COUNT for cart: $($orderCount.Trim()) (expect 1)"
Write-Host "DONE cart=$cartId session=$sessionId"
