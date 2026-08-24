"use client"

import { Heart } from "@medusajs/icons"
import { useWishlist } from "@lib/hooks/use-wishlist"
import { useT } from "@lib/i18n/provider"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const WishlistButton = () => {
  const t = useT()
  const { count } = useWishlist()

  return (
    <LocalizedClientLink
      href="/wishlist"
      aria-label={t("layout.nav.wishlist")}
      title={t("layout.nav.wishlist")}
      className="relative flex items-center text-ink-soft transition-colors hover:text-ink"
      data-testid="nav-wishlist-link"
    >
      <Heart width={18} height={18} />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-semibold text-surface">
          {count}
        </span>
      )}
    </LocalizedClientLink>
  )
}

export default WishlistButton
