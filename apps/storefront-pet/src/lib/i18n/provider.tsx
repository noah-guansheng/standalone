"use client"

import { createContext, useContext, useMemo, ReactNode } from "react"
import { Locale } from "./locales"
import {
  Messages,
  Translate,
  createTranslate,
  getMessages,
} from "./messages"

type I18nContextValue = {
  locale: Locale
  messages: Messages
  t: Translate
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale
  children: ReactNode
}) {
  const value = useMemo(() => {
    const messages = getMessages(locale)
    return { locale, messages, t: createTranslate(messages) }
  }, [locale])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

/**
 * Client-side translation accessor. Resolves the current locale from the
 * nearest <I18nProvider>. Throws if used outside the provider so missing
 * wiring surfaces immediately instead of rendering raw keys.
 */
export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error("useI18n must be used within an <I18nProvider>")
  }
  return context
}

/** Bound `t(key, values)` for client components. */
export function useT(): Translate {
  return useI18n().t
}

export function useLocale(): Locale {
  return useI18n().locale
}
