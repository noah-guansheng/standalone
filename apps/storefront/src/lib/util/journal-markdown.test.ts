import assert from "node:assert/strict"
import { test } from "node:test"

import {
  extractMarkdownImages,
  renderJournalMarkdown,
  stripMarkdownImages,
} from "./journal-markdown"

test("renders GFM pipe tables as HTML tables", () => {
  const html = renderJournalMarkdown("| Field | Detail |\n| --- | --- |\n| A | B |")

  assert.match(html, /<table>/)
  assert.match(html, /<th[^>]*>Field<\/th>/)
  assert.match(html, /<td[^>]*>A<\/td>/)
  assert.match(html, /<td[^>]*>B<\/td>/)
  assert.doesNotMatch(html, /<p>\| Field \| Detail \|<\/p>/)
  assert.match(html, /journal-table-wrap/)
})

test("renders review-style spec tables without leftover pipe paragraphs", () => {
  const html = renderJournalMarkdown(`## Key facts / specs

| Field | Detail |
| --- | --- |
| Product name | Aura Pebble |
| Brand | Xandria |
`)

  assert.match(html, /<table>/)
  assert.match(html, /<th[^>]*>Field<\/th>/)
  assert.match(html, /<td[^>]*>Xandria<\/td>/)
  assert.doesNotMatch(html, /<p>\| Field \| Detail \|<\/p>/)
})

test("renders markdown images when the URL is http(s)", () => {
  const html = renderJournalMarkdown(
    "![Aura Pebble](https://cdn.example.com/pebble.jpg)"
  )

  assert.match(
    html,
    /<img[^>]+src="https:\/\/cdn\.example\.com\/pebble\.jpg"[^>]*>/
  )
  assert.match(html, /alt="Aura Pebble"/)
  assert.doesNotMatch(html, /!\[Aura Pebble\]/)
})

test("keeps headings, lists, bold, and safe links", () => {
  const html = renderJournalMarkdown(`# Title

**EU dispatch** and a [Aura Pebble](https://shopxandria.com/products/aura-pebble).

- Best for: travel
`)

  assert.match(html, /<h1>Title<\/h1>/)
  assert.match(html, /<strong>EU dispatch<\/strong>/)
  assert.match(html, /<a href="https:\/\/shopxandria\.com\/products\/aura-pebble"/)
  assert.match(html, /rel="noopener noreferrer"/)
  assert.match(html, /<li>/)
})

test("strips raw HTML and unsafe image or link URLs", () => {
  const html = renderJournalMarkdown(`<script>alert(1)</script>
<img src="javascript:alert(1)" alt="x">
[bad](javascript:alert(1))
![nope](data:image/gif;base64,AAAA)
`)

  assert.doesNotMatch(html, /<script/i)
  assert.doesNotMatch(html, /javascript:/i)
  assert.doesNotMatch(html, /data:image/)
  assert.doesNotMatch(html, /<img/)
})

test("extracts http markdown images and skips unsafe URLs", () => {
  const images = extractMarkdownImages(`
![Aura Pebble](https://cdn.example.com/pebble.jpg)
![detail](https://cdn.example.com/pebble-2.jpg "Close up")
![bad](javascript:alert(1))
<img src="https://cdn.example.com/extra.png" alt="extra">
`)

  assert.deepEqual(
    images.map((image) => image.url),
    [
      "https://cdn.example.com/pebble.jpg",
      "https://cdn.example.com/pebble-2.jpg",
      "https://cdn.example.com/extra.png",
    ]
  )
  assert.equal(images[0]?.alt, "Aura Pebble")
})

test("strips body images but keeps GFM tables", () => {
  const stripped = stripMarkdownImages(`Intro paragraph.

![Aura Pebble](https://cdn.example.com/pebble.jpg)

## Key facts / specs

| Field | Detail |
| --- | --- |
| Brand | Xandria |
`)

  assert.doesNotMatch(stripped, /!\[Aura Pebble\]/)
  assert.doesNotMatch(stripped, /cdn\.example\.com/)
  assert.match(stripped, /\| Field \| Detail \|/)
  assert.match(stripped, /Intro paragraph/)
})
