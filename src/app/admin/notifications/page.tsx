import type { Metadata } from "next"
import { Bell, Megaphone, Send } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Field, IconBox, Metric, Panel, Pill, inputClass } from "@/components/ee/ui"
import { notifications } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Notifications | EthioEstate Administration",
  description: "Send platform announcements and monitor notification delivery across channels.",
}

const broadcasts = [
  { title: "Reservation policy update", audience: "All users", sent: "Dec 20, 2026", delivered: "18,402", openRate: "42%" },
  { title: "Holiday viewing hours", audience: "Agents & agencies", sent: "Dec 18, 2026", delivered: "1,240", openRate: "61%" },
  { title: "New payment method: SantimPay", audience: "All users", sent: "Dec 12, 2026", delivered: "18,390", openRate: "38%" },
]

export default function AdminNotificationsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        description="Broadcast announcements to all users or a specific audience, and review the platform notification feed."
        portal="admin"
        title="Notifications"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Metric icon={<Bell className="h-5 w-5" />} label="System notifications (7 days)" value="28" />
        <Metric icon={<Megaphone className="h-5 w-5" />} label="Broadcasts sent" tone="gold" value={broadcasts.length} />
        <Metric label="Avg. open rate" tone="green" value="47%" />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" icon={<Megaphone className="h-4 w-4 text-primary" />} title="Broadcast History">
          <ul className="divide-y divide-line">
            {broadcasts.map((item) => (
              <li className="p-4 text-[12.5px]" key={item.title}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-bold">{item.title}</p>
                  <Pill className="ml-auto" tone="grey">{item.audience}</Pill>
                </div>
                <p className="mt-1 text-[11.5px] text-muted">Sent {item.sent} · Delivered {item.delivered} · Open rate {item.openRate}</p>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel icon={<Send className="h-4 w-4 text-primary" />} title="Send Announcement">
          <form className="space-y-3">
            <Field label="Audience" required>
              <select className={inputClass} defaultValue="all">
                <option value="all">All users</option>
                <option value="buyers">Buyers &amp; tenants</option>
                <option value="owners">Property owners</option>
                <option value="agents">Agents &amp; agencies</option>
                <option value="developers">Developers</option>
              </select>
            </Field>
            <Field label="Title" required>
              <input className={inputClass} placeholder="e.g. Scheduled maintenance window" type="text" />
            </Field>
            <Field label="Message" required>
              <textarea className="min-h-24 w-full rounded-lg border border-line bg-card px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10" placeholder="Write the announcement…" />
            </Field>
            <div>
              <p className="mb-1.5 text-[12px] font-semibold">Channels</p>
              <ul className="flex flex-wrap gap-3 text-[12px]">
                {["In-app", "Email", "SMS"].map((channel, index) => (
                  <li className="flex items-center gap-1.5" key={channel}>
                    <input defaultChecked={index < 2} id={`channel-${index}`} type="checkbox" />
                    <label htmlFor={`channel-${index}`}>{channel}</label>
                  </li>
                ))}
              </ul>
            </div>
            <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
              <Send className="h-4 w-4" /> Send announcement
            </button>
          </form>
        </Panel>
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title="Platform Notification Feed">
        <ul className="divide-y divide-line">
          {notifications.map((item) => (
            <li className="flex items-start gap-3 p-4" key={item.title}>
              <IconBox className="h-9 w-9" tone={item.tone}>
                <Bell className="h-4 w-4" />
              </IconBox>
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] font-bold">{item.title}</p>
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
