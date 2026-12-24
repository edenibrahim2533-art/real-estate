"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const tabs = [
  { id: "", label: "Overview" },
  { id: "units", label: "Units & Inventory" },
  { id: "floor-plans", label: "Floor Plans" },
  { id: "progress", label: "Construction Progress" },
  { id: "developer", label: "Developer" },
  { id: "location", label: "Location" },
]

export function ProjectTabs({ slug }: { slug: string }) {
  const pathname = usePathname()
  const base = `/projects/${slug}`

  return (
    <div className="sticky top-[68px] z-30 border-b border-line bg-white/95 backdrop-blur">
      <nav aria-label="Project sections" className="no-scrollbar mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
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
              {tab.label}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
