# Live Xandria price check · 2026-10-14

Fetched `https://shopxandria.com/dk/store`, homepage, and the five PDP handles with `xandria-age-verified=1`.

## Buy box vs store card (correct pairing)

RSC flight titles and `data-testid="price"` children in document order on `/dk/store`:

- Discreet Gift Sleeve €21
- Discreet Storage Case €35
- Charge Dock Stand €39
- Dry Stand Rest €22
- Orbit Remote Wand €135
- Vale Together Massager €169
- Two of Us Couples Ring €45
- Kindred Remote Massager €119
- Drift Travel Massager €49
- Aura Pebble Massager €89

PDP `data-testid="product-price"`:

- aura-pebble 89 (variants both `calculated_amount` 89, `price_list_type` null)
- kindred-remote 119 (both 119)
- gift-sleeve 21
- storage-case 35
- two-of-us-ring 45 (S and M both 45)

Homepage Featured: aura-pebble €89, kindred-remote €119.

## Finding column vs related rail

The finding's "PDP" amounts appear on the same PDP HTML as **other** product cards (`You may also like`):

- aura-pebble page also contains kindred-remote €119
- kindred-remote page also contains aura-pebble €89
- gift-sleeve page also contains drift-pebble €49 and storage-case €35
- storage-case page also contains drift-pebble €49 and gift-sleeve €21
- two-of-us-ring page contains many related cards including 119+

Naive RSC zip (last `/products/{handle}` href before the first price slot) recreates the adjacent-swap table. Titles+prices in order do not.

## Seed catalog (not edited)

`apps/backend/src/scripts/catalog-data.ts` seed EUR matches the live buy-box and store cards for those five handles. Backend is not the cause of the reported table.

## Repo defect vs live payload

Live variant payload: `price_list_type: null`. Repo `getPricesForVariant` treats that as missing and returns null. Official Medusa Next.js starter does not.
