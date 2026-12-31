# Journal Stories

Shoppable editorial stories (video or article) used for promotion and SEO.

## When this applies

Adding or changing the `story` module, `/admin/journal-stories`, `/store/journal-stories`, Admin Journal UI, storefront `/journal` pages, related-journal PDP rail, journal sitemap entries, or `S3_FILE_*` upload env.

## Scenario: publish and read a journal story

### 1. Scope / Trigger

First custom Medusa **data** module in this app. Crosses Admin, Store API, File, sales channels, and both storefronts. Adult and pet video rules differ.

### 2. Signatures

- Model `story` (`src/modules/story/models/story.ts`): `id`, unique `handle`, `title`, `subtitle?`, `seo_title`, `seo_description`, `body`, `type` (`article`|`video`), `status` (`draft`|`published`), `cover_file_id?`, `video_file_id?`, `embed_url?`, `published_at?`
- Links: story <-> `sales_channel` (one), story <-> `product` (many). Cardinality is declared on the `defineLink` call, not inferred: story side `isList: true` (a channel has many stories), sales_channel side `isList: false` (a story has one channel); story <-> product is many-to-many, both sides `isList: true`.
- Admin: `GET|POST /admin/journal-stories`, `GET|POST /admin/journal-stories/:id`, `POST /admin/journal-stories/:id/publish`, `POST /admin/journal-stories/:id/unpublish`
- Store: `GET /store/journal-stories?limit&offset&product_id`, `GET /store/journal-stories/:handle`
- Publish gate: `assertStoryPublishable` in `src/lib/journal/publish-story.ts`
- Public storefront path: `/journal`, `/journal/[handle]` (not `/stories`)

### 3. Contracts

Store list/detail returns only `status=published` rows whose sales channel is in `req.publishable_key_context.sales_channel_ids`. Wrong channel or draft handle → 404 on retrieve, empty list on list.

Store story DTO: `id, handle, title, subtitle, seo_title, seo_description, body, type, cover_url, video_url, embed_url, published_at, products[]` (`id, handle, title, thumbnail`). Adult responses set `embed_url` to `null`.

Env (all optional locally; all required together for S3):

| Key | Role |
|-----|------|
| `S3_FILE_URL` | CloudFront origin used as the public file base URL |
| `S3_ACCESS_KEY_ID` | S3 access key |
| `S3_SECRET_ACCESS_KEY` | S3 secret |
| `S3_REGION` | Region (`ap-east-1`) |
| `S3_BUCKET` | Private bucket (Block Public Access on) |
| `S3_ENDPOINT` | Optional custom endpoint |

`medusa-config.ts` registers `@medusajs/medusa/file-s3` only when every required S3 key is set, with `acl: false` so AWS Block Public Access / Bucket owner enforced buckets accept PutObject. Local File is the development default. Do not make the bucket public; put CloudFront OAC in front.

### 4. Validation & Error Matrix

| Condition | Error |
|-----------|--------|
| Publish missing title/handle/seo/body/cover | `INVALID_DATA` (`… is required to publish.`) |
| Publish with no product ids | `INVALID_DATA` (`Publish requires at least one linked product.`) |
| Adult `video` without `video_file_id` | `INVALID_DATA` (uploaded mp4/webm required) |
| Adult `video` with `embed_url` | `INVALID_DATA` (no third-party embed) |
| Pet `video` with neither file nor allowlisted embed | `INVALID_DATA` |
| Embed host not YouTube/Vimeo | `INVALID_DATA` |
| `article` with video file or embed | `INVALID_DATA` |
| Uploaded video in `NODE_ENV=production` without S3 | `INVALID_DATA` (fail closed on publish) |
| Video over 100 MB or not `mp4`/`webm` | `INVALID_DATA` |
| Store retrieve draft or other channel | 404 |

Allowlisted embed hosts: `youtube.com`, `www.youtube.com`, `youtu.be`, `youtube-nocookie.com`, `vimeo.com`, `player.vimeo.com`. Persist the operator URL; derive `youtube.com/embed/` or `player.vimeo.com/video/` for the iframe. Never store iframe HTML.

Adult channel = not sales channel name `Pet Storefront` (`src/lib/journal/channel.ts`).

### 5. Good/Base/Bad Cases

- Good: pet video with YouTube URL + body + cover + one pet product → publish; Store pet `pk_` lists it; Xandria `pk_` does not.
- Base: adult article (no video) + body + cover + one adult product → publish; Xandria `/journal/[handle]` renders prose and product cards, no iframe.
- Bad: adult video with only a YouTube URL → publish rejected; storefront adult `JournalVideo` has no iframe path.

### 6. Tests Required

Unit (`TEST_TYPE=unit`, `src/lib/journal/__tests__/*.unit.spec.ts`):

- Embed allowlist accept/reject and derived embed URL
- Adult vs pet channel kind
- Publish gate matrix (article, adult video, pet embed, missing body/products)
- Handle slug uniqueness helper

Assert Store handlers use `publishable_key_context.sales_channel_ids`. Do not add a storefront Jest suite.

### 7. Wrong vs Correct

#### Wrong

```ts
// Product metadata as CMS, or YouTube iframe on Xandria
product.metadata.journal_video = "https://youtu.be/…"
```

#### Correct

```ts
assertStoryPublishable({
  type: "video",
  channel_kind: "adult",
  embed_url: null,
  video_file_id: "file_123",
  // title, handle, seo_*, body, cover_file_id, product_ids
})
```

Xandria plays `video_url` with `<video>`. Pet may iframe only a derived allowlisted embed URL.

## Design Decision: `/journal` + `story` module

**Context**: Need indexable shoppable content, not a generic blog.

**Options**: product metadata, headless CMS, custom module.

**Decision**: Custom `story` module. Public URL `/journal` for SEO. Entity name stays `story`. Both storefronts duplicate UI. Homepage shows a journal rail when the channel has published stories.

## Common Mistakes

- Passing plain linkables to `defineLink` (2026-12-31 incident): both sides default to `isList: false`, which Medusa treats as one-to-one. The story <-> sales_channel link was defined that way, so once Pet Storefront already had the two seeded stories, every new story failed to save in Admin with `Cannot create multiple links between 'story' and 'sales_channel'` — even though the link table itself allows many rows per channel. Always declare `isList` explicitly per the Links line above. The same shape also blocked reusing a product across stories until the story <-> product link was made many-to-many. No DB migration is needed for an `isList` change (same pivot table); a rebuild + restart picks up the new joiner config.
- Registering S3 File when only some `S3_FILE_*` keys are set (boot can break). Require the full set.
- Publishing adult video to the EC2 container disk. Production publish must fail closed without S3.
- Forgetting `npx medusa db:generate story` then `npx medusa db:migrate` after pulling the module. Admin `/app/journal-stories` returns 500 (`relation "story" does not exist`) until those run. Migrations live in `src/modules/story/migrations/`. Link tables are created by `db:migrate` sync.
- Putting Journal Admin on the Next storefront. Admin is backend `/app/journal-stories`.
- Indexing every country in the sitemap. Only `dk`.
- Rendering Journal `body` with a heading/list-only markdown subset. Review posts store GFM pipe tables (`| Field | Detail |`) and may use `![alt](url)`. Both storefronts (`apps/storefront/src/lib/util/journal-markdown.ts` and `apps/storefront-pet/src/lib/util/journal-markdown.ts`) must run remark-gfm + rehype-sanitize so those become `<table>` / `<img>`. Do not convert Admin body to HTML while the renderer still escapes raw tags. Do not add a storefront Jest suite; each helper has a `node:test` file next to it (`npm run test:journal-md --workspace=@dtc/storefront` / `@dtc/storefront-pet`).
- Happy Tail review detail is two-column on `small+` (1024px): title + GFM article on the left, sticky carousel on the right. Mobile is title / subtitle, then carousel, then article. Carousel sources, first URL wins: cover, markdown `![]()`, linked product `images[]` (thumbnail only if the gallery is empty). Body images that enter the carousel are stripped before GFM render so the same photo is not shown twice. Xandria stays single-column.
