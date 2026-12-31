"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, LayoutDashboard, Mail, Search, UserRound } from "lucide-react"
import { useTranslation } from "@/i18n-context"

const items = [
  { href: "/", labelKey: "mobileNavHome", icon: House },
  { href: "/search", labelKey: "mobileNavSearch", icon: Search },
  { href: "/messages", labelKey: "mobileNavInbox", icon: Mail },
  { href: "/dashboard", labelKey: "mobileNavDashboard", icon: LayoutDashboard },
  { href: "/customer", labelKey: "mobileNavProfile", icon: UserRound },
]

export function MobileNavigation() {
  const pathname = usePathname()
  const { t } = useTranslation()
  const hidden =
    pathname.startsWith("/owner") ||
    pathname.startsWith("/agent") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/agency") ||
    pathname.startsWith("/mobile") ||
    pathname.startsWith("/properties")

  if (hidden) return null

  return (
    <nav
      aria-label={t("mobileNavAria")}
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden"
    >
      <div className="ee-glass mx-auto max-w-md rounded-full p-1.5">
        <ul className="grid grid-cols-5">
          {items.map(({ href, labelKey, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
            const label = t(labelKey)
            return (
              <li key={href}>
                <Link
                  aria-current={active ? "page" : undefined}
                  aria-label={label}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full px-1 text-center text-[10px] font-semibold leading-tight transition-all duration-300 ${
                    active
                      ? "ee-bg-brand text-cream shadow-pill"
                      : "text-muted hover:text-foreground"
                  }`}
                  href={href}
                >
                  <Icon aria-hidden="true" className="h-[18px] w-[18px] shrink-0" strokeWidth={active ? 2.4 : 1.9} />
                  <span className="max-w-full truncate">{label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
