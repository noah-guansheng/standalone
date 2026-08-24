import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"

const CheckoutSummary = async ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const t = await getT()

  return (
    <div className="flex flex-col-reverse gap-y-8 py-8 small:sticky small:top-24 small:py-0">
      <div className="flex w-full flex-col rounded-card border border-hairline bg-surface-elevated p-6">
        <Divider className="my-6 small:hidden" />
        <h2 className="font-display text-xl font-medium text-ink">
          {t("checkout.summary.inYourCart")}
        </h2>
        <Divider className="my-6" />
        <ItemsPreviewTemplate cart={cart} />
        <Divider className="my-6" />
        <CartTotals totals={cart} />
        <div className="mt-6">
          <DiscountCode cart={cart} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
