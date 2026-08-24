import { Metadata } from "next"

import { getT } from "@lib/i18n/server"
import WishlistGrid from "@modules/wishlist/components/wishlist-grid"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()

  return {
    title: t("common.wishlist.metaTitle"),
    description: t("common.wishlist.metaDescription"),
  }
}

export default async function WishlistPage() {
  const t = await getT()

  return (
    <div className="content-container py-10 small:py-16">
      <div className="w-full" data-testid="wishlist-page-wrapper">
        <div className="mb-8 flex flex-col gap-y-2">
          <h1 className="font-display text-3xl font-medium text-ink">
            {t("common.wishlist.pageHeading")}
          </h1>
          <p className="text-sm text-ink-soft">
            {t("common.wishlist.pageSubheading")}
          </p>
        </div>
        <WishlistGrid />
      </div>
    </div>
  )
}
