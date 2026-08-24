import { Metadata } from "next"

import InteractiveLink from "@modules/common/components/interactive-link"
import { getT } from "@lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT()

  return {
    title: t("common.notFound.metaTitle"),
    description: t("common.notFound.metaDescription"),
  }
}

export default async function NotFound() {
  const t = await getT()

  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">
        {t("common.notFound.heading")}
      </h1>
      <p className="text-small-regular text-ui-fg-base">
        {t("common.notFound.description")}
      </p>
      <InteractiveLink href="/">{t("common.notFound.backHome")}</InteractiveLink>
    </div>
  )
}
