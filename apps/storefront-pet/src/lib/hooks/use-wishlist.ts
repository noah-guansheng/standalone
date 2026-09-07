"use client"

import { useCallback, useEffect, useState } from "react"

const STORAGE_KEY = "happytail:wishlist"

type WishlistChangeDetail = { ids: string[] }

const CHANGE_EVENT = "happytail-wishlist-change"

function readStorage(): string[] {
  if (typeof window === "undefined") {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)

    if (!raw) {
      return []
    }

    const parsed = JSON.parse(raw)

    return Array.isArray(parsed)
      ? parsed.filter((id) => typeof id === "string")
      : []
  } catch {
    return []
  }
}

function writeStorage(ids: string[]) {
  if (typeof window === "undefined") {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Storage may be unavailable (private mode); the wishlist is a
    // best-effort feature, so fail silently.
  }
}

/**
 * Lightweight, browser-local wishlist. Persists product ids in localStorage
 * and keeps every mounted component in sync via a window event. No backend
 * schema is involved; a synced (account-level) version is planned separately.
 */
export function useWishlist() {
  const [ids, setIds] = useState<string[]>([])

  useEffect(() => {
    setIds(readStorage())

    const handleChange = (event: Event) => {
      const detail = (event as CustomEvent<WishlistChangeDetail>).detail
      setIds(detail?.ids ?? readStorage())
    }

    // Native storage events only fire in other tabs, so this keeps
    // additional tabs of the same browser in sync as well.
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setIds(readStorage())
      }
    }

    window.addEventListener(CHANGE_EVENT, handleChange)
    window.addEventListener("storage", handleStorage)

    return () => {
      window.removeEventListener(CHANGE_EVENT, handleChange)
      window.removeEventListener("storage", handleStorage)
    }
  }, [])

  const update = useCallback((next: string[]) => {
    const unique = Array.from(new Set(next))
    writeStorage(unique)
    setIds(unique)

    window.dispatchEvent(
      new CustomEvent<WishlistChangeDetail>(CHANGE_EVENT, { detail: { ids: unique } })
    )
  }, [])

  const toggle = useCallback(
    (productId: string) => {
      const current = readStorage()
      const next = current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]

      update(next)
    },
    [update]
  )

  const has = useCallback((productId: string) => ids.includes(productId), [ids])

  const clear = useCallback(() => update([]), [update])

  return { ids, count: ids.length, toggle, has, clear }
}
