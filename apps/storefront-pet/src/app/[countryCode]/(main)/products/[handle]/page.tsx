import { Metadata } from "next"
import { notFound } from "next/navigation"
import { listProducts } from "@lib/data/products"
import { getRegion, listRegions } from "@lib/data/regions"
import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import ProductTemplate from "@modules/products/templates"
import { productSeoMetadata } from "@lib/util/product-seo"
import { HttpTypes } from "@medusajs/types"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
  searchParams: Promise<{ v_id?: string }>
}

export const dynamic = "force-dynamic"

export async function generateStaticParams() {
  try {
    const countryCodes = await listRegions().then((regions) =>
      regions?.map((r) => r.countries?.map((c) => c.iso_2)).flat()
    )

    if (!countryCodes) {
      return []
    }

    const promises = countryCodes.map(async (country) => {
      const { response } = await listProducts({
        countryCode: country,
        queryParams: { limit: 100, fields: "handle" },
      })

      return {
        country,
        products: response.products,
      }
    })

    const countryProducts = await Promise.all(promises)

    return countryProducts
      .flatMap((countryData) =>
        countryData.products.map((product) => ({
          countryCode: countryData.country,
          handle: product.handle,
        }))
      )
      .filter((param) => param.handle)
  } catch (error) {
    console.error(
      `Failed to generate static paths for product pages: ${
        error instanceof Error ? error.message : "Unknown error"
      }.`
    )
    return []
  }
}

function getImagesForVariant(
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
) {
  if (!selectedVariantId || !product.variants) {
    return product.images
  }

  const variant = product.variants!.find((v) => v.id === selectedVariantId)
  if (!variant || !variant.images?.length) {
    return product.images
  }

  const imageIdsMap = new Map(variant.images!.map((i) => [i.id, true]))
  return product.images?.filter((i) => imageIdsMap.has(i.id)) ?? null
}

function galleryImages(
  product: HttpTypes.StoreProduct,
  selectedVariantId?: string
): HttpTypes.StoreProductImage[] {
  const selected = getImagesForVariant(product, selectedVariantId)
  if (selected?.length) {
    return selected
  }
  if (product.images?.length) {
    return product.images
  }
  if (product.thumbnail) {
    return [{ id: `${product.id}-thumb`, url: product.thumbnail, rank: 0 }]
  }
  return []
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params
  const { handle } = params
  const region = await getRegion(params.countryCode)

  if (!region) {
    notFound()
  }

  const product = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle },
  }).then(({ response }) => response.products[0])

  if (!product) {
    notFound()
  }

  const t = await getT()
  const seo = productSeoMetadata(product, {
    descriptionSuffix: t("product.metaDescriptionSuffix", {
      brand: BRAND_NAME,
    }),
  })
  const metaTitle =
    seo.title ??
    t("product.metaTitle", {
      title: product.title,
      brand: BRAND_NAME,
    })
  const metaDescription =
    seo.description ?? t("product.metaDescription", { title: product.title, brand: BRAND_NAME })
  const path = `/${params.countryCode}/products/${product.handle}`

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: {
      canonical: path,
    },
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      url: path,
      // Omit images when there is no thumbnail so the default OG image
      // route (opengraph-image.tsx) still applies instead of an empty list.
      ...(product.thumbnail ? { images: [product.thumbnail] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      // Mirror the og:image product photo; otherwise Twitter falls back to
      // the brand-level twitter-image route while og:image shows the product.
      ...(product.thumbnail ? { images: [product.thumbnail] } : {}),
    },
  }
}

export default async function ProductPage(props: Props) {
  const params = await props.params
  const region = await getRegion(params.countryCode)
  const searchParams = await props.searchParams

  const selectedVariantId = searchParams.v_id

  if (!region) {
    notFound()
  }

  const pricedProduct = await listProducts({
    countryCode: params.countryCode,
    queryParams: { handle: params.handle },
  }).then(({ response }) => response.products[0])

  if (!pricedProduct) {
    notFound()
  }

  const images = galleryImages(pricedProduct, selectedVariantId)

  return (
    <ProductTemplate
      product={pricedProduct}
      region={region}
      countryCode={params.countryCode}
      images={images}
    />
  )
}
