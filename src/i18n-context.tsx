"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState, ReactNode } from "react"
import en from "./locales/en.json"
import am from "./locales/am.json"
import { LANGUAGE_COOKIE, type Language } from "@/lib/language"

export type { Language }

type Translation = typeof en

const dictionaries: Record<Language, Partial<Translation>> = { en, am }
const STORAGE_KEY = "ee-language"

interface I18nContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string, options?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key: string) => key,
})

function persistLanguage(lang: Language) {
  try {
    window.localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    // Storage can be blocked in private mode; the cookie still carries the choice.
  }
  document.cookie = `${LANGUAGE_COOKIE}=${lang}; path=/; max-age=31536000; SameSite=Lax`
}

export function I18nProvider({
  children,
  initialLanguage = "en",
}: {
  children: ReactNode
  initialLanguage?: Language
}) {
  const [language, setLanguageState] = useState<Language>(initialLanguage)

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY)
      if ((stored === "en" || stored === "am") && stored !== initialLanguage) {
        setLanguageState(stored)
      }
    } catch {
      // Ignore storage access failures; the server-provided language stays active.
    }
  }, [initialLanguage])

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang)
    persistLanguage(lang)
  }, [])

  const t = useCallback(
    (key: string, options?: Record<string, string | number>) => {
      let text =
        dictionaries[language][key as keyof Translation] || en[key as keyof Translation] || key
      if (options) {
        Object.entries(options).forEach(([name, value]) => {
          text = text.replace(`{{${name}}}`, String(value))
        })
      }
      return text
    },
    [language],
  )

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t])

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useTranslation() {
  return useContext(I18nContext)
}
