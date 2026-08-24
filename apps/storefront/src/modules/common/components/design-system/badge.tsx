import { HTMLAttributes, forwardRef } from "react"
import { clx } from "@modules/common/components/ui"

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  tone?: "accent" | "neutral"
}

/** Small pill label for trust marks and product flags. */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, tone = "accent", ...props }, ref) => (
    <span
      ref={ref}
      className={clx(
        "inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-medium",
        tone === "accent" && "bg-accent-soft text-accent-deep",
        tone === "neutral" && "bg-surface-subtle text-ink-soft",
        className
      )}
      {...props}
    />
  )
)
Badge.displayName = "Badge"

export default Badge
