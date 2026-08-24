import { listProducts } from "@lib/data/products"
import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import SectionHeading from "@modules/common/components/design-system/section-heading"
import InteractiveLink from "@modules/common/components/interactive-link"
import ProductPreview from "@modules/products/components/product-preview"

/** Bestsellers rail reusing the product card component (grid layout family). */
export default async function Bestsellers({
  region,
  collection,
}: {
  region: HttpTypes.StoreRegion
  collection?: HttpTypes.StoreCollection
}) {
  const {
    response: { products },
  } = await listProducts({
    regionId: region.id,
    queryParams: {
      ...(collection?.id ? { collection_id: collection.id } : {}),
      limit: 4,
      fields: "*variants.calculated_price",
    },
  }).catch(() => ({ response: { products: [] }, nextPage: null }))

  if (!products.length) {
    return null
  }

  const t = await getT()

  return (
    <section className="bg-surface">
      <Container className="py-16 small:py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              title={t("home.bestsellers.title")}
              description={t("home.bestsellers.description")}
            />
            <InteractiveLink href="/store">
              {t("home.bestsellers.viewAll")}
            </InteractiveLink>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 small:gap-x-6 lg:grid-cols-4">
            {products.map((product) => (
              <li key={product.id}>
                <ProductPreview
                  product={product}
                  region={region}
                  isFeatured
                />
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  )
}
