import { listJournalStories } from "@lib/data/journal"
import { getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import Reveal from "@modules/common/components/design-system/reveal"
import SectionHeading from "@modules/common/components/design-system/section-heading"
import InteractiveLink from "@modules/common/components/interactive-link"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

/** Homepage journal rail. Hidden when the channel has no published stories. */
export default async function HomeJournal() {
  const { stories } = await listJournalStories({ limit: 3 })

  if (!stories.length) {
    return null
  }

  const t = await getT()

  return (
    <section className="bg-surface">
      <Container className="py-16 small:py-24">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              title={t("home.journal.title")}
              description={t("home.journal.description")}
            />
            <InteractiveLink href="/journal">
              {t("home.journal.viewAll")}
            </InteractiveLink>
          </div>
        </Reveal>
        <ul className="mt-10 grid gap-6 small:grid-cols-3">
          {stories.map((story, index) => (
            <li key={story.id}>
              <Reveal delay={index * 0.06}>
                <LocalizedClientLink
                  href={`/journal/${story.handle}`}
                  className="group block overflow-hidden rounded-card border border-hairline bg-surface-elevated"
                  data-testid={`home-journal-${story.handle}`}
                >
                  {story.cover_url ? (
                    <div className="relative aspect-[16/10] bg-surface-subtle">
                      <Image
                        src={story.cover_url}
                        alt={story.title}
                        fill
                        className="object-cover"
                        sizes="(min-width: 640px) 33vw, 100vw"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[16/10] bg-surface-subtle" />
                  )}
                  <div className="p-5">
                    <h3 className="font-display text-xl font-medium text-ink group-hover:text-accent">
                      {story.title}
                    </h3>
                    {story.subtitle ? (
                      <p className="mt-2 text-sm leading-6 text-ink-soft">
                        {story.subtitle}
                      </p>
                    ) : null}
                  </div>
                </LocalizedClientLink>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
