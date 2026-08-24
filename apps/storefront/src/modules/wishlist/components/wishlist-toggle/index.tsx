"use client"

import { Heart } from "@medusajs/icons"
import { useWishlist } from "@lib/hooks/use-wishlist"
import { useT } from "@lib/i18n/provider"
import { clx } from "@modules/common/components/ui"

type WishlistToggleProps = {
  productId: string
  size?: "small" | "medium"
  className?: string
  "data-testid"?: string
}

/**
 * Heart button that adds or removes a product from the browser-local
 * wishlist. Renders filled when the product is saved.
 */
const WishlistToggle = ({
  productId,
  size = "medium",
  className,
  "data-testid": dataTestid,
}: WishlistToggleProps) => {
  const t = useT()
  const { has, toggle } = useWishlist()
  const saved = has(productId)

  return (
    <button
      type="button"
      aria-label={
        saved
          ? t("common.wishlist.toggleRemove")
          : t("common.wishlist.toggleAdd")
      }
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault()
        toggle(productId)
      }}
      className={clx(
        "flex items-center justify-center rounded-pill border border-hairline bg-surface-elevated transition-colors",
        saved
          ? "text-accent"
          : "text-ink-faint hover:border-ink/30 hover:text-ink",
        size === "small" ? "h-8 w-8" : "h-10 w-10",
        className
      )}
      data-testid={dataTestid ?? "wishlist-toggle"}
      data-active={saved}
    >
      <Heart
        width={size === "small" ? 16 : 18}
        height={size === "small" ? 16 : 18}
        fill={saved ? "currentColor" : "none"}
      />
    </button>
  )
}

export default WishlistToggle
