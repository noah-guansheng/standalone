import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Button from "@modules/common/components/design-system/button"

type EmptyStateProps = {
  title: string
  description: string
  actionHref?: string
  actionLabel?: string
  "data-testid"?: string
}

/**
 * Quiet empty state used by the listing pages. Keeps the gallery-like,
 * low-density feel of the brand (design-system-brief) instead of a loud
 * illustration.
 */
export default function EmptyState({
  title,
  description,
  actionHref,
  actionLabel,
  "data-testid": dataTestid,
}: EmptyStateProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-card bg-surface-subtle px-6 py-20 text-center"
      data-testid={dataTestid}
    >
      <span className="font-display text-xl font-medium text-ink">
        {title}
      </span>
      <p className="mt-2 max-w-sm text-[15px] leading-6 text-ink-soft">
        {description}
      </p>
      {actionHref && actionLabel ? (
        <LocalizedClientLink href={actionHref} className="mt-6">
          <Button variant="secondary" size="medium">
            {actionLabel}
          </Button>
        </LocalizedClientLink>
      ) : null}
    </div>
  )
}
