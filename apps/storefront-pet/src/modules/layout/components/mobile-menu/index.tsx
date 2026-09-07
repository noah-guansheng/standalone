"use client"

import { BarsThree, XMark } from "@medusajs/icons"
import { HttpTypes } from "@medusajs/types"
import { useT } from "@lib/i18n/provider"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useEffect, useState } from "react"

const MobileMenu = ({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) => {
  const t = useT()
  const [open, setOpen] = useState(false)

  const menuLinks = [
    { label: t("layout.mobileMenu.shopAll"), href: "/store" },
    { label: t("layout.mobileMenu.journal"), href: "/journal" },
    { label: t("layout.mobileMenu.wishlist"), href: "/wishlist" },
    { label: t("layout.mobileMenu.about"), href: "/about" },
    { label: t("layout.mobileMenu.faq"), href: "/faq" },
    { label: t("layout.mobileMenu.account"), href: "/account" },
  ]

  useEffect(() => {
    document.documentElement.classList.toggle("menu-open", open)
    return () => {
      document.documentElement.classList.remove("menu-open")
    }
  }, [open])

  return (
    <div className="flex h-full items-center small:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t("layout.mobileMenu.closeMenu") : t("layout.mobileMenu.openMenu")}
        onClick={() => setOpen((state) => !state)}
        className="flex items-center text-ink"
        data-testid="nav-menu-button"
      >
        {open ? <XMark className="h-5 w-5" /> : <BarsThree className="h-5 w-5" />}
      </button>

      {open ? (
        <div
          id="mobile-menu"
          className="fixed inset-0 z-[60] flex flex-col bg-surface"
          data-testid="mobile-menu-panel"
        >
          <div className="flex h-20 items-center justify-between border-b border-hairline px-6">
            <span className="font-display text-xl font-semibold tracking-tight text-ink">
              {t("layout.mobileMenu.menu")}
            </span>
            <button
              type="button"
              aria-label={t("layout.mobileMenu.closeMenu")}
              onClick={() => setOpen(false)}
              className="text-ink"
              data-testid="close-menu-button"
            >
              <XMark className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-6 py-8">
            <ul className="flex flex-col gap-5">
              {categories.map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink
                    href={`/categories/${category.handle}`}
                    onClick={() => setOpen(false)}
                    className="font-display text-2xl font-medium text-ink"
                  >
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
              {menuLinks.map((link) => (
                <li key={link.href}>
                  <LocalizedClientLink
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="font-display text-2xl font-medium text-ink"
                  >
                    {link.label}
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-2 border-t border-hairline pt-6 text-sm text-ink-faint">
              <LocalizedClientLink
                href="/shipping"
                onClick={() => setOpen(false)}
                className="hover:text-ink"
              >
                {t("layout.mobileMenu.shipping")}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/returns"
                onClick={() => setOpen(false)}
                className="hover:text-ink"
              >
                {t("layout.mobileMenu.returns")}
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/privacy-policy"
                onClick={() => setOpen(false)}
                className="hover:text-ink"
              >
                {t("layout.mobileMenu.privacyPolicy")}
              </LocalizedClientLink>
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  )
}

export default MobileMenu
