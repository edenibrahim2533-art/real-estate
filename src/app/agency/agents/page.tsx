import type { Metadata } from "next"
import { BadgeCheck, Plus, Star, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Metric, Panel, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Agents & Brokers | EthioEstate Agency Workspace",
  description: "Manage your agency roster, roles, lead assignments and individual performance.",
}

const team = [
  { name: "Mekdes Tesfaye", role: "Senior Agent", email: "mekdes@abyssinia.et", license: "RE-AG-1182", listings: 9, deals: 14, rating: "4.9", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Bereket Tadesse", role: "Buyer Agent", email: "bereket@abyssinia.et", license: "RE-AG-1204", listings: 6, deals: 11, rating: "4.8", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Meri Solomon", role: "Rental Specialist", email: "meri@abyssinia.et", license: "RE-AG-1231", listings: 5, deals: 9, rating: "4.8", avatar: IMG.avatarAgent, status: "On leave" },
  { name: "Hanna Mengesha", role: "Junior Agent", email: "hanna@abyssinia.et", license: "RE-AG-1290", listings: 4, deals: 4, rating: "4.6", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Samuel Tadesse", role: "Commercial Broker", email: "samuel@abyssinia.et", license: "RE-AG-1157", listings: 3, deals: 8, rating: "4.7", avatar: IMG.avatarCustomer, status: "Active" },
]

export default function AgencyAgentsPage() {
  return (
    <PortalShell portal="agency">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Plus className="h-4 w-4" /> Invite agent
          </button>
        }
        description="Your roster with licence numbers, listing load and deal history. Roles decide who can publish listings, see payouts or manage the team."
        portal="agency"
        title="Agents & Brokers"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Team members" value={team.length} />
        <Metric icon={<BadgeCheck className="h-5 w-5" />} label="KYC verified" tone="green" value={team.length} />
        <Metric icon={<Star className="h-5 w-5" />} label="Avg. rating" tone="gold" value="4.8 / 5" />
        <Metric label="Deals closed (YTD)" tone="green" value="46" />
      </div>

      <Panel className="mt-5" bodyClassName="p-0" title={`Roster (${team.length})`}>
        <ul className="divide-y divide-line">
          {team.map((agent) => (
            <li className="flex flex-wrap items-center gap-4 p-4" key={agent.name}>
              <Avatar alt={agent.name} size={46} src={agent.avatar} ring={false} />
              <div className="min-w-[200px] flex-1">
                <p className="text-[13px] font-bold">{agent.name}</p>
                <p className="text-[11.5px] text-muted">{agent.role} · License {agent.license}</p>
                <p className="text-[11.5px] text-muted">{agent.email}</p>
              </div>
              <div className="text-[11.5px] text-muted">
                <p><span className="font-bold text-foreground">{agent.listings}</span> listings</p>
                <p><span className="font-bold text-foreground">{agent.deals}</span> deals closed</p>
              </div>
              <Pill tone="gold">★ {agent.rating}</Pill>
              <Pill tone={agent.status === "Active" ? "green" : "grey"}>{agent.status}</Pill>
              <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                Manage role
              </button>
            </li>
          ))}
        </ul>
      </Panel>
    </PortalShell>
  )
}
