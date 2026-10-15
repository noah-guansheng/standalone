# Design: Journal review two-column layout

## Change boundary

- Gap: single-column `max-w-2xl` + full-width cover + inline CDN images vs article + sticky gallery.
- Lives in `apps/storefront-pet` Journal detail template, not Medusa `story.body`.
- Not doing: Xandria UI, Admin content edits, Vercel deploy.

## Layout

```
Desktop (small+ / 1024px)
+------------------------------+--------------------+
| breadcrumb                                        |
+------------------------------+--------------------+
| Title / subtitle / video     | sticky carousel    |
| GFM article (tables, lists)  | main + thumbs      |
+------------------------------+--------------------+
| Shop this story                                   |
+---------------------------------------------------+

Mobile
breadcrumb
Title / subtitle
carousel
article
Shop this story
```

Mobile keeps the heading first (a11y / orientation) then the carousel above the long article. Desktop puts title with the article on the left.

## Image feed

Pure helper `collectJournalGalleryImages` merges cover, markdown images, then product `images[]` (fallback thumbnail). Dedupe key is `protocol//host/pathname` so signed S3 query strings do not create duplicates.

`stripMarkdownImages` removes `![…](url)` from the body string before `renderJournalMarkdown`. GFM tables are untouched.

Product galleries are loaded with existing `listProductsByIds` (`STORE_PRODUCT_FIELDS` already includes `*images`). Failure falls back to cover + body images.

## Carousel

Pet-only client component modeled on PDP `ImageGallery` (prev/next + thumbs). Journal-specific copy and `data-testid`. Do not extract a shared package.

## Markdown

Reuse the pet GFM renderer from PR #2 (`remark-gfm` + `rehype-sanitize`). This branch cherry-picks that commit so tables keep working if this PR lands first.
