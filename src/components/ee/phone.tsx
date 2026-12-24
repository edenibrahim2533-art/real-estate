import { ReactNode } from "react"
import { ChevronLeft, Home, MessageSquare, Plus, Search, UserRound } from "lucide-react"

export function PhoneFrame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <figure className="flex w-[286px] shrink-0 flex-col items-center gap-3">
      <div className="w-[286px] overflow-hidden rounded-[2.2rem] border-[7px] border-[#0f2019] bg-cream shadow-lift">
        <div className="ee-scroll h-[578px] overflow-y-auto">{children}</div>
      </div>
      <figcaption className="text-[11.5px] font-semibold text-muted">{label}</figcaption>
    </figure>
  )
}

export function PhoneStatus({ dark = true }: { dark?: boolean }) {
  return (
    <div
      className={`flex items-center justify-between px-4 pb-1 pt-2 text-[10px] font-bold ${
        dark ? "text-cream" : "text-foreground"
      }`}
    >
      <span>9:41</span>
      <span aria-hidden="true" className="tracking-tight">
        ●●● ▮▮
      </span>
    </div>
  )
}

export function PhoneHeader({
  title,
  back = true,
  dark = true,
  right,
}: {
  title: string
  back?: boolean
  dark?: boolean
  right?: ReactNode
}) {
  return (
    <div className={dark ? "bg-deep text-cream" : "border-b border-line bg-white text-foreground"}>
      <PhoneStatus dark={dark} />
      <div className="flex items-center gap-2 px-4 pb-3">
        {back && <ChevronLeft aria-hidden="true" className="h-4 w-4" />}
        <h3 className="flex-1 truncate font-display text-[15px] font-extrabold">{title}</h3>
        {right}
      </div>
    </div>
  )
}

export function PhoneTabs({ tabs, active = 0 }: { tabs: string[]; active?: number }) {
  return (
    <div className="flex gap-1.5 px-4 pt-3">
      {tabs.map((tab, index) => (
        <span
          className={`inline-flex h-8 flex-1 items-center justify-center whitespace-nowrap rounded-lg px-2 text-[10px] font-bold ${
            index === active ? "bg-primary text-cream" : "bg-surface text-foreground/70"
          }`}
          key={tab}
        >
          {tab}
        </span>
      ))}
    </div>
  )
}

const navItems = [
  { label: "Home", icon: Home },
  { label: "Search", icon: Search },
  { label: "Post", icon: Plus },
  { label: "Messages", icon: MessageSquare },
  { label: "Account", icon: UserRound },
]

export function PhoneNav({ active = "Home" }: { active?: string }) {
  return (
    <div className="mt-3 grid grid-cols-5 border-t border-line bg-white px-2 py-2">
      {navItems.map(({ label, icon: Icon }) => (
        <span
          className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${label === active ? "text-primary" : "text-muted"}`}
          key={label}
        >
          <Icon className="h-4 w-4" />
          {label}
        </span>
      ))}
    </div>
  )
}
