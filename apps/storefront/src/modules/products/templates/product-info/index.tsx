import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductInfoProps = {
  product: HttpTypes.StoreProduct
}

const ProductInfo = ({ product }: ProductInfoProps) => {
  return (
    <div id="product-info" className="flex flex-col gap-y-3">
      {product.collection && (
        <LocalizedClientLink
          href={`/collections/${product.collection.handle}`}
          className="text-sm font-medium text-ink-faint transition-colors hover:text-accent"
        >
          {product.collection.title}
        </LocalizedClientLink>
      )}
      <h1
        className="font-display text-3xl leading-tight font-medium tracking-tight text-ink"
        data-testid="product-title"
      >
        {product.title}
      </h1>

      {product.subtitle ? (
        <p className="text-sm leading-6 text-ink-soft">{product.subtitle}</p>
      ) : null}

      {product.description ? (
        <p
          className="text-[15px] leading-7 text-ink-soft whitespace-pre-line"
          data-testid="product-description"
        >
          {product.description}
        </p>
      ) : null}
    </div>
  )
}

export default ProductInfo
