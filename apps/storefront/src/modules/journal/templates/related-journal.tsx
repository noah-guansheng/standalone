import { listJournalStories } from "@lib/data/journal"
import { getT } from "@lib/i18n/server"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

export default async function RelatedJournal({
  productId,
}: {
  productId: string
}) {
  const t = await getT()
  const { stories } = await listJournalStories({
    product_id: productId,
    limit: 6,
  })

  if (!stories.length) {
    return null
  }

  return (
    <section className="content-container my-16 small:my-24">
      <h2 className="font-display text-2xl font-medium tracking-tight text-ink">
        {t("product.journal.title")}
      </h2>
      <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
        {t("product.journal.description")}
      </p>
      <ul className="mt-8 grid gap-6 small:grid-cols-3">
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
                    sizes="(min-width: 640px) 33vw, 100vw"
                  />
                </div>
              ) : null}
              <div className="p-4">
                <h3 className="text-[15px] font-medium text-ink group-hover:text-accent">
                  {story.title}
                </h3>
              </div>
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </section>
  )
}
