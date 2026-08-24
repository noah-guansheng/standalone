"use client"

import {
  ArrowRightOnRectangle,
  ChevronDown,
  CubeSolid,
  Heart,
  MapPin,
  User,
} from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { useT } from "@lib/i18n/provider"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const t = useT()
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }

  const handleLogout = async () => {
    await signout(countryCode)
  }

  return (
    <div>
      <div className="small:hidden" data-testid="mobile-account-nav">
        {route !== `/${countryCode}/account` ? (
          <LocalizedClientLink
            href="/account"
            className="flex items-center gap-x-2 py-2 text-sm text-ink"
            data-testid="account-main-link"
          >
            <>
              <ChevronDown className="transform rotate-90" />
              <span>{t("account.nav.account")}</span>
            </>
          </LocalizedClientLink>
        ) : (
          <>
            <div className="font-display mb-4 px-8 text-xl font-semibold text-ink">
              {t("account.nav.hello", { firstName: customer?.first_name ?? "" })}
            </div>
            <div className="text-sm">
              <ul>
                <li>
                  <LocalizedClientLink
                    href="/account/profile"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-ink"
                    data-testid="profile-link"
                  >
                    <>
                      <div className="flex items-center gap-x-2">
                        <User width={20} height={20} />
                        <span>{t("account.nav.profile")}</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/addresses"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-ink"
                    data-testid="addresses-link"
                  >
                    <>
                      <div className="flex items-center gap-x-2">
                        <MapPin width={20} height={20} />
                        <span>{t("account.nav.addresses")}</span>
                      </div>
                      <ChevronDown className="transform -rotate-90" />
                    </>
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/account/orders"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-ink"
                    data-testid="orders-link"
                  >
                    <div className="flex items-center gap-x-2">
                      <CubeSolid width={20} height={20} />
                      <span>{t("account.nav.orders")}</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <LocalizedClientLink
                    href="/wishlist"
                    className="flex items-center justify-between border-b border-hairline px-8 py-4 text-ink"
                    data-testid="wishlist-link"
                  >
                    <div className="flex items-center gap-x-2">
                      <Heart width={20} height={20} />
                      <span>{t("account.nav.wishlist")}</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </LocalizedClientLink>
                </li>
                <li>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between border-b border-hairline px-8 py-4 text-ink"
                    onClick={handleLogout}
                    data-testid="logout-button"
                  >
                    <div className="flex items-center gap-x-2">
                      <ArrowRightOnRectangle />
                      <span>{t("account.nav.logOut")}</span>
                    </div>
                    <ChevronDown className="transform -rotate-90" />
                  </button>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
      <div className="hidden small:block" data-testid="account-nav">
        <div>
          <div className="pb-4">
            <h3 className="font-display text-base font-semibold text-ink">
              {t("account.nav.account")}
            </h3>
          </div>
          <div className="text-sm">
            <ul className="mb-0 flex flex-col items-start justify-start gap-y-3">
              <li>
                <AccountNavLink
                  href="/account"
                  route={route!}
                  data-testid="overview-link"
                >
                  {t("account.nav.overview")}
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/profile"
                  route={route!}
                  data-testid="profile-link"
                >
                  {t("account.nav.profile")}
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/addresses"
                  route={route!}
                  data-testid="addresses-link"
                >
                  {t("account.nav.addresses")}
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/account/orders"
                  route={route!}
                  data-testid="orders-link"
                >
                  {t("account.nav.orders")}
                </AccountNavLink>
              </li>
              <li>
                <AccountNavLink
                  href="/wishlist"
                  route={route!}
                  data-testid="wishlist-link"
                >
                  {t("account.nav.wishlist")}
                </AccountNavLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-ink-soft transition-colors hover:text-ink"
                  data-testid="logout-button"
                >
                  {t("account.nav.logOut")}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

type AccountNavLinkProps = {
  href: string
  route: string
  children: React.ReactNode
  "data-testid"?: string
}

const AccountNavLink = ({
  href,
  route,
  children,
  "data-testid": dataTestId,
}: AccountNavLinkProps) => {
  const { countryCode }: { countryCode: string } = useParams()

  const active = route.split(countryCode)[1] === href
  return (
    <LocalizedClientLink
      href={href}
      className={clx(
        "text-ink-soft transition-colors hover:text-ink",
        {
          "font-semibold text-accent": active,
        }
      )}
      data-testid={dataTestId}
    >
      {children}
    </LocalizedClientLink>
  )
}

export default AccountNav
