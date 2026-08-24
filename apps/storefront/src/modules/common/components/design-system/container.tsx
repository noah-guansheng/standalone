import { HTMLAttributes, forwardRef } from "react"
import { clx } from "@modules/common/components/ui"

type ContainerProps = HTMLAttributes<HTMLDivElement>

/**
 * Page-level content wrapper. Applies the site max width and horizontal
 * padding. Card-style containers for checkout/account flows live in
 * `@modules/common/components/ui` and are intentionally left untouched.
 */
const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={clx("content-container", className)} {...props} />
  )
)
Container.displayName = "Container"

export default Container
