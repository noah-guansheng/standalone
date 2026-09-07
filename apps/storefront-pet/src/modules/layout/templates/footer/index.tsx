import { BILLING_DESCRIPTOR, BRAND_NAME, BRAND_TAGLINE } from "@lib/brand"
import { listCategories } from "@lib/data/categories"
import { getT } from "@lib/i18n/server"
import { ArchiveBox, BadgeCheck, ShieldCheck } from "@medusajs/icons"
import Divider from "@modules/common/components/design-system/divider"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default async function Footer() {
  const t = await getT()
  const categories = (await listCategories().catch(() => null)) ?? []

  const topCategories = categories
    .filter((c) => !c.parent_category_id && c.name)
    .slice(0, 4)
    .map((c) => ({ label: c.name ?? "", href: `/categories/${c.handle}` }))

  const shopLinks = [{ label: t("layout.footer.shopAll"), href: "/store" }]

  const helpLinks = [
    { label: t("layout.footer.faq"), href: "/faq" },
    { label: t("layout.footer.shipping"), href: "/shipping" },
    { label: t("layout.footer.returns"), href: "/returns" },
    { label: t("layout.footer.contact"), href: "/contact" },
  ]

  const aboutLinks = [
    { label: t("layout.footer.aboutUs"), href: "/about" },
    { label: t("layout.footer.journal"), href: "/journal" },
    { label: t("layout.footer.privacyPolicy"), href: "/privacy-policy" },
    { label: t("layout.footer.termsOfUse"), href: "/terms-of-use" },
  ]

  const shopItems = [...shopLinks, ...topCategories]

  return (
    <footer className="border-t border-hairline bg-surface-elevated">
      <div className="content-container flex flex-col gap-12 py-16">
        <div className="flex flex-col gap-12 small:flex-row small:justify-between">
          <div className="max-w-xs">
            <LocalizedClientLink
              href="/"
              className="font-display text-xl font-semibold tracking-tight text-ink"
            >
              {BRAND_NAME}
            </LocalizedClientLink>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              {BRAND_TAGLINE} {t("layout.footer.blurb")}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            <nav aria-label={t("layout.footer.shop")}>
              <h3 className="text-xs font-semibold tracking-wide text-ink uppercase">
                {t("layout.footer.shop")}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {shopItems.map((item) => (
                  <li key={item.href}>
                    <LocalizedClientLink
                      href={item.href}
                      className="text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {item.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={t("layout.footer.help")}>
              <h3 className="text-xs font-semibold tracking-wide text-ink uppercase">
                {t("layout.footer.help")}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {helpLinks.map((item) => (
                  <li key={item.label}>
                    <LocalizedClientLink
                      href={item.href}
                      className="text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {item.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label={t("layout.footer.about")}>
              <h3 className="text-xs font-semibold tracking-wide text-ink uppercase">
                {t("layout.footer.about")}
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5">
                {aboutLinks.map((item) => (
                  <li key={item.href}>
                    <LocalizedClientLink
                      href={item.href}
                      className="text-sm text-ink-soft transition-colors hover:text-ink"
                    >
                      {item.label}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-card bg-surface px-6 py-5 small:flex-row small:items-center small:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-8">
            <span className="flex items-center gap-2 text-sm text-ink-soft">
              <ArchiveBox className="h-4 w-4 text-accent" />
              {t("layout.footer.trackedPackaging")}
            </span>
            <span className="flex items-center gap-2 text-sm text-ink-soft">
              <ShieldCheck className="h-4 w-4 text-accent" />
              {t("layout.footer.clearBilling", {
                billingDescriptor: BILLING_DESCRIPTOR,
              })}
            </span>
          </div>
          <span className="flex items-center gap-2 text-sm text-ink-soft">
            <BadgeCheck className="h-4 w-4 text-accent" />
            {t("layout.footer.vetInformed")}
          </span>
        </div>

        <div>
          <Divider />
          <div className="flex flex-col gap-4 pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
            <p>
              {t("layout.footer.copyright", {
                year: new Date().getFullYear(),
                brand: BRAND_NAME,
              })}
            </p>
            <p className="max-w-md leading-5">
              {t("layout.footer.privacyPromise", { brand: BRAND_NAME })}
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
