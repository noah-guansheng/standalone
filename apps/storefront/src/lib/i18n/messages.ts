import { DEFAULT_LOCALE, Locale } from "./locales"
import enUS from "./messages/en-US"

export type Messages = typeof enUS

/**
 * Locale registry for message dictionaries. Add a market by dropping a new
 * dictionary file here (typed against the en-US shape so missing keys fail
 * the build) and registering it in locales.ts. No routing changes needed.
 */
const dictionaries: Record<Locale, Messages> = {
  "en-US": enUS,
}

export function getMessages(locale?: Locale): Messages {
  return dictionaries[locale ?? DEFAULT_LOCALE] ?? dictionaries[DEFAULT_LOCALE]
}

export type MessageValues = Record<
  string,
  string | number | boolean | null | undefined
>

/**
 * Dot-path lookup with {placeholder} interpolation.
 * Returns the key itself when a message is missing so gaps are visible in
 * dev instead of rendering blanks.
 */
export function translate(
  messages: Messages,
  key: string,
  values?: MessageValues
): string {
  const segments = key.split(".")
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let node: any = messages
  for (const segment of segments) {
    node = node?.[segment]
  }
  if (typeof node !== "string") {
    return key
  }
  if (!values) {
    return node
  }
  return node.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = values[name]
    return value === undefined || value === null ? match : String(value)
  })
}

export type Translate = (key: string, values?: MessageValues) => string

/** Bound translator for a given dictionary (used by RSC and the provider). */
export function createTranslate(messages: Messages): Translate {
  return (key, values) => translate(messages, key, values)
}
