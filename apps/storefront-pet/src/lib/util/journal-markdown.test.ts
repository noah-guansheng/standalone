import assert from "node:assert/strict"
import { test } from "node:test"

import {
  extractMarkdownImages,
  renderJournalMarkdown,
  stripMarkdownImages,
} from "./journal-markdown"

test("renders GFM pipe tables as HTML tables", () => {
  const html = renderJournalMarkdown(`## Key facts / specs

| Field | Detail |
| --- | --- |
| Product name | Leashic 6-in-1 Retractable Dog Leash with LED |
| Brand | InnovaGoods |
`)

  assert.match(html, /<table>/)
  assert.match(html, /<th[^>]*>Field<\/th>/)
  assert.match(html, /<td[^>]*>InnovaGoods<\/td>/)
  assert.doesNotMatch(html, /<p>\| Field \| Detail \|<\/p>/)
  assert.match(html, /journal-table-wrap/)
})

test("renders markdown images when the URL is http(s)", () => {
  const html = renderJournalMarkdown(
    "![Leashic handle](https://cdn.example.com/leash.jpg)"
  )

  assert.match(
    html,
    /<img[^>]+src="https:\/\/cdn\.example\.com\/leash\.jpg"[^>]*>/
  )
  assert.match(html, /alt="Leashic handle"/)
  assert.doesNotMatch(html, /!\[Leashic handle\]/)
})

test("keeps headings, lists, bold, and safe links", () => {
  const html = renderJournalMarkdown(`# Title

**EU dispatch** and a [Cedar tug](https://thehappytail.shop/products/cedar-tug).

- Best for: indoor cats
`)

  assert.match(html, /<h1>Title<\/h1>/)
  assert.match(html, /<strong>EU dispatch<\/strong>/)
  assert.match(html, /<a href="https:\/\/thehappytail\.shop\/products\/cedar-tug"/)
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
![Leashic handle](https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-2.png)
![walk](https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-3.png "On a walk")
![bad](javascript:alert(1))
<img src="https://cdn.example.com/extra.png" alt="extra">
`)

  assert.deepEqual(
    images.map((image) => image.url),
    [
      "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-2.png",
      "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-3.png",
      "https://cdn.example.com/extra.png",
    ]
  )
  assert.equal(images[0]?.alt, "Leashic handle")
})

test("strips body images but keeps GFM tables", () => {
  const stripped = stripMarkdownImages(`Intro paragraph.

![Leashic handle](https://cdn.example.com/leash.jpg)

## Key facts / specs

| Field | Detail |
| --- | --- |
| Brand | InnovaGoods |
`)

  assert.doesNotMatch(stripped, /!\[Leashic handle\]/)
  assert.doesNotMatch(stripped, /cdn\.example\.com/)
  assert.match(stripped, /\| Field \| Detail \|/)
  assert.match(stripped, /Intro paragraph/)
})
