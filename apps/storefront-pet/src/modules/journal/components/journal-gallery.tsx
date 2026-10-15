"use client"

import { ChevronLeftMini, ChevronRightMini } from "@medusajs/icons"
import { useT } from "@lib/i18n/provider"
import type { JournalGalleryImage } from "@lib/util/journal-gallery"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useEffect, useState } from "react"

type JournalGalleryProps = {
  images: JournalGalleryImage[]
  title: string
}

/**
 * Review photo carousel. Prev/next on the main frame, thumbs below.
 * Sticky positioning is applied by the parent so this node can stay free
 * of overflow that would break Chromium sticky.
 */
const JournalGallery = ({ images, title }: JournalGalleryProps) => {
  const t = useT()
  const [active, setActive] = useState(0)
  const count = images.length
  const canCycle = count > 1

  useEffect(() => {
    setActive(0)
  }, [images])

  if (!count) {
    return null
  }

  const safeIndex = Math.min(active, count - 1)
  const mainImage = images[safeIndex]
  const labelTitle = title.trim() || t("pages.journal.heading")

  const showPrevious = () => {
    setActive((current) => (current - 1 + count) % count)
  }

  const showNext = () => {
    setActive((current) => (current + 1) % count)
  }

  return (
    <div className="flex flex-col gap-3" data-testid="journal-gallery">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface-subtle">
        {mainImage ? (
          <Image
            key={mainImage.id}
            src={mainImage.url}
            alt={mainImage.alt || labelTitle}
            fill
            priority
            className="object-cover object-center"
            sizes="(max-width: 1024px) 100vw, 44vw"
          />
        ) : null}
        {canCycle ? (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label={t("pages.journal.previousImage")}
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-elevated/90 text-ink shadow-card backdrop-blur-sm transition-colors hover:bg-surface-elevated"
              data-testid="journal-gallery-previous"
            >
              <ChevronLeftMini />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label={t("pages.journal.nextImage")}
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-elevated/90 text-ink shadow-card backdrop-blur-sm transition-colors hover:bg-surface-elevated"
              data-testid="journal-gallery-next"
            >
              <ChevronRightMini />
            </button>
          </>
        ) : null}
      </div>
      {canCycle ? (
        <div
          className="flex gap-3 overflow-x-auto"
          role="tablist"
          aria-label={t("pages.journal.galleryLabel")}
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              aria-label={t("pages.journal.viewImage", {
                index: index + 1,
                title: labelTitle,
              })}
              onClick={() => setActive(index)}
              className={clx(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-card border bg-surface-subtle transition-colors",
                index === safeIndex
                  ? "border-accent"
                  : "border-transparent hover:border-ink/30"
              )}
              data-testid={`journal-gallery-thumbnail-${index}`}
            >
              <Image
                src={image.url}
                alt={image.alt || labelTitle}
                fill
                className="object-cover object-center"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export default JournalGallery
