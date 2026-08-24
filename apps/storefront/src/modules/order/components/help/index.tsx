"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useT } from "@lib/i18n/provider"
import React from "react"

const Help = () => {
  const t = useT()

  return (
    <div className="mt-6">
      <h3 className="font-display text-base font-medium text-ink">
        {t("order.help.title")}
      </h3>
      <ul className="my-2 flex flex-col gap-y-2 text-sm text-ink-soft">
        <li>
          <LocalizedClientLink
            href="/contact"
            className="transition-colors hover:text-accent"
          >
            {t("order.help.contact")}
          </LocalizedClientLink>
        </li>
        <li>
          <LocalizedClientLink
            href="/contact"
            className="transition-colors hover:text-accent"
          >
            {t("order.help.returnsAndExchanges")}
          </LocalizedClientLink>
        </li>
      </ul>
    </div>
  )
}

export default Help
