# Happy Tail Journal review two-column layout

## Goal

Redesign The Happy Tail Journal review detail so product photography lives in a dedicated carousel, not stuffed into a single left-biased column of prose.

Target stories: `leashic-6in1-leash-review`, `hamacat-hammock-review`.

## Requirements

- Desktop (`small+`, 1024px, same as Tailwind `lg` in this repo): two columns. Left = title / subtitle / optional video / GFM article. Right = sticky image carousel.
- Mobile: heading first, then carousel, then article body (carousel above the article).
- Carousel sources, priority order, deduped by normalized URL (scheme + host + pathname):
  1. Story cover (`cover_url`)
  2. Images referenced in markdown body (`![alt](https://…cdn…)`)
  3. Linked product gallery images (PASS handles such as `leashic-6in1-leash` / `hamacat-hammock` when the story links them)
- Body still renders through the pet GFM path (`remark-gfm` + sanitize). Tables must remain real `<table>`s.
- Inline body images that feed the carousel are stripped from the article so the same large photo is not shown twice.
- Pet storefront only. Do not change Xandria `apps/storefront`, Medusa content, or deploy Vercel.

## Acceptance Criteria

- [ ] `/journal/[handle]` on Happy Tail is two-column on `small+` and stacked on mobile with carousel above the article body.
- [ ] Cover hero is no longer a full-width 16/9 band above the article; the cover is the first carousel slide when present.
- [ ] GFM spec tables still render as HTML tables.
- [ ] Linked product gallery images appear in the carousel when Store catalog data is available.
- [ ] Xandria journal detail is unchanged.
- [ ] No Vercel deploy from this task.

## Notes

Ops Lead requested a draft PR plus a Chinese handoff. Explicitly **未部署**.
