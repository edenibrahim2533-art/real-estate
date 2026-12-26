"use client"

import { useCallback, useEffect, useState } from "react"
import { useTranslation } from "@/i18n-context"
import { CURRENCY_COOKIE, parseCurrency, type Currency } from "@/lib/currency"
import { cn } from "@/lib/utils"

const CURRENCY_EVENT = "ee:currency-change"

function readCurrencyCookie(): Currency {
  if (typeof document === "undefined") return "ETB"
  const match = document.cookie.split("; ").find((row) => row.startsWith(`${CURRENCY_COOKIE}=`))
  return parseCurrency(match ? decodeURIComponent(match.split("=")[1] ?? "") : undefined)
}

/** Preferred display currency (persisted in the ee_currency cookie; ETB is the default). */
export function useCurrency(): { currency: Currency; setCurrency: (next: Currency) => void } {
  const [currency, setCurrencyState] = useState<Currency>("ETB")

  useEffect(() => {
    const sync = () => setCurrencyState(readCurrencyCookie())
    sync()
    window.addEventListener(CURRENCY_EVENT, sync)
    return () => window.removeEventListener(CURRENCY_EVENT, sync)
  }, [])

  const setCurrency = useCallback((next: Currency) => {
    document.cookie = `${CURRENCY_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`
    setCurrencyState(next)
    window.dispatchEvent(new Event(CURRENCY_EVENT))
  }, [])

  return { currency, setCurrency }
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T
  options: Array<{ value: T; label: string }>
  onChange: (next: T) => void
  label: string
}) {
  return (
    <div aria-label={label} className="inline-flex rounded-lg border border-line bg-surface p-0.5" role="group">
      {options.map((option) => (
        <button
          aria-pressed={value === option.value}
          className={cn(
            "inline-flex h-7 items-center rounded-md px-2.5 text-[11.5px] font-bold transition",
            value === option.value ? "bg-primary text-cream" : "text-foreground/70 hover:bg-card",
          )}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

export function CurrencyToggle() {
  const { currency, setCurrency } = useCurrency()
  return (
    <Segmented
      label="Display currency"
      onChange={setCurrency}
      options={[
        { value: "ETB", label: "ETB" },
        { value: "USD", label: "USD" },
      ]}
      value={currency}
    />
  )
}

export function LanguageToggle() {
  const { language, setLanguage } = useTranslation()
  return (
    <Segmented
      label="Interface language"
      onChange={setLanguage}
      options={[
        { value: "en", label: "English" },
        { value: "am", label: "አማርኛ" },
      ]}
      value={language}
    />
  )
}
