# Story media and SEO constraints

## Indexing already in the repo

- Only `dk` is indexable (`apps/storefront/src/lib/seo/indexable-country.ts`).
- Non-`dk` country layouts set `robots: noindex` (`app/[countryCode]/layout.tsx`).
- Middleware adds `X-Robots-Tag: noindex, nofollow` for other countries.
- `sitemap.ts` lists `dk` home, static pages, collections, categories, products.
- JSON-LD helpers already exist for Organization, BreadcrumbList, FAQPage, Product (`lib/seo/json-ld.ts`).
- Product pages already have `seo_title` / `seo_description` metadata helpers.

Journal pages must reuse this market rule. Do not invent a second sitemap or index all country codes.

## Video hosting

- Backend File module is used today for Admin CSV sanitize only. `.env.template` and `.env.production.template` have no S3 / Mux / Cloudflare Stream keys.
- Railway disks are ephemeral. Adult upload-only video cannot rely on the local file provider in production.
- MVP: Medusa File. Use `@medusajs/medusa/file-s3` (or equivalent) when S3 env is set; otherwise local for development.
- No adaptive transcoding in this task. Browser-playable `mp4` / `webm` only. Document a size cap in Admin (100 MB).

## Embeds (pet channel only)

- Allowlist hostnames: `youtube.com`, `www.youtube.com`, `youtu.be`, `youtube-nocookie.com`, `vimeo.com`, `player.vimeo.com`.
- Store the operator URL, derive a safe embed URL in code. Do not persist or render raw iframe HTML.
- Adult channel: reject embed URLs on publish and never render a third-party player.

## JSON-LD for journal

- Every published story: `Article` (headline, description, image, datePublished, dateModified, author = brand Organization, mainEntityOfPage = canonical URL).
- Video stories: also `VideoObject` (name, description, thumbnailUrl, contentUrl or embedUrl, uploadDate).
- BreadcrumbList: Home -> Journal -> story title.
- Product links on the page are HTML internal links; do not invent a second Product graph on the journal page.
