"use client"

import { RefObject, useCallback, useEffect, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"

/**
 * Fullscreen for any stage element. Uses the Fullscreen API where available and
 * falls back to a CSS overlay (iOS Safari does not fullscreen non-video elements).
 * The caller applies data-fullscreen={isFullscreen ? "true" : undefined} to the stage.
 */
export function useFullscreen(targetRef: RefObject<HTMLElement | null>) {
  const [native, setNative] = useState(false)
  const [pseudo, setPseudo] = useState(false)

  useEffect(() => {
    const update = () => {
      const element = targetRef.current
      setNative(
        Boolean(element && document.fullscreenElement && (document.fullscreenElement === element || document.fullscreenElement.contains(element)))
      )
    }
    document.addEventListener("fullscreenchange", update)
    return () => document.removeEventListener("fullscreenchange", update)
  }, [targetRef])

  const toggleFullscreen = useCallback(async () => {
    const element = targetRef.current
    if (!element) return
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {})
      return
    }
    if (typeof element.requestFullscreen === "function") {
      try {
        await element.requestFullscreen()
        return
      } catch {
        // Fall through to the CSS overlay when the browser refuses.
      }
    }
    setPseudo((value) => !value)
  }, [targetRef])

  useEffect(() => {
    if (!pseudo) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPseudo(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [pseudo])

  return { isFullscreen: native || pseudo, toggleFullscreen }
}

export function StageButton({
  label,
  pressed,
  className,
  children,
  onClick,
  disabled,
}: {
  label: string
  pressed?: boolean
  className?: string
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={pressed}
      className={cn(
        "ee-stage-btn grid h-9 w-9 place-items-center rounded-xl text-white backdrop-blur transition disabled:cursor-not-allowed disabled:opacity-40",
        className
      )}
      disabled={disabled}
      onClick={onClick}
      title={label}
      type="button"
    >
      {children}
    </button>
  )
}

export function StagePill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-xl bg-black/55 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-md",
        className
      )}
    >
      {children}
    </span>
  )
}

export function StageHint({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none inline-flex items-center gap-2 rounded-xl bg-black/55 px-3 py-1.5 text-[11.5px] font-medium text-white/90 backdrop-blur-md",
        className
      )}
    >
      {children}
    </span>
  )
}

export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00"
  const total = Math.floor(seconds)
  const minutes = Math.floor(total / 60)
  const remainder = total % 60
  return `${minutes}:${String(remainder).padStart(2, "0")}`
}
