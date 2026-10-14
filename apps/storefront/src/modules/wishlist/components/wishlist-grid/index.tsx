"use client"

import { listProductsByIds } from "@lib/data/wishlist"
import { useWishlist } from "@lib/hooks/use-wishlist"
import { useT } from "@lib/i18n/provider"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import EmptyState from "@modules/common/components/empty-state"
import Thumbnail from "@modules/products/components/thumbnail"
import WishlistToggle from "@modules/wishlist/components/wishlist-toggle"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

const WishlistGrid = () => {
  const t = useT()
  const { ids, count } = useWishlist()
  const { countryCode } = useParams() as { countryCode: string }
  const [products, setProducts] = useState<HttpTypes.StoreProduct[]>([])
  const [region, setRegion] = useState<HttpTypes.StoreRegion | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!ids.length) {
      setProducts([])
      setRegion(null)
      setLoading(false)
      return
    }

    let active = true

    listProductsByIds({ ids, countryCode })
      .then((result) => {
        if (!active) {
          return
        }
        setProducts(result.products)
        setRegion(result.region)
      })
      .catch(() => {
        if (!active) {
          return
        }
        setProducts([])
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [ids, countryCode])

  if (loading && count > 0) {
    return (
      <div className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-3">
        {Array.from({ length: Math.min(count, 6) }).map((_, i) => (
          <div
            key={i}
            className="animate-pulse rounded-card bg-surface-subtle pb-16"
          />
        ))}
      </div>
    )
  }

  if (!count) {
    return (
      <EmptyState
        title={t("common.wishlist.emptyTitle")}
        description={t("common.wishlist.emptyDescription")}
        actionHref="/store"
        actionLabel={t("common.wishlist.emptyAction")}
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-8 small:grid-cols-3">
      {products.map((product) => (
        <WishlistItem key={product.id} product={product} region={region} />
      ))}
    </div>
  )
}

const WishlistItem = ({
  product,
  region,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion | null
}) => {
  const t = useT()
  const { defaultPrice } = getProductPrice({ product })

  return (
    <div className="group relative">
      <LocalizedClientLink
        href={`/products/${product.handle}`}
        className="block"
        data-testid={`wishlist-product-${product.id}`}
      >
        <div className="rounded-card bg-surface-elevated p-3 shadow-card transition-all duration-200 motion-safe:group-hover:-translate-y-0.5 group-hover:shadow-card-hover">
          <Thumbnail
            thumbnail={product.thumbnail}
            images={product.images}
            size="full"
            flat
          />
          <div className="mt-4 flex flex-col gap-1 px-1 pb-1">
            <span className="text-[15px] leading-5 font-medium text-ink transition-colors group-hover:text-accent">
              {product.title}
            </span>
            <div className="flex shrink-0 items-center gap-x-2">
              {defaultPrice?.price_type === "sale" && (
                <span className="text-sm text-ink-faint line-through">
                  {defaultPrice.original_price}
                </span>
              )}
              {defaultPrice && (
                <span
                  className={
                    defaultPrice.price_type === "sale"
                      ? "text-sm font-medium text-accent"
                      : "text-sm text-ink-soft"
                  }
                  data-testid="price"
                  data-product-handle={product.handle}
                  data-price-amount={defaultPrice.calculated_price_number}
                >
                  {defaultPrice.calculated_price}
                </span>
              )}
              {!defaultPrice && region && (
                <span className="text-sm text-ink-faint">
                  {t("common.wishlist.priceUnavailable")}
                </span>
              )}
            </div>
          </div>
        </div>
      </LocalizedClientLink>
      <WishlistToggle
        productId={product.id}
        size="small"
        className="absolute right-5 top-5"
        data-testid={`wishlist-remove-${product.id}`}
      />
    </div>
  )
}

export default WishlistGrid
