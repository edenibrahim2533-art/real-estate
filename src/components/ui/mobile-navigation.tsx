"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, LayoutDashboard, Mail, Search, UserRound } from "lucide-react"

const items = [
  { href: "/", label: "Home", icon: House },
  { href: "/search", label: "Search", icon: Search },
  { href: "/messages", label: "Inbox", icon: Mail },
  { href: "/dashboard", label: "Dash", icon: LayoutDashboard },
  { href: "/customer", label: "Profile", icon: UserRound },
]

export function MobileNavigation() {
  const pathname = usePathname()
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
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-[60] px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] md:hidden"
    >
      <div className="ee-glass mx-auto max-w-md rounded-full p-1.5">
        <ul className="grid grid-cols-5">
          {items.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href)
            return (
              <li key={label}>
                <Link
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[10px] font-semibold transition-all duration-300 ${
                    active
                      ? "ee-bg-brand text-cream shadow-pill"
                      : "text-muted hover:text-foreground"
                  }`}
                  href={href}
                >
                  <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 1.9} />
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
