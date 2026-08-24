import { ChevronDown } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { getT } from "@lib/i18n/server"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Overview = async ({ customer, orders }: OverviewProps) => {
  const t = await getT()

  return (
    <div data-testid="overview-page-wrapper">
      <div className="hidden small:block">
        <div className="mb-6 flex items-center justify-between">
          <span
            className="font-display text-2xl font-medium text-ink"
            data-testid="welcome-message"
            data-value={customer?.first_name}
          >
            {t("account.nav.hello", { firstName: customer?.first_name ?? "" })}
          </span>
          <span className="text-sm text-ink-soft">
            {t("account.overview.signedInAs")}{" "}
            <span
              className="font-semibold text-ink"
              data-testid="customer-email"
              data-value={customer?.email}
            >
              {customer?.email}
            </span>
          </span>
        </div>
        <div className="flex flex-col border-t border-hairline py-8">
          <div className="col-span-1 row-span-2 flex h-full flex-1 flex-col gap-y-8">
            <div className="mb-2 grid grid-cols-2 gap-6 small:grid-cols-2">
              <div className="rounded-card border border-hairline bg-surface-elevated px-6 py-5">
                <h3 className="text-sm font-medium text-ink-soft">
                  {t("account.nav.profile")}
                </h3>
                <div className="mt-2 flex items-end gap-x-2">
                  <span
                    className="font-display text-3xl font-semibold leading-none text-ink"
                    data-testid="customer-profile-completion"
                    data-value={getProfileCompletion(customer)}
                  >
                    {getProfileCompletion(customer)}%
                  </span>
                  <span className="text-xs uppercase tracking-wide text-ink-faint">
                    {t("account.overview.completed")}
                  </span>
                </div>
              </div>

              <div className="rounded-card border border-hairline bg-surface-elevated px-6 py-5">
                <h3 className="text-sm font-medium text-ink-soft">
                  {t("account.nav.addresses")}
                </h3>
                <div className="mt-2 flex items-end gap-x-2">
                  <span
                    className="font-display text-3xl font-semibold leading-none text-ink"
                    data-testid="addresses-count"
                    data-value={customer?.addresses?.length || 0}
                  >
                    {customer?.addresses?.length || 0}
                  </span>
                  <span className="text-xs uppercase tracking-wide text-ink-faint">
                    {t("account.overview.saved")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-y-4">
              <div className="flex items-center gap-x-2">
                <h3 className="font-display text-lg font-medium text-ink">
                  {t("account.overview.recentOrders")}
                </h3>
              </div>
              <ul
                className="flex flex-col gap-y-4"
                data-testid="orders-wrapper"
              >
                {orders && orders.length > 0 ? (
                  orders.slice(0, 5).map((order) => {
                    return (
                      <li
                        key={order.id}
                        data-testid="order-wrapper"
                        data-value={order.id}
                      >
                        <LocalizedClientLink
                          href={`/account/orders/details/${order.id}`}
                          className="block"
                        >
                          <div className="flex items-center justify-between rounded-card border border-hairline bg-surface-elevated p-5 transition-colors hover:border-accent/40">
                            <div className="grid flex-1 grid-cols-3 grid-rows-2 gap-x-4 text-sm text-ink-soft">
                              <span className="font-semibold text-ink">
                                {t("account.overview.datePlaced")}
                              </span>
                              <span className="font-semibold text-ink">
                                {t("account.overview.orderNumber")}
                              </span>
                              <span className="font-semibold text-ink">
                                {t("account.overview.totalAmount")}
                              </span>
                              <span data-testid="order-created-date">
                                {new Date(order.created_at).toDateString()}
                              </span>
                              <span
                                data-testid="order-id"
                                data-value={order.display_id}
                              >
                                #{order.display_id}
                              </span>
                              <span data-testid="order-amount">
                                {convertToLocale({
                                  amount: order.total,
                                  currency_code: order.currency_code,
                                })}
                              </span>
                            </div>
                            <button
                              className="flex items-center justify-between"
                              data-testid="open-order-button"
                            >
                              <span className="sr-only">
                                {t("account.overview.goToOrder", {
                                  orderId: order.display_id,
                                })}
                              </span>
                              <ChevronDown className="-rotate-90" />
                            </button>
                          </div>
                        </LocalizedClientLink>
                      </li>
                    )
                  })
                ) : (
                  <span
                    className="text-sm text-ink-soft"
                    data-testid="no-orders-message"
                  >
                    {t("account.overview.noRecentOrders")}
                  </span>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
