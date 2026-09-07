import { listCategories } from "@lib/data/categories"
import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import MobileMenu from "@modules/layout/components/mobile-menu"
import WishlistButton from "@modules/layout/components/wishlist-button"
import { Suspense } from "react"

export default async function Nav() {
  const categories = (await listCategories().catch(() => null)) ?? []
  const t = await getT()

  const topCategories: HttpTypes.StoreProductCategory[] = categories
    .filter((c) => !c.parent_category_id && c.name)
    .slice(0, 4)

  return (
    <div className="sticky top-0 inset-x-0 z-50 group">
      <header className="relative h-20 border-b border-hairline bg-surface">
        <nav
          className="content-container grid h-full grid-cols-[1fr_auto_1fr] items-center"
          aria-label={t("layout.nav.mainNavigation")}
        >
          <div className="flex h-full items-center gap-8">
            <MobileMenu categories={topCategories} />
            <ul className="hidden h-full items-center gap-6 small:flex">
              <li className="flex h-full items-center">
                <LocalizedClientLink
                  href="/store"
                  className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                  data-testid="nav-store-link"
                >
                  {t("layout.nav.shopAll")}
                </LocalizedClientLink>
              </li>
              <li className="flex h-full items-center">
                <LocalizedClientLink
                  href="/journal"
                  className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                  data-testid="nav-journal-link"
                >
                  {t("layout.nav.journal")}
                </LocalizedClientLink>
              </li>
              {topCategories.map((category) => (
                <li key={category.id} className="flex h-full items-center">
                  <LocalizedClientLink
                    href={`/categories/${category.handle}`}
                    className="text-sm font-medium text-ink-soft transition-colors hover:text-ink"
                    data-testid={`nav-category-${category.handle}`}
                  >
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </div>

          <LocalizedClientLink
            href="/"
            className="font-display text-xl font-semibold tracking-tight text-ink"
            data-testid="nav-home-link"
          >
            {BRAND_NAME}
          </LocalizedClientLink>

          <div className="flex h-full items-center justify-end gap-6">
            <LocalizedClientLink
              href="/store"
              aria-label={t("layout.nav.searchProducts")}
              title={t("layout.nav.search")}
              className="text-ink-soft transition-colors hover:text-ink"
              data-testid="nav-search-link"
            >
              <span className="font-display text-sm">{t("layout.nav.search")}</span>
            </LocalizedClientLink>
            <WishlistButton />
            <LocalizedClientLink
              className="hidden text-sm font-medium text-ink-soft transition-colors hover:text-ink small:block"
              href="/account"
              data-testid="nav-account-link"
            >
              {t("layout.nav.account")}
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="text-sm font-medium text-ink-soft hover:text-ink"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  {t("layout.nav.cart")}
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
