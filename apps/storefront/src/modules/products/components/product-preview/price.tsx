import { Text, clx } from "@modules/common/components/ui"
import { VariantPrice } from "types/global"

export default function PreviewPrice({
  price,
  productHandle,
}: {
  price: VariantPrice
  productHandle: string
}) {
  if (!price) {
    return null
  }

  return (
    <>
      {price.price_type === "sale" && (
        <Text
          className="line-through text-sm text-ink-faint"
          data-testid="original-price"
        >
          {price.original_price}
        </Text>
      )}
      <Text
        className={clx("text-sm text-ink-soft", {
          "text-accent": price.price_type === "sale",
        })}
        data-testid="price"
        data-product-handle={productHandle}
        data-price-amount={price.calculated_price_number}
      >
        {price.calculated_price}
      </Text>
    </>
  )
}
