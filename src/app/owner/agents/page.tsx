import type { Metadata } from "next"
import { Check, ShieldCheck, UserPlus, Users } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Avatar, Field, Metric, Panel, Pill, inputClass } from "@/components/ee/ui"
import { ownerAgents } from "@/lib/owner-data"

export const metadata: Metadata = {
  title: "Agents & Permissions | EthioEstate Owner Portal",
  description: "Invite agents to list and manage your properties, and control what each agent can access.",
}

export default function OwnerAgentsPage() {
  return (
    <PortalShell portal="owner">
      <PageHeader
        description="Agents you authorize can market your listings, answer verified inquiries and schedule viewings — only within the permissions you grant."
        portal="owner"
        title="Agents & Permissions"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric icon={<Users className="h-5 w-5" />} label="Authorized agents" value={ownerAgents.length} />
        <Metric icon={<Check className="h-5 w-5" />} label="Active" tone="green" value={ownerAgents.filter((a) => a.status === "Active").length} />
        <Metric icon={<UserPlus className="h-5 w-5" />} label="Pending invitations" tone="gold" value={ownerAgents.filter((a) => a.status === "Invited").length} />
        <Metric icon={<ShieldCheck className="h-5 w-5" />} label="Listings delegated" tone="green" value={ownerAgents.reduce((total, a) => total + a.listings, 0)} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0" title={`My Agents (${ownerAgents.length})`}>
          <ul className="divide-y divide-line">
            {ownerAgents.map((agent) => (
              <li className="flex flex-wrap items-start gap-4 p-4" key={agent.name}>
                <Avatar alt={agent.name} size={48} src={agent.avatar} ring={false} />
                <div className="min-w-[200px] flex-1">
                  <p className="flex flex-wrap items-center gap-2 text-[13.5px] font-bold">
                    {agent.name}
                    <Pill tone={agent.status === "Active" ? "green" : "gold"}>{agent.status}</Pill>
                  </p>
                  <p className="text-[11.5px] text-muted">{agent.role} · {agent.activeListings} active of {agent.listings} listings</p>
                  <p className="mt-1 text-[11.5px] text-muted">{agent.lastActive}</p>
                  <ul className="mt-2 flex flex-wrap gap-1.5">
                    {agent.permissions.map((permission) => (
                      <li key={permission}>
                        <Pill tone="grey">{permission}</Pill>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex gap-2">
                  <button className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[12px] font-semibold hover:border-primary/40" type="button">
                    Edit access
                  </button>
                  {agent.status === "Active" ? (
                    <button className="inline-flex h-9 items-center rounded-lg border border-danger/30 px-3 text-[12px] font-semibold text-danger" type="button">
                      Revoke
                    </button>
                  ) : (
                    <button className="inline-flex h-9 items-center rounded-lg bg-primary px-3 text-[12px] font-bold text-cream" type="button">
                      Resend invite
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel icon={<UserPlus className="h-4 w-4 text-primary" />} title="Invite an Agent">
          <form className="space-y-3">
            <Field label="Agent email or phone" required>
              <input className={inputClass} placeholder="agent@agency.et or +251 9xx xxx xxx" type="text" />
            </Field>
            <Field label="Properties to delegate">
              <select className={inputClass} defaultValue="all">
                <option value="all">All my listings</option>
                <option value="published">Published listings only</option>
                <option value="specific">Choose specific listings…</option>
              </select>
            </Field>
            <fieldset>
              <legend className="mb-1.5 text-[12px] font-semibold">Permissions</legend>
              <ul className="space-y-2 text-[12.5px]">
                {["Manage listings", "Respond to inquiries", "Schedule viewings", "View payouts"].map((permission, index) => (
                  <li className="flex items-center gap-2" key={permission}>
                    <input defaultChecked={index < 3} id={`perm-${index}`} type="checkbox" />
                    <label htmlFor={`perm-${index}`}>{permission}</label>
                  </li>
                ))}
              </ul>
            </fieldset>
            <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream" type="button">
              <UserPlus className="h-4 w-4" /> Send invitation
            </button>
            <p className="text-[11.5px] leading-5 text-muted">
              Invitations expire after 7 days. You can change or revoke permissions at any time.
            </p>
          </form>
        </Panel>
      </div>
    </PortalShell>
  )
}
