import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import SectionHeading from "@modules/common/components/design-system/section-heading"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/** Local brand placeholders per category handle (no third-party image hosts). */
const categoryImages: Record<string, string> = {
  "personal-massagers": "/images/categories/personal-massagers.svg",
  personal: "/images/categories/personal-massagers.svg",
  dual: "/images/categories/personal-massagers.svg",
  massagers: "/images/categories/personal-massagers.svg",
  couples: "/images/categories/couples.svg",
  shared: "/images/categories/couples.svg",
  accessories: "/images/categories/accessories.svg",
  storage: "/images/categories/accessories.svg",
  care: "/images/categories/care.svg",
  lubricants: "/images/categories/care.svg",
  wellness: "/images/categories/care.svg",
}

const imageForCategory = (category: HttpTypes.StoreProductCategory) => {
  const handle = (category.handle ?? "").toLowerCase()
  return categoryImages[handle] ?? "/images/categories/default.svg"
}

/** Image-text category cards (layout family: media card grid). */
export default async function FeaturedCategories({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) {
  if (!categories.length) {
    return null
  }

  const t = await getT()

  return (
    <section className="bg-surface-elevated">
      <Container className="py-16 small:py-24">
        <Reveal>
          <SectionHeading
            title={t("home.featuredCategories.title")}
            description={t("home.featuredCategories.description")}
          />
        </Reveal>
        <ul className="mt-10 grid grid-cols-2 gap-4 small:gap-6 lg:grid-cols-4">
          {categories.map((category, index) => (
            <li key={category.id}>
              <Reveal delay={index * 0.06}>
                <LocalizedClientLink
                  href={`/categories/${category.handle}`}
                  className="group block"
                  data-testid={`category-card-${category.handle}`}
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden rounded-card bg-surface-subtle">
                    <Image
                      src={imageForCategory(category)}
                      alt={t("home.featuredCategories.imageAlt", {
                        name: category.name,
                      })}
                      fill
                      sizes="(min-width: 1024px) 25vw, 50vw"
                      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                    />
                  </div>
                  <span className="mt-3 block font-display text-base font-medium text-ink group-hover:text-accent">
                    {category.name}
                  </span>
                </LocalizedClientLink>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
