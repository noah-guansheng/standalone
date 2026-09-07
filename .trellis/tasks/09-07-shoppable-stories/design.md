# Design: shoppable journal stories

## Architecture

New Medusa data module `story` (first custom data module in this app). Public storefront path stays `/journal`. Do not add a second app or `packages/ui`.

```
Admin /app/journal-stories
  -> POST/GET/POST/POST /admin/journal-stories
  -> Medusa File upload for cover + adult/pet video
  -> story + links (product, sales_channel)

Storefront (pk_ selects channel)
  -> GET /store/journal-stories
  -> GET /store/journal-stories/:handle
  -> /journal list + /journal/[handle]
  -> PDP related stories
```

## Boundaries

| Layer | Owns | Does not own |
|-------|------|----------------|
| `apps/backend/src/modules/story` | Story model, service, publish gates | HTML rendering, SEO tags |
| `apps/backend/src/links` | story-product, story-sales_channel | Product catalog fields |
| `apps/backend/src/api/admin/journal-stories` | Operator CRUD | Storefront routes |
| `apps/backend/src/api/store/journal-stories` | Published, channel-scoped reads | Admin mutations |
| `apps/backend/src/lib/journal` | Embed allowlist, handle slug, publish validation | UI |
| `apps/backend/src/admin/routes/journal-stories` | Admin list/edit UI | Storefront chrome |
| Each storefront `lib/data/journal.ts` + `modules/journal` | Pages, PDP rail, sitemap, JSON-LD | Persistence |

## Data model

`story` fields:

- `id`, `handle` (unique), `title`, `subtitle` (optional)
- `seo_title`, `seo_description`
- `body` (markdown string)
- `type`: `article` \| `video`
- `status`: `draft` \| `published`
- `cover_file_id` (required to publish)
- `video_file_id` (nullable)
- `embed_url` (nullable; raw operator URL, never iframe HTML)
- `published_at` (set on first publish, kept on later edits)
- timestamps

Links (Medusa `defineLink`, not FK columns on product):

- story <-> sales_channel (required, one channel per story)
- story <-> product (one or more)

Publish validation (`src/lib/journal/publish-story.ts`):

1. `title`, `handle`, `seo_title`, `seo_description`, `body`, `cover_file_id` present
2. At least one linked product in that sales channel
3. If `type=video` and channel is adult: `video_file_id` required; `embed_url` must be empty
4. If `type=video` and channel is pet: `video_file_id` **or** allowlisted `embed_url`
5. If `type=article`: both video fields empty
6. Adult channel detected the same way as support chat (`isPetSalesChannelName` / channel name `Pet Storefront`)

Handle: slug from title, unique globally so `/journal/[handle]` never collides across brands on one backend.

## API contracts

Store (publishable key required; reuse `req.publishable_key_context.sales_channel_ids`):

```
GET /store/journal-stories
  query: limit, offset, product_id?
  response: { stories, count }

GET /store/journal-stories/:handle
  404 if missing, draft, or wrong channel
  response: { story } with products { id, handle, title, thumbnail }
```

Story store DTO: `id, handle, title, subtitle, seo_title, seo_description, body, type, cover_url, video_url, embed_url, published_at, products[]`. Resolve file URLs in the route. Never return the other channel's rows.

Admin (session auth):

```
GET    /admin/journal-stories
GET    /admin/journal-stories/:id
POST   /admin/journal-stories
POST   /admin/journal-stories/:id
POST   /admin/journal-stories/:id/publish
POST   /admin/journal-stories/:id/unpublish
```

File bytes use existing `POST /admin/uploads`. Admin form sends file ids.

## Storefront

Duplicate in both apps (directory-structure rule):

- `src/lib/data/journal.ts` — `sdk.client.fetch` + `cache: "no-store"`
- `src/app/[countryCode]/(main)/journal/page.tsx`
- `src/app/[countryCode]/(main)/journal/[handle]/page.tsx`
- `src/modules/journal/templates/*`
- `src/lib/seo/json-ld.ts` — `buildArticleJsonLd`, `buildVideoObjectJsonLd`
- `sitemap.ts` — add `/journal` and each published handle for `dk`
- Nav (desktop + `MobileMenu`) and footer About/Shop cluster: Journal -> `/journal`
- `modules/products/templates` — related journal rail after tabs / before related products
- i18n keys under `layout.nav.journal`, `layout.footer.journal`, `pages.journal.*`
- Body: render markdown to semantic HTML inside existing `.velora-prose` (sanitize; no raw HTML from Admin)
- Pet video: iframe only from derived allowlisted embed URL
- Adult video: `<video controls>` from first-party `video_url`
- Cover and video hosts: extend `next.config.js` `images.remotePatterns` / media if S3 host is known; do not hardcode undeployed hostnames

Empty journal list: i18n empty state, no fake posts.

## Admin UI

Custom Admin route `src/admin/routes/journal-stories/page.tsx` (same pattern as `product-batch`): list, create, edit, publish. Fields: type, channel, title, handle, SEO, cover, video file or embed URL (embed input hidden/disabled when the selected channel is not pet), markdown body, product multi-select filtered by channel.

## File storage

- Development: default local File provider.
- Production: if `S3_FILE_*` (or Medusa's documented S3 file env) is set, register `@medusajs/medusa/file-s3`. Document keys in both env templates. Adult video on Railway without S3 is a known outage on redeploy; do not silently use local disk in `NODE_ENV=production`.
- Accept `image/*` for cover and `video/mp4`, `video/webm` for video. Cap video at 100 MB in Admin copy and server check.

## Compatibility

- No catalog migration. Demo clothing and existing products unchanged.
- New module migrate via `medusa db:migrate` / `npm run predeploy`.
- Rollback: unpublish stories, remove Admin nav, keep tables (do not drop in a hotfix).

## Trade-offs

- Custom module vs product metadata: metadata cannot list, sitemap, or channel-scope a content hub.
- `/journal` vs `/stories`: editorial URL for SEO; code entity stays `story`.
- No Mux: first-party files are progressive download. Enough for short 种草 clips before a paid transcoding vendor.
- Duplicate storefront files: required by current spec; do not extract a package.

## Operations

- Operators write English stories. No seed stories required for launch.
- After deploy: set S3 before publishing adult videos; confirm `STORE_CORS` already includes both storefronts (it does in the production template).
- Logs: story id, channel, action. Do not log file bytes or customer PII.
