"use client"

import Link from "next/link"
import { WifiOff } from "lucide-react"
import { useTranslation } from "@/i18n-context"

export function OfflineContent() {
  const { t } = useTranslation()
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brandsoft text-primary">
        <WifiOff className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-[26px] font-extrabold">{t("offlineTitle")}</h1>
      <p className="mt-2 text-[13.5px] leading-6 text-muted">{t("offlineBody")}</p>
      <Link
        className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-[13px] font-bold text-cream"
        href="/"
      >
        {t("offlineTryAgain")}
      </Link>
    </main>
  )
}
