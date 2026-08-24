import { HTMLAttributes } from "react"
import { clx } from "@modules/common/components/ui"

/** Hairline divider using the brand separator token. */
export default function Divider({
  className,
  ...props
}: HTMLAttributes<HTMLHRElement>) {
  return (
    <hr
      aria-hidden="true"
      className={clx("w-full border-t border-hairline", className)}
      {...props}
    />
  )
}
