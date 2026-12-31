"use client"

import { useEffect, useState } from "react"

/**
 * Renders the visitor's current local year. Server render and first client
 * render both output `fallbackYear`, so hydration matches; the real year is
 * applied after mount and re-checked at local midnight, on focus and when the
 * tab becomes visible again. All listeners/timers are cleaned up on unmount.
 */
export default function CopyrightYear({
  fallbackYear,
}: {
  fallbackYear: number
}) {
  const [year, setYear] = useState(fallbackYear)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined

    const update = () => {
      setYear(new Date().getFullYear())
      if (timer !== undefined) clearTimeout(timer)
      const now = new Date()
      const nextMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1
      )
      timer = setTimeout(
        update,
        Math.min(nextMidnight.getTime() - now.getTime() + 1000, 2 ** 31 - 1)
      )
    }
    const onVisible = () => {
      if (document.visibilityState === "visible") update()
    }

    update()
    window.addEventListener("focus", update)
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      if (timer !== undefined) clearTimeout(timer)
      window.removeEventListener("focus", update)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [])

  return <>{year}</>
}
