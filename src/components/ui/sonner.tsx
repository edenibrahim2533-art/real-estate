"use client"

import { useEffect, useState } from "react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

type SonnerTheme = NonNullable<ToasterProps["theme"]>

// The app keeps its theme on <html data-portal-theme> (see portal-theme.tsx), so the
// toaster follows that attribute instead of next-themes so portal toggles restyle toasts live.
function readDocumentTheme(): SonnerTheme {
  return document.documentElement.dataset.portalTheme === "dark" ? "dark" : "light"
}

function useDocumentTheme() {
  const [theme, setTheme] = useState<SonnerTheme>("light")

  useEffect(() => {
    setTheme(readDocumentTheme())
    const observer = new MutationObserver(() => setTheme(readDocumentTheme()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-portal-theme"] })
    return () => observer.disconnect()
  }, [])

  return theme
}

export function Toaster(props: ToasterProps) {
  const theme = useDocumentTheme()

  return (
    <Sonner
      className="toaster group"
      theme={theme}
      toastOptions={{
        classNames: {
          toast: "group toast group-[.toaster]:border-line group-[.toaster]:bg-card group-[.toaster]:text-foreground group-[.toaster]:shadow-lift",
          title: "group-[.toast]:font-semibold group-[.toast]:text-foreground",
          description: "group-[.toast]:text-muted",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-cream",
          cancelButton: "group-[.toast]:bg-surface group-[.toast]:text-muted",
        },
      }}
      {...props}
    />
  )
}
