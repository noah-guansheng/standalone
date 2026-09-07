"use client"

import { HttpTypes } from "@medusajs/types"
import { ChevronLeftMini, ChevronRightMini, Image as PlaceholderImage } from "@medusajs/icons"
import { useT } from "@lib/i18n/provider"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useEffect, useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  productTitle?: string
  productDetail?: string
}

function galleryAlt(title: string, detail: string, index: number): string {
  if (index === 0) {
    return [title, detail].filter(Boolean).join(", ") || title || "Product"
  }
  return title ? `${title} detail` : "Product detail"
}

/**
 * Brand gallery: one large main image with prev/next on the photo
 * and thumbnail switching below. Single column; stacks above the buy box
 * on mobile.
 */
const ImageGallery = ({
  images,
  productTitle = "",
  productDetail = "",
}: ImageGalleryProps) => {
  const t = useT()
  const [active, setActive] = useState(0)
  const count = images.length
  const canCycle = count > 1

  useEffect(() => {
    setActive(0)
  }, [images])

  if (!count) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-card bg-surface-subtle text-ink-faint">
        <PlaceholderImage width={32} height={32} />
      </div>
    )
  }

  const safeIndex = Math.min(active, count - 1)
  const mainImage = images[safeIndex]
  const title = productTitle.trim()
  const detail = productDetail.trim()

  const showPrevious = () => {
    setActive((current) => (current - 1 + count) % count)
  }

  const showNext = () => {
    setActive((current) => (current + 1) % count)
  }

  return (
    <div className="flex flex-col gap-3" data-testid="image-gallery">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface-subtle">
        {!!mainImage?.url && (
          <Image
            key={mainImage.id}
            src={mainImage.url}
            priority
            className="object-cover object-center"
            alt={galleryAlt(title, detail, safeIndex)}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        )}
        {canCycle && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label={t("product.gallery.previousImage")}
              className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-elevated/90 text-ink shadow-card backdrop-blur-sm transition-colors hover:bg-surface-elevated"
              data-testid="gallery-previous"
            >
              <ChevronLeftMini />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label={t("product.gallery.nextImage")}
              className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-surface-elevated/90 text-ink shadow-card backdrop-blur-sm transition-colors hover:bg-surface-elevated"
              data-testid="gallery-next"
            >
              <ChevronRightMini />
            </button>
          </>
        )}
      </div>
      {canCycle && (
        <div
          className="flex gap-3"
          role="tablist"
          aria-label={t("product.gallery.imagesLabel")}
        >
          {images.map((image, index) => (
            <button
              key={image.id}
              type="button"
              role="tab"
              aria-selected={index === safeIndex}
              aria-label={t("product.gallery.viewImage", {
                index: index + 1,
                title: title || "Product",
              })}
              onClick={() => setActive(index)}
              className={clx(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-card border bg-surface-subtle transition-colors",
                index === safeIndex
                  ? "border-accent"
                  : "border-transparent hover:border-ink/30"
              )}
              data-testid={`gallery-thumbnail-${index}`}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  alt={galleryAlt(title, detail, index)}
                  className="object-cover object-center"
                  fill
                  sizes="64px"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ImageGallery
