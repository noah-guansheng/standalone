import React from "react"

import UnderlineLink from "@modules/common/components/interactive-link"

import { getT } from "@lib/i18n/server"
import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = async ({
  customer,
  children,
}) => {
  const t = await getT()

  const helpFooter = (
    <div className="flex flex-col items-start justify-between gap-8 border-t border-hairline py-12 small:flex-row small:items-end">
      <div>
        <h3 className="font-display mb-4 text-xl font-semibold text-ink">
          {t("account.accountLayout.gotQuestions")}
        </h3>
        <span className="text-sm text-ink-soft">
          {t("account.accountLayout.customerServiceBlurb")}
        </span>
      </div>
      <div>
        <UnderlineLink href="/customer-service">
          {t("account.accountLayout.customerServiceLink")}
        </UnderlineLink>
      </div>
    </div>
  )

  // Logged-out login/register must not use the dashboard two-column grid.
  // The empty 240px nav column is what shoved the card to the right.
  if (!customer) {
    return (
      <div className="flex-1 small:py-12" data-testid="account-page">
        <div className="content-container mx-auto flex h-full w-full max-w-5xl flex-1 flex-col">
          <div className="flex w-full justify-center py-8 small:py-12">
            {children}
          </div>
          {helpFooter}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 small:py-12" data-testid="account-page">
      <div className="content-container mx-auto flex h-full w-full max-w-5xl flex-1 flex-col">
        <div className="grid grid-cols-1 py-8 small:grid-cols-[240px_1fr] small:py-12">
          <div>
            <AccountNav customer={customer} />
          </div>
          <div className="flex-1">{children}</div>
        </div>
        {helpFooter}
      </div>
    </div>
  )
}

export default AccountLayout
