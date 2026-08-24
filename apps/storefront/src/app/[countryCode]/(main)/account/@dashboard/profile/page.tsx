import { Metadata } from "next"

import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import ProfilePhone from "@modules/account//components/profile-phone"
import ProfileBillingAddress from "@modules/account/components/profile-billing-address"
import ProfileEmail from "@modules/account/components/profile-email"
import ProfileName from "@modules/account/components/profile-name"
import { notFound } from "next/navigation"
import { listRegions } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()

  return {
    title: t("account.profilePage.metaTitle"),
    description: t("account.profilePage.metaDescription", {
      brand: BRAND_NAME,
    }),
  }
}

export default async function Profile() {
  const t = await getT()
  const customer = await retrieveCustomer()
  const regions = await listRegions()

  if (!customer || !regions) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="profile-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-2">
        <h1 className="font-display text-2xl font-medium text-ink">
          {t("account.profilePage.heading")}
        </h1>
        <p className="text-sm text-ink-soft">
          {t("account.profilePage.description")}
        </p>
      </div>
      <div className="flex w-full flex-col gap-y-8">
        <ProfileName customer={customer} />
        <Divider />
        <ProfileEmail customer={customer} />
        <Divider />
        <ProfilePhone customer={customer} />
        <Divider />
        {/* <ProfilePassword customer={customer} />
        <Divider /> */}
        <ProfileBillingAddress customer={customer} regions={regions} />
      </div>
    </div>
  )
}

const Divider = () => {
  return <div className="h-px w-full bg-hairline" />
}
