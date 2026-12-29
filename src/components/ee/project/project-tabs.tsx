"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTranslation } from "@/i18n-context"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "", labelKey: "ppOverview" },
  { id: "units", labelKey: "ppUnitsInventory" },
  { id: "floor-plans", labelKey: "ppFloorPlans" },
  { id: "progress", labelKey: "ppConstructionProgress" },
  { id: "developer", labelKey: "ppDeveloper" },
  { id: "location", labelKey: "ppLocation" },
]

export function ProjectTabs({ slug }: { slug: string }) {
  const { t } = useTranslation()
  const pathname = usePathname()
  const base = `/projects/${slug}`

  return (
    <div className="sticky top-[68px] z-30 border-b border-line bg-card/95 backdrop-blur">
      <nav aria-label={t("ppProjectSections")} className="no-scrollbar mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
        {tabs.map((tab) => {
          const href = tab.id ? `${base}/${tab.id}` : base
          const active = tab.id
            ? pathname === href || pathname.startsWith(`${href}/`)
            : pathname === base
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-[13px] font-semibold",
                active ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
              )}
              href={href}
              key={tab.id || "overview"}
            >
              {t(tab.labelKey)}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
