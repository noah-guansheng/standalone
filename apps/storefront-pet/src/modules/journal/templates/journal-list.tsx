import { getT } from "@lib/i18n/server"
import type { JournalStory } from "@lib/data/journal"
import Container from "@modules/common/components/design-system/container"
import EmptyState from "@modules/common/components/empty-state"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export default async function JournalListTemplate({
  stories,
}: {
  stories: JournalStory[]
}) {
  const t = await getT()

  return (
    <div className="bg-surface">
      <Container className="py-16 small:py-24">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
            {t("pages.journal.heading")}
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-ink-soft">
            {t("pages.journal.subheading")}
          </p>
        </div>
        {stories.length ? (
          <ul className="mt-10 grid gap-8 small:grid-cols-2">
            {stories.map((story) => (
              <li key={story.id}>
                <LocalizedClientLink
                  href={`/journal/${story.handle}`}
                  className="group block overflow-hidden rounded-card border border-hairline bg-surface-elevated"
                >
                  {story.cover_url ? (
                    <div className="relative aspect-[16/10] bg-surface-subtle">
                      <Image
                        src={story.cover_url}
                        alt={story.title}
                        fill
                        className="object-cover"
                        sizes="(min-width: 640px) 50vw, 100vw"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] bg-surface-subtle" />
                  )}
                  <div className="p-5">
                    <h2 className="font-display text-xl font-medium text-ink group-hover:text-accent">
                      {story.title}
                    </h2>
                    {story.subtitle ? (
                      <p className="mt-2 text-sm leading-6 text-ink-soft">
                        {story.subtitle}
                      </p>
                    ) : null}
                  </div>
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-10">
            <EmptyState
              title={t("pages.journal.emptyTitle")}
              description={t("pages.journal.emptyDescription")}
              actionHref="/store"
              actionLabel={t("pages.journal.emptyCta")}
            />
          </div>
        )}
      </Container>
    </div>
  )
}
