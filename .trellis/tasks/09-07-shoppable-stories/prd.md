# Shoppable stories for SEO

## Goal

Operators publish shoppable journal stories (video or article) that promote products. Shoppers find them at `/journal` and on the product page. Search engines can index unique story URLs and follow internal links to products.

## User value

Promotion and SEO are the job of this feature. A story is a crawlable editorial page, not a silent video widget.

## Background

Xandria (`apps/storefront`, `shopxandria.com`) and The Happy Tail (`apps/storefront-pet`, `thehappytail.shop`) share one Medusa 2.19 backend. Admin is `/app`. Storefronts are duplicated apps. Copy is English behind `[countryCode]`. Only `dk` is indexable. Sitemap, canonical, Open Graph, and JSON-LD already exist for catalog and static pages (`apps/storefront/src/app/sitemap.ts`, `src/lib/seo/`). There is no CMS or video feature. `src/modules/` has providers only; Medusa File is used for CSV sanitize, not media. Xandria has an 18+ age gate. The stores are not live.

## Confirmed facts

- **D1.** Both surfaces: `/journal` list + `/journal/[handle]` detail, and related stories on the product page.
- **D2.** Both storefronts ship, isolated by sales channel (Default vs `Pet Storefront`).
- **D3.** Video: pet may embed (YouTube / Vimeo allowlist) or upload. Adult is upload-only; no third-party player on Xandria.
- **D4.** Public path is `/journal` and `/journal/[handle]` on both brands. Nav / footer label is "Journal".
- Operator-published only. A story is one type: `video` or `article`.
- Keyword research, writing live copy, and off-site SEO are later work. This task ships the indexable channel.

## Requirements

- R1. Operators create, edit, publish, and unpublish stories in Medusa Admin.
- R2. A story has type `video` or `article`, unique handle, title, meta title, meta description, cover image, editorial body, sales channel, and optional published timestamps.
- R3. Publishing requires a non-empty body and at least one product in the same sales channel.
- R4. Adult `video` stories require an uploaded `mp4`/`webm` file. Pet `video` stories require that file or an allowlisted embed URL. `article` stories have no video.
- R5. Store GET APIs return only published stories for the request publishable key's sales channels.
- R6. `/journal` lists published stories. `/journal/[handle]` is the canonical story page (title, description, body, cover, video or embed, product cards).
- R7. `dk` published stories are in `sitemap.ts`. Non-`dk` markets keep the existing noindex behavior.
- R8. Story pages emit canonical, Open Graph, `Article` JSON-LD, `VideoObject` when a video exists, and breadcrumbs.
- R9. Header, mobile menu, and footer link to `/journal` via i18n (no em-dash; wellness vs family-safe copy).
- R10. The product page lists stories that link that product, each linking to `/journal/[handle]`.

## Acceptance criteria

- [ ] AC1 (R1-R4). Admin can save a draft and publish/unpublish. Adult video publish without a file is rejected. Pet video publish accepts an allowlisted embed or a file. Publish without body or products is rejected.
- [ ] AC2 (R5, D2). Xandria publishable key never returns pet stories. Pet key never returns adult stories.
- [ ] AC3 (R6, R9, D4). Both storefronts resolve `/journal` and `/journal/[handle]`. Nav and footer expose Journal.
- [ ] AC4 (R8, R7). A published `dk` story has unique title and meta description, canonical/OG, Article JSON-LD, VideoObject when video, and a sitemap entry.
- [ ] AC5 (R10). A product linked from a published story shows that story on the PDP; the card goes to the journal URL.
- [ ] AC6 (R4, D3). Xandria story pages never render a YouTube/Vimeo iframe. Pet story pages may.
- [ ] AC7. Unit tests cover publish gates, channel scoping, embed allowlist, and adult upload-only. Lint and type-check pass for backend and both storefronts.

## Out of scope

- Blog extras: authors, comments, RSS, categories tree, customer posts, likes.
- Mux / Cloudflare Stream transcoding.
- Keyword research, writing the first live stories, backlinks.
- Sanity / Contentful or a shared `packages/ui`.
- Changing which country is indexable.

## Technical notes

- First custom Medusa data module in this repo (`story`), with module links to `product` and `sales_channel`.
- Store routes: `GET /store/journal-stories` and `GET /store/journal-stories/:handle`.
- Uploads go through Medusa File. Production adult video needs object storage (S3 when env is set); local File is development-only.
- Duplicate storefront UI in `apps/storefront` and `apps/storefront-pet`. Journal fetches use `cache: "no-store"` like catalog.
