import { ButtonHTMLAttributes, forwardRef } from "react"
import { clx } from "@modules/common/components/ui"

type Variant = "primary" | "secondary" | "ghost"
type Size = "small" | "medium" | "large"

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant
  size?: Size
}

const variantClasses: Record<Variant, string> = {
  // Accent background with near-white text meets WCAG AA (>= 5:1).
  primary:
    "bg-accent text-accent-ink hover:bg-accent-deep motion-safe:hover:-translate-y-px",
  // Ink text on elevated surface keeps contrast well above 4.5:1.
  secondary:
    "border border-ink/20 bg-surface-elevated text-ink hover:border-ink/40 motion-safe:hover:-translate-y-px",
  ghost: "bg-transparent text-accent hover:text-accent-deep",
}

const sizeClasses: Record<Size, string> = {
  small: "h-9 px-4 text-sm",
  medium: "h-11 px-6 text-[15px]",
  large: "h-12 px-8 text-base",
}

/**
 * Brand button. Always full-pill per the shape lock (design-system-brief).
 * Checkout/account flows keep the legacy `Button` from `components/ui`.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "medium", ...props }, ref) => (
    <button
      ref={ref}
      className={clx(
        "inline-flex items-center justify-center gap-2 rounded-pill font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  )
)
Button.displayName = "Button"

export default Button
