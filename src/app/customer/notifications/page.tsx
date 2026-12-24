import type { Metadata } from "next"
import Link from "next/link"
import { Bell, Check, Settings } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { IconBox, Metric, Panel, Pill } from "@/components/ee/ui"
import { notifications } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Notifications | EthioEstate Customer Portal",
  description: "Viewing confirmations, price changes, agent replies and saved-search updates.",
}

const extra = [
  { title: "Payment Receipt", body: "Your reservation payment of ETB 500,000 for Unit A-504 was received.", time: "Dec 18, 2026", tone: "green" as const, unread: false },
  { title: "Contract Ready", body: "Your sale agreement for Bole Skyline Residence is ready to review and e-sign.", time: "Dec 19, 2026", tone: "blue" as const, unread: false },
  { title: "Rent Reminder", body: "Your next rent payment of ETB 35,000 is due on Jan 05, 2027.", time: "Dec 22, 2026", tone: "gold" as const, unread: false },
]

export default function CustomerNotificationsPage() {
  const all = [...notifications, ...extra]

  return (
    <PortalShell portal="customer">
      <PageHeader
        actions={
          <>
            <button className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-[13px] font-semibold" type="button">
              <Check className="h-4 w-4" /> Mark all read
            </button>
            <Link className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" href="/customer/settings">
              <Settings className="h-4 w-4" /> Preferences
            </Link>
          </>
        }
        description="Everything that changed on your saved homes, inquiries, viewings and payments."
        portal="customer"
        title="Notifications"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Bell className="h-5 w-5" />} label="Unread" tone="gold" value={all.filter((item) => item.unread).length} />
        <Metric label="This week" value={all.length} />
        <Metric label="Price alerts on" tone="green" value="4" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Inbox (${all.length})`}>
        <ul className="divide-y divide-line">
          {all.map((item, index) => (
            <li className="flex gap-3 p-4" key={`${item.title}-${index}`}>
              <IconBox className="h-9 w-9" tone={item.tone}>
                <Bell className="h-4 w-4" />
              </IconBox>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold">
                  {item.title}
                  {item.unread && <Pill tone="gold">New</Pill>}
                </p>
                <p className="text-[11.5px] leading-5 text-muted">{item.body}</p>
              </div>
              <span className="whitespace-nowrap text-[10.5px] text-muted">{item.time}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
