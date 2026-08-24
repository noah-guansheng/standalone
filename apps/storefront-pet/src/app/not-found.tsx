import { ArrowUpRightMini } from "@medusajs/icons"
import { getDefaultT } from "@lib/i18n/server"
import { Text } from "@modules/common/components/ui"
import { Metadata } from "next"
import Link from "next/link"

const t = getDefaultT()

export const metadata: Metadata = {
  title: t("common.notFound.metaTitle"),
  description: t("common.notFound.metaDescription"),
}

export default function NotFound() {
  const t = getDefaultT()

  return (
    <div className="flex flex-col gap-4 items-center justify-center min-h-[calc(100vh-64px)]">
      <h1 className="text-2xl-semi text-ui-fg-base">
        {t("common.notFound.heading")}
      </h1>
      <p className="text-small-regular text-ui-fg-base">
        {t("common.notFound.description")}
      </p>
      <Link className="flex gap-x-1 items-center group" href="/">
        <Text className="text-ui-fg-interactive">
          {t("common.notFound.backHome")}
        </Text>
        <ArrowUpRightMini
          className="group-hover:rotate-45 ease-in-out duration-150"
          color="var(--fg-interactive)"
        />
      </Link>
    </div>
  )
}
