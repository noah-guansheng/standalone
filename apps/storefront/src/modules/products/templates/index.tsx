import React, { Suspense } from "react"

import ImageGallery from "@modules/products/components/image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductOnboardingCta from "@modules/products/components/product-onboarding-cta"
import ProductTabs from "@modules/products/components/product-tabs"
import PrivacyHighlights from "@modules/products/components/privacy-highlights"
import RelatedJournal from "@modules/journal/templates/related-journal"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"
import { buildBreadcrumbs, buildProductJsonLd } from "@lib/seo/json-ld"
import { getProductPrice } from "@lib/util/get-product-price"
import { productOfferAvailability } from "@lib/util/product-availability"
import JsonLd from "@modules/common/components/json-ld"
import { notFound } from "next/navigation"
import { HttpTypes } from "@medusajs/types"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
  images: HttpTypes.StoreProductImage[]
}

/**
 * Brand PDP layout.
 * Mobile first: everything stacks in a single column (gallery, info, buy box,
 * specs). From the `small` breakpoint up it becomes a two-column layout with
 * the gallery on the left and the buy area on the right.
 */
const ProductTemplate: React.FC<ProductTemplateProps> = ({
  product,
  region,
  countryCode,
  images,
}) => {
  if (!product || !product.id) {
    return notFound()
  }

  const { cheapestPrice } = getProductPrice({ product })
  const availability = productOfferAvailability(product)

  const productJsonLd = buildProductJsonLd({
    product,
    countryCode,
    price: cheapestPrice
      ? {
          // Medusa calculated_amount is already in major units (10 => €10.00),
          // matching what the storefront renders via Intl.NumberFormat.
          amount: cheapestPrice.calculated_price_number,
          currencyCode: cheapestPrice.currency_code,
        }
      : null,
    availability,
  })

  const breadcrumbJsonLd = buildBreadcrumbs([
    { name: "Home", path: `/${countryCode}` },
    { name: "Store", path: `/${countryCode}/store` },
    { name: product.title ?? "", path: `/${countryCode}/products/${product.handle}` },
  ])

  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <div
        className="content-container flex flex-col py-6 small:flex-row small:items-start small:gap-x-12 small:py-10"
        data-testid="product-container"
      >
        {/* Left: gallery (full width on mobile, sticky half column on desktop) */}
        <div className="w-full small:sticky small:top-28 small:w-1/2">
          <ImageGallery
            images={images}
            productTitle={product.title ?? ""}
            productDetail={product.subtitle ?? product.material ?? ""}
          />
        </div>

        {/* Right / bottom on mobile: info, price, variants, quantity, cart */}
        <div className="mt-8 flex w-full flex-col gap-y-8 small:mt-0 small:w-1/2">
          <ProductInfo product={product} />
          <ProductActions product={product} region={region} />
          <ProductOnboardingCta />
          <PrivacyHighlights
            hideBodySafe={product.handle === "gift-sleeve"}
          />
          <ProductTabs product={product} />
        </div>
      </div>
      <Suspense fallback={null}>
        <RelatedJournal productId={product.id} />
      </Suspense>
      <div
        className="content-container my-16 small:my-24"
        data-testid="related-products-container"
      >
        <Suspense fallback={<SkeletonRelatedProducts />}>
          <RelatedProducts product={product} countryCode={countryCode} />
        </Suspense>
      </div>
    </>
  )
}

export default ProductTemplate
