import type { JournalStory } from "@lib/data/journal"
import { listProductsByIds } from "@lib/data/wishlist"
import { getT } from "@lib/i18n/server"
import {
  collectJournalGalleryImages,
  productGalleryImages,
} from "@lib/util/journal-gallery"
import {
  extractMarkdownImages,
  renderJournalMarkdown,
  stripMarkdownImages,
} from "@lib/util/journal-markdown"
import Container from "@modules/common/components/design-system/container"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import JournalGallery from "@modules/journal/components/journal-gallery"
import JournalVideo from "@modules/journal/components/journal-video"
import Image from "next/image"

async function loadLinkedProductImages(
  story: JournalStory,
  countryCode: string
) {
  const ids = story.products.map((product) => product.id).filter(Boolean)
  if (!ids.length) {
    return []
  }

  try {
    const { products } = await listProductsByIds({ ids, countryCode })
    const fromCatalog = productGalleryImages(products)
    if (fromCatalog.length) {
      return fromCatalog
    }
  } catch {
    // Catalog miss should not blank the cover / body carousel.
  }

  return story.products.flatMap((product) =>
    product.thumbnail
      ? [{ url: product.thumbnail, alt: product.title }]
      : []
  )
}

export default async function JournalDetailTemplate({
  story,
  allowEmbed,
  countryCode,
}: {
  story: JournalStory
  allowEmbed: boolean
  countryCode: string
}) {
  const t = await getT()
  const bodyImages = extractMarkdownImages(story.body)
  const productImages = await loadLinkedProductImages(story, countryCode)
  const gallery = collectJournalGalleryImages({
    coverUrl: story.cover_url,
    coverAlt: story.title,
    bodyImages,
    productImages,
  })
  const body = renderJournalMarkdown(stripMarkdownImages(story.body))
  const hasGallery = gallery.length > 0

  return (
    <div className="bg-surface" data-testid="journal-detail">
      <Container className="py-16 small:py-24">
        <p className="text-xs uppercase tracking-wide text-ink-faint">
          <LocalizedClientLink href="/journal" className="hover:text-ink">
            {t("pages.journal.heading")}
          </LocalizedClientLink>
        </p>

        <div
          className={
            hasGallery
              ? "mt-6 grid grid-cols-1 gap-8 small:mt-8 small:grid-cols-[minmax(0,56%)_minmax(0,44%)] small:gap-x-12 small:gap-y-8"
              : "mt-4 max-w-2xl"
          }
        >
          <header
            className={hasGallery ? "small:col-start-1 small:row-start-1" : undefined}
          >
            <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
              {story.title}
            </h1>
            {story.subtitle ? (
              <p className="mt-4 text-[15px] leading-7 text-ink-soft">
                {story.subtitle}
              </p>
            ) : null}
            {story.type === "video" ? (
              <div className="mt-8">
                <JournalVideo
                  title={story.title}
                  videoUrl={story.video_url}
                  embedUrl={story.embed_url}
                  posterUrl={story.cover_url}
                  allowEmbed={allowEmbed}
                />
              </div>
            ) : null}
          </header>

          {hasGallery ? (
            <aside
              className="small:col-start-2 small:row-span-2 small:row-start-1"
              data-testid="journal-gallery-column"
            >
              <div className="small:sticky small:top-28">
                <JournalGallery images={gallery} title={story.title} />
              </div>
            </aside>
          ) : null}

          <div
            className={
              hasGallery
                ? "velora-prose small:col-start-1 small:row-start-2"
                : "velora-prose mt-10"
            }
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </div>

        {story.products.length ? (
          <section className="mt-16 border-t border-hairline pt-10">
            <h2 className="font-display text-2xl font-medium text-ink">
              {t("pages.journal.shopHeading")}
            </h2>
            <ul className="mt-6 grid gap-4 small:grid-cols-2">
              {story.products.map((product) => (
                <li key={product.id}>
                  <LocalizedClientLink
                    href={`/products/${product.handle}`}
                    className="flex items-center gap-4 rounded-card border border-hairline bg-surface-elevated p-3 hover:border-accent"
                  >
                    {product.thumbnail ? (
                      <Image
                        src={product.thumbnail}
                        alt={product.title}
                        width={72}
                        height={72}
                        className="h-[72px] w-[72px] rounded-input object-cover"
                      />
                    ) : (
                      <div className="h-[72px] w-[72px] rounded-input bg-surface-subtle" />
                    )}
                    <span className="text-sm font-medium text-ink">
                      {product.title}
                    </span>
                  </LocalizedClientLink>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Container>
    </div>
  )
}
