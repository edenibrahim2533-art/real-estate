"use client"

import { CSSProperties, ReactNode, useEffect, useRef, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Fades and lifts its children into view once they enter the viewport.
 * Content renders visible on the server, so pages stay readable without JS
 * and when the visitor prefers reduced motion.
 */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [state, setState] = useState<"idle" | "hidden" | "visible">("idle")

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    if (reduced || typeof IntersectionObserver === "undefined") {
      setState("visible")
      return
    }
    setState("hidden")
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setState("visible")
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.06 }
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      className={cn("ee-reveal", className)}
      data-ready={state === "idle" ? "false" : "true"}
      data-visible={state === "visible" ? "true" : "false"}
      ref={ref}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  )
}
