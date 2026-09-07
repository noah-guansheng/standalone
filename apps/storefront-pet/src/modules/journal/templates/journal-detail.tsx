import type { JournalStory } from "@lib/data/journal"
import { getT } from "@lib/i18n/server"
import { renderJournalMarkdown } from "@lib/util/journal-markdown"
import Container from "@modules/common/components/design-system/container"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import JournalVideo from "@modules/journal/components/journal-video"
import Image from "next/image"

export default async function JournalDetailTemplate({
  story,
  allowEmbed,
}: {
  story: JournalStory
  allowEmbed: boolean
}) {
  const t = await getT()
  const body = renderJournalMarkdown(story.body)

  return (
    <div className="bg-surface">
      <Container className="py-16 small:py-24">
        <p className="text-xs uppercase tracking-wide text-ink-faint">
          <LocalizedClientLink href="/journal" className="hover:text-ink">
            {t("pages.journal.heading")}
          </LocalizedClientLink>
        </p>
        <div className="mt-4 max-w-2xl">
          <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
            {story.title}
          </h1>
          {story.subtitle ? (
            <p className="mt-4 text-[15px] leading-7 text-ink-soft">
              {story.subtitle}
            </p>
          ) : null}
        </div>
        {story.cover_url ? (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-card bg-surface-subtle">
            <Image
              src={story.cover_url}
              alt={story.title}
              fill
              className="object-cover"
              sizes="(min-width: 1024px) 960px, 100vw"
              priority
            />
          </div>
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
        <div
          className="velora-prose mt-10 max-w-2xl"
          dangerouslySetInnerHTML={{ __html: body }}
        />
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
