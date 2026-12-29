"use client"

import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { useTranslation } from "@/i18n-context"

export function ProjectBreadcrumb({ name }: { name: string }) {
  const { t } = useTranslation()
  return (
    <nav aria-label="Breadcrumb" className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-1.5 px-4 py-3 text-[12px] text-muted sm:px-6 lg:px-8">
      <Link className="hover:text-primary" href="/">
        {t("prHome")}
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <Link className="hover:text-primary" href="/projects">
        {t("prOffPlanDev")}
      </Link>
      <ChevronRight className="h-3.5 w-3.5" />
      <span className="font-medium text-foreground">{name}</span>
    </nav>
  )
}
