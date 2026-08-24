import { getT } from "@lib/i18n/server"
import { HttpTypes } from "@medusajs/types"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import SectionHeading from "@modules/common/components/design-system/section-heading"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/** Descriptive picsum seeds per category handle; unknown handles fall back. */
const categorySeeds: Record<string, string> = {
  dogs: "rowan-category-dogs",
  "dog-food": "rowan-category-dogs",
  "dog-toys": "rowan-category-dogs",
  cats: "rowan-category-cats",
  "cat-food": "rowan-category-cats",
  "cat-care": "rowan-category-cats",
  "cat-toys": "rowan-category-cats",
  "care-pets": "rowan-category-care-pets",
  "pet-grooming": "rowan-category-care-pets",
}

const imageForCategory = (category: HttpTypes.StoreProductCategory) => {
  const seed =
    categorySeeds[(category.handle ?? "").toLowerCase()] ??
    `rowan-category-${category.handle ?? "collection"}`
  return `https://picsum.photos/seed/${seed}/800/1000`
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
