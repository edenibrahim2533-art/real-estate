"use client"

import Link from "next/link"
import { useTranslation } from "@/i18n-context"
import { cn } from "@/lib/utils"

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden="true">
      <path d="M24 3.2 43.6 18.8v22.4a2.9 2.9 0 0 1-2.9 2.9H7.3a2.9 2.9 0 0 1-2.9-2.9V18.8L24 3.2Z" fill="#0a3f2d" />
      <path
        d="M24 6.4 40.9 20.1v20.6H7.1V20.1L24 6.4Z"
        fill="none"
        stroke="#c6a25f"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <g fill="#c6a25f">
        <path d="M15.8 19.4h16.4v4.4H20.2v2.9h9.6v4.2h-9.6v3h12v4.4H15.8V19.4Z" />
      </g>
      <path d="M8.6 43.4h30.8" stroke="#c6a25f" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({
  tone = "dark",
  tagline = true,
  className,
}: {
  tone?: "dark" | "light"
  tagline?: boolean
  className?: string
}) {
  const { t } = useTranslation()
  return (
    <Link aria-label={t("logoHomeAria")} className={cn("group inline-flex items-center gap-2.5", className)} href="/">
      <LogoMark className="h-9 w-9 shrink-0 transition duration-300 group-hover:-rotate-3" />
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[22px] tracking-[-0.01em]",
            tone === "light" ? "text-cream" : "text-deep"
          )}
        >
          EthioEstate
        </span>
        {tagline && (
          <span
            className={cn(
              "mt-1 block text-[8.5px] font-semibold uppercase tracking-[0.18em]",
              tone === "light" ? "text-cream/55" : "text-muted"
            )}
          >
            {t("logoTagline")}
          </span>
        )}
      </span>
    </Link>
  )
}
