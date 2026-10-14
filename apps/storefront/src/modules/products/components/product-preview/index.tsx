import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default function ProductPreview({
  product,
  isFeatured,
  region: _region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { defaultPrice } = getProductPrice({
    product,
  })

  return (
    <LocalizedClientLink
      href={`/products/${product.handle}`}
      className="group block"
    >
      <div
        className="rounded-card bg-surface-elevated p-3 shadow-card transition-all duration-200 motion-safe:group-hover:-translate-y-0.5 group-hover:shadow-card-hover"
        data-testid="product-wrapper"
        data-product-handle={product.handle}
      >
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="full"
          isFeatured={isFeatured}
          flat
        />
        <div className="mt-4 flex flex-col gap-1 px-1 pb-1">
          <span className="text-[15px] leading-5 font-medium text-ink transition-colors group-hover:text-accent">
            {product.title}
          </span>
          <div className="flex shrink-0 items-center gap-x-2">
            {defaultPrice && (
              <PreviewPrice
                price={defaultPrice}
                productHandle={product.handle}
              />
            )}
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
