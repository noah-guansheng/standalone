import { HTMLAttributes } from "react"
import { clx } from "@modules/common/components/ui"

type SectionHeadingProps = HTMLAttributes<HTMLDivElement> & {
  title: string
  description?: string
  level?: "h1" | "h2" | "h3"
  align?: "left" | "center"
}

/**
 * Section heading in the display face. Kept intentionally quiet: no eyebrow
 * text by default (design-system-brief caps eyebrows site-wide).
 */
export default function SectionHeading({
  title,
  description,
  level: Level = "h2",
  align = "left",
  className,
}: SectionHeadingProps) {
  return (
    <div
      className={clx(
        "flex flex-col gap-2",
        align === "center" && "items-center text-center",
        className
      )}
    >
      <Level className="font-display text-2xl leading-tight font-medium tracking-tight text-ink small:text-3xl">
        {title}
      </Level>
      {description ? (
        <p
          className={clx(
            "max-w-xl text-[15px] leading-6 text-ink-soft",
            align === "center" && "mx-auto"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  )
}
