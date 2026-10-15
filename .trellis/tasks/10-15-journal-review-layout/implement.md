# Implement: Journal review two-column layout

1. Cherry-pick pet GFM renderer if it is not on `main`.
2. Add `extractMarkdownImages` / `stripMarkdownImages` next to `renderJournalMarkdown`.
3. Add `collectJournalGalleryImages` + `productGalleryImages` helper + node:test coverage.
4. Add `JournalGallery` client carousel.
5. Rework `journal-detail.tsx` to two columns; pass `countryCode` from the page; fetch linked product images.
6. Add journal gallery i18n keys (no em-dash).
7. Validate: `test:journal-md`, lint for storefront-pet. No deploy.
