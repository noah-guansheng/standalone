"use client"

import * as Accordion from "@radix-ui/react-accordion"
import { Plus } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"

export type FaqItem = {
  question: string
  answer: string
}

/**
 * Accessible FAQ accordion built on the Radix primitives already used in the
 * store. Answers stay in the initial HTML (forceMount) so crawlers can read
 * them while closed items stay visually hidden.
 */
export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  return (
    <Accordion.Root type="single" collapsible className="flex flex-col gap-3">
      {items.map((item, index) => (
        <Accordion.Item
          key={item.question}
          value={`item-${index}`}
          className="overflow-hidden rounded-card border border-hairline bg-surface-elevated"
        >
          <Accordion.Header className="flex">
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left">
              <span className="font-display text-[15px] font-medium text-ink">
                {item.question}
              </span>
              <Plus
                className={clx(
                  "h-4 w-4 shrink-0 text-ink-soft transition-transform duration-200",
                  "group-radix-state-open:rotate-45"
                )}
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content
            forceMount
            className="overflow-hidden radix-state-closed:hidden data-[state=closed]:hidden"
          >
            <p className="px-5 pb-5 text-sm leading-6 text-ink-soft">
              {item.answer}
            </p>
          </Accordion.Content>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  )
}
