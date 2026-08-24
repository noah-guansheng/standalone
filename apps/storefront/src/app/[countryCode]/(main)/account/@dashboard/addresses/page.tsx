import { Metadata } from "next"
import { notFound } from "next/navigation"

import AddressBook from "@modules/account/components/address-book"

import { getRegion } from "@lib/data/regions"
import { retrieveCustomer } from "@lib/data/customer"
import { getT } from "@lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()

  return {
    title: t("account.addressesPage.metaTitle"),
    description: t("account.addressesPage.metaDescription"),
  }
}

export default async function Addresses(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params
  const { countryCode } = params
  const t = await getT()
  const customer = await retrieveCustomer()
  const region = await getRegion(countryCode)

  if (!customer || !region) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="addresses-page-wrapper">
      <div className="mb-8 flex flex-col gap-y-2">
        <h1 className="font-display text-2xl font-medium text-ink">
          {t("account.addressesPage.heading")}
        </h1>
        <p className="text-sm text-ink-soft">
          {t("account.addressesPage.description")}
        </p>
      </div>
      <AddressBook customer={customer} region={region} />
    </div>
  )
}
