"use client"

import { HttpTypes } from "@medusajs/types"
import { Image as PlaceholderImage } from "@medusajs/icons"
import { useT } from "@lib/i18n/provider"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useEffect, useState } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
}

/**
 * Brand gallery: one large main image with thumbnail switching.
 * Single column everywhere; stacks naturally above the buy box on mobile.
 */
const ImageGallery = ({ images }: ImageGalleryProps) => {
  const t = useT()
  const [active, setActive] = useState(0)

  useEffect(() => {
    setActive(0)
  }, [images])

  if (!images.length) {
    return (
      <div className="flex aspect-[4/5] w-full items-center justify-center rounded-card bg-surface-subtle text-ink-faint">
        <PlaceholderImage width={32} height={32} />
      </div>
    )
  }

  const mainImage = images[Math.min(active, images.length - 1)]

  return (
    <div className="flex flex-col gap-3" data-testid="image-gallery">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface-subtle">
        {!!mainImage?.url && (
          <Image
            key={mainImage.id}
            src={mainImage.url}
            priority
            className="object-cover object-center"
            alt={t("product.gallery.imageAlt", { index: active + 1 })}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        )}
      </div>
      {images.length > 1 && (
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
              aria-selected={index === active}
              aria-label={t("product.gallery.viewImage", { index: index + 1 })}
              onClick={() => setActive(index)}
              className={clx(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-card border bg-surface-subtle transition-colors",
                index === active
                  ? "border-accent"
                  : "border-transparent hover:border-ink/30"
              )}
              data-testid={`gallery-thumbnail-${index}`}
            >
              {!!image.url && (
                <Image
                  src={image.url}
                  alt=""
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
