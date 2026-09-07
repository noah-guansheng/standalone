import { ReactNode } from "react"
import { BRAND_NAME } from "@lib/brand"
import { getT } from "@lib/i18n/server"
import Container from "@modules/common/components/design-system/container"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProseLayoutProps = {
  title: string
  lead?: string
  updatedLabel?: string
  children: ReactNode
}

/**
 * Shared layout for static policy/about pages. Renders a page header and a
 * `.velora-prose` region; page files supply plain semantic markup (h2/h3, p,
 * ul) which the prose styles in globals.css format.
 */
export default async function ProseLayout({
  title,
  lead,
  updatedLabel,
  children,
}: ProseLayoutProps) {
  const t = await getT()

  return (
    <div className="bg-surface">
      <Container className="py-16 small:py-24">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl leading-tight font-medium tracking-tight text-ink small:text-4xl">
            {title}
          </h1>
          {lead ? (
            <p className="mt-4 text-[15px] leading-7 text-ink-soft">{lead}</p>
          ) : null}
          {updatedLabel ? (
            <p className="mt-3 text-xs leading-5 text-ink-faint">
              {updatedLabel}
            </p>
          ) : null}
        </div>
        <div className="velora-prose mt-10 max-w-2xl border-t border-hairline pt-8">
          {children}
        </div>
        <p className="mt-12 text-sm leading-6 text-ink-faint">
          {t("pages.proseLayout.questionsPrompt")}{" "}
          <LocalizedClientLink
            href="/faq"
            className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-deep"
          >
            {t("pages.proseLayout.visitFaq")}
          </LocalizedClientLink>{" "}
          {t("pages.proseLayout.orWord")}{" "}
          <LocalizedClientLink
            href="/contact"
            className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-deep"
          >
            {t("pages.proseLayout.contactSupport", { brand: BRAND_NAME })}
          </LocalizedClientLink>
        </p>
      </Container>
    </div>
  )
}
