import { Metadata } from "next"
import { notFound } from "next/navigation"

import { BRAND_NAME } from "@lib/brand"
import { retrieveJournalStory } from "@lib/data/journal"
import { getT } from "@lib/i18n/server"
import {
  buildArticleJsonLd,
  buildBreadcrumbs,
  buildVideoObjectJsonLd,
} from "@lib/seo/json-ld"
import JsonLd from "@modules/common/components/json-ld"
import JournalDetailTemplate from "@modules/journal/templates/journal-detail"

export const dynamic = "force-dynamic"

type Props = {
  params: Promise<{ countryCode: string; handle: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { countryCode, handle } = await props.params
  const story = await retrieveJournalStory(handle)
  if (!story) {
    return {}
  }
  const path = `/${countryCode}/journal/${story.handle}`
  return {
    title: story.seo_title,
    description: story.seo_description,
    alternates: { canonical: path },
    openGraph: {
      title: story.seo_title,
      description: story.seo_description,
      url: path,
      ...(story.cover_url ? { images: [story.cover_url] } : {}),
    },
  }
}

export default async function JournalStoryPage(props: Props) {
  const { countryCode, handle } = await props.params
  const story = await retrieveJournalStory(handle)
  if (!story) {
    notFound()
  }
  const t = await getT()
  const path = `/${countryCode}/journal/${story.handle}`
  const article = buildArticleJsonLd({
    headline: story.seo_title || story.title,
    description: story.seo_description,
    image: story.cover_url,
    datePublished: story.published_at,
    dateModified: story.published_at,
    url: path,
    brand: BRAND_NAME,
  })
  const breadcrumbs = buildBreadcrumbs([
    { name: t("pages.journal.homeCrumb"), path: `/${countryCode}` },
    { name: t("pages.journal.heading"), path: `/${countryCode}/journal` },
    { name: story.title, path },
  ])

  return (
    <>
      <JsonLd data={article} />
      <JsonLd data={breadcrumbs} />
      {story.type === "video" ? (
        <JsonLd
          data={buildVideoObjectJsonLd({
            name: story.title,
            description: story.seo_description,
            thumbnailUrl: story.cover_url,
            contentUrl: story.video_url,
            embedUrl: story.embed_url,
            uploadDate: story.published_at,
          })}
        />
      ) : null}
      <JournalDetailTemplate
        story={story}
        allowEmbed={true}
        countryCode={countryCode}
      />
    </>
  )
}
