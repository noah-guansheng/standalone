import assert from "node:assert/strict"
import { test } from "node:test"

import type { HttpTypes } from "@medusajs/types"

import {
  collectJournalGalleryImages,
  normalizeJournalImageKey,
  productGalleryImages,
} from "./journal-gallery"

test("collects cover, body, then product images and dedupes by path", () => {
  const signedCover =
    "https://xandria-media-prod.s3.ap-east-1.amazonaws.com/journal-leashic-cover.png?X-Amz-Signature=one"
  const sameCoverLater =
    "https://xandria-media-prod.s3.ap-east-1.amazonaws.com/journal-leashic-cover.png?X-Amz-Signature=two"

  const images = collectJournalGalleryImages({
    coverUrl: signedCover,
    coverAlt: "Leashic review",
    bodyImages: [
      {
        url: "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-2.png",
        alt: "Handle",
      },
      { url: sameCoverLater, alt: "Cover again" },
    ],
    productImages: [
      {
        url: "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-2.png",
        alt: "Product duplicate",
      },
      {
        url: "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2.png",
        alt: "Leashic 6-in-1 Retractable Dog Leash with LED",
      },
    ],
  })

  assert.deepEqual(
    images.map((image) => [image.source, normalizeJournalImageKey(image.url)]),
    [
      [
        "cover",
        "https://xandria-media-prod.s3.ap-east-1.amazonaws.com/journal-leashic-cover.png",
      ],
      [
        "body",
        "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2-2.png",
      ],
      [
        "product",
        "https://d2dvyz9h3vne9m.cloudfront.net/catalog/leashic-6in1-leash-v2.png",
      ],
    ]
  )
})

test("productGalleryImages prefers images[] over thumbnail", () => {
  const products = [
    {
      id: "prod_1",
      title: "Leashic 6-in-1 Retractable Dog Leash with LED",
      thumbnail: "https://cdn.example.com/thumb.png",
      images: [
        { id: "img_1", url: "https://cdn.example.com/a.png" },
        { id: "img_2", url: "https://cdn.example.com/b.png" },
      ],
    },
    {
      id: "prod_2",
      title: "Hamacat Hanging Cat Hammock",
      thumbnail: "https://cdn.example.com/ham-thumb.png",
      images: [],
    },
  ] as HttpTypes.StoreProduct[]

  assert.deepEqual(productGalleryImages(products), [
    {
      url: "https://cdn.example.com/a.png",
      alt: "Leashic 6-in-1 Retractable Dog Leash with LED",
    },
    {
      url: "https://cdn.example.com/b.png",
      alt: "Leashic 6-in-1 Retractable Dog Leash with LED",
    },
    {
      url: "https://cdn.example.com/ham-thumb.png",
      alt: "Hamacat Hanging Cat Hammock",
    },
  ])
})
