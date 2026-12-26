"use client"

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export type PortalTheme = "light" | "dark"

export const PORTAL_THEME_STORAGE_KEY = "ee-portal-theme"

interface PortalThemeContextValue {
  theme: PortalTheme
  setTheme: (theme: PortalTheme) => void
  toggleTheme: () => void
}

const PortalThemeContext = createContext<PortalThemeContextValue | null>(null)

function readTheme(): PortalTheme {
  return document.documentElement.dataset.portalTheme === "dark" ? "dark" : "light"
}

function applyTheme(theme: PortalTheme) {
  document.documentElement.dataset.portalTheme = theme
  try {
    localStorage.setItem(PORTAL_THEME_STORAGE_KEY, theme)
  } catch {
    // storage can be unavailable (private mode); the theme still applies for this session
  }
}

export function PortalThemeProvider({ children }: { children: ReactNode }) {
  // Starts as light to match the server render, then adopts the attribute set by the layout script.
  const [theme, setThemeState] = useState<PortalTheme>("light")

  useEffect(() => {
    setThemeState(readTheme())
  }, [])

  const setTheme = useCallback((next: PortalTheme) => {
    setThemeState(next)
    applyTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next: PortalTheme = current === "dark" ? "light" : "dark"
      applyTheme(next)
      return next
    })
  }, [])

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme])

  return <PortalThemeContext.Provider value={value}>{children}</PortalThemeContext.Provider>
}

export function usePortalTheme() {
  const context = useContext(PortalThemeContext)
  return context ?? { theme: "light" as PortalTheme, setTheme: () => {}, toggleTheme: () => {} }
}

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = usePortalTheme()
  const isDark = theme === "dark"
  const label = isDark ? "Switch to light mode" : "Switch to dark mode"

  return (
    <button
      aria-label={label}
      aria-pressed={isDark}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border border-line/70 bg-card/70 text-foreground transition hover:border-primary/40 hover:text-primary",
        className
      )}
      onClick={toggleTheme}
      title={label}
      type="button"
    >
      {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
    </button>
  )
}
