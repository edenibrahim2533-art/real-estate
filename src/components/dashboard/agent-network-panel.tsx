"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { Handshake, Inbox, UserCheck } from "lucide-react"
import { apiGet, apiSend } from "@/lib/api"
import { cn } from "@/lib/utils"
import type {
  AgentApplication,
  AgentAssignment,
  Collaboration,
  Property,
  User,
} from "@/lib/data-store"

interface DirectoryAgent {
  id: string
  name: string
  agency: string | null
  role: string
}

const isManager = (user: User) => user.role === "owner" || user.role === "developer" || user.role === "admin"

export function AgentNetworkPanel({
  user,
  token,
  properties,
}: {
  user: User
  token: string | null
  properties: Property[]
}) {
  const [applications, setApplications] = useState<AgentApplication[]>([])
  const [assignments, setAssignments] = useState<AgentAssignment[]>([])
  const [collaborations, setCollaborations] = useState<Collaboration[]>([])
  const [directory, setDirectory] = useState<DirectoryAgent[]>([])
  const [publicListings, setPublicListings] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const [assignForm, setAssignForm] = useState({ propertyId: "", agentUserId: "", commissionPercent: "2" })
  const [requestForm, setRequestForm] = useState({ propertyId: "", message: "" })
  const [collabForm, setCollabForm] = useState({ toAgentId: "", propertyId: "", splitPercent: "50", message: "" })

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const requests: Promise<unknown>[] = [
        apiGet<{ applications: AgentApplication[] }>("/api/agents/applications", token ?? undefined).then((data) =>
          setApplications(data.applications),
        ),
        apiGet<{ assignments: AgentAssignment[] }>("/api/agents/assignments", token ?? undefined).then((data) =>
          setAssignments(data.assignments),
        ),
        apiGet<{ agents: DirectoryAgent[] }>("/api/agents/directory", token ?? undefined).then((data) =>
          setDirectory(data.agents.filter((agent) => agent.id !== user.id)),
        ),
      ]
      if (user.role === "agent") {
        requests.push(
          apiGet<{ collaborations: Collaboration[] }>("/api/collaborations", token ?? undefined).then((data) =>
            setCollaborations(data.collaborations),
          ),
          apiGet<{ properties: Property[] }>("/api/properties?limit=60").then((data) =>
            setPublicListings(data.properties),
          ),
        )
      }
      await Promise.all(requests)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load your agent network")
    } finally {
      setLoading(false)
    }
  }, [token, user.id, user.role])

  useEffect(() => {
    load()
  }, [load])

  const decide = async (application: AgentApplication, decision: "approved" | "rejected") => {
    setBusyId(application.id)
    try {
      await apiSend(`/api/agents/applications/${application.id}`, "PATCH", { decision }, token ?? undefined)
      toast.success(decision === "approved" ? `${application.agentName} now represents this listing` : "Request declined")
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update the request")
    } finally {
      setBusyId(null)
    }
  }

  const revoke = async (assignment: AgentAssignment) => {
    if (!window.confirm(`Remove ${assignment.agentName} from ${assignment.propertyTitle}?`)) return
    setBusyId(assignment.id)
    try {
      await apiSend(`/api/agents/assignments/${assignment.id}`, "DELETE", undefined, token ?? undefined)
      toast.success("Agent removed from the listing")
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not revoke the assignment")
    } finally {
      setBusyId(null)
    }
  }

  const assignAgent = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiSend(
        "/api/agents/assignments",
        "POST",
        {
          propertyId: assignForm.propertyId,
          agentUserId: assignForm.agentUserId,
          commissionPercent: assignForm.commissionPercent === "" ? undefined : Number(assignForm.commissionPercent),
        },
        token ?? undefined,
      )
      setAssignForm({ propertyId: "", agentUserId: "", commissionPercent: "2" })
      await load()
      toast.success("Agent assigned — new leads will be routed to them")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not assign the agent")
    } finally {
      setSaving(false)
    }
  }

  const requestRepresentation = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiSend(
        "/api/agents/applications",
        "POST",
        { targetType: "property", targetId: requestForm.propertyId, message: requestForm.message },
        token ?? undefined,
      )
      setRequestForm({ propertyId: "", message: "" })
      await load()
      toast.success("Request sent to the listing owner")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the request")
    } finally {
      setSaving(false)
    }
  }

  const respondToCollaboration = async (collaboration: Collaboration, status: "accepted" | "declined") => {
    setBusyId(collaboration.id)
    try {
      await apiSend(`/api/collaborations/${collaboration.id}`, "PATCH", { status }, token ?? undefined)
      toast.success(status === "accepted" ? "Collaboration accepted" : "Collaboration declined")
      await load()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not respond")
    } finally {
      setBusyId(null)
    }
  }

  const sendCollaboration = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiSend(
        "/api/collaborations",
        "POST",
        {
          toAgentId: collabForm.toAgentId,
          propertyId: collabForm.propertyId || undefined,
          splitPercent: Number(collabForm.splitPercent),
          message: collabForm.message,
        },
        token ?? undefined,
      )
      setCollabForm({ toAgentId: "", propertyId: "", splitPercent: "50", message: "" })
      await load()
      toast.success("Collaboration proposal sent")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send the proposal")
    } finally {
      setSaving(false)
    }
  }

  const pendingIncoming = collaborations.filter(
    (item) => item.toAgentId === user.id && item.status === "pending",
  )
  const outgoing = collaborations.filter((item) => item.fromAgentId === user.id)
  const pendingApplications = applications.filter((item) => item.status === "pending")

  const listingOptions = user.role === "agent" ? publicListings : properties

  if (loading) {
    return <p className="text-sm text-muted">Loading your agent network…</p>
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-secondary">Agent network</h2>
        <p className="text-xs text-muted">
          {isManager(user) && user.role !== "agent"
            ? "Approve hybrid-agent requests, assign representation and route leads."
            : "Partner with listing owners and co-broke with other agents."}
        </p>
      </div>

      {!isManager(user) || user.role === "agent" ? (
        <section className="rounded-3xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-secondary">Request to represent a listing</h3>
          <p className="mt-1 text-xs text-muted">
            Ask a listing owner for representation. Once approved, new leads for the listing are routed to you.
          </p>
          <form onSubmit={requestRepresentation} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Listing</span>
              <select
                required
                value={requestForm.propertyId}
                onChange={(event) => setRequestForm((prev) => ({ ...prev, propertyId: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              >
                <option value="">Choose a live listing</option>
                {listingOptions.map((property) => (
                  <option key={property.id} value={property.slug ?? property.id}>
                    {property.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Why you?</span>
              <input
                value={requestForm.message}
                onChange={(event) => setRequestForm((prev) => ({ ...prev, message: event.target.value }))}
                placeholder="Buyers you are already working with"
                className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              />
            </label>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-60"
              >
                {saving ? "Sending…" : "Send request"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-3xl border border-border bg-card p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-secondary">
          <Inbox className="h-4 w-4 text-muted" />
          {user.role === "agent" ? "My representation requests" : "Incoming representation requests"}
        </h3>
        {applications.length === 0 ? (
          <p className="mt-3 text-xs text-muted">No requests yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {applications.map((application) => (
              <li key={application.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-secondary">
                    {application.agentName} → {application.targetName}
                  </p>
                  {application.message && <p className="mt-0.5 text-xs text-slate-600">{application.message}</p>}
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                    application.status === "pending"
                      ? "bg-amber-50 text-amber-700"
                      : application.status === "approved"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-500",
                  )}
                >
                  {application.status}
                </span>
                {application.status === "pending" && user.id !== application.agentUserId && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === application.id}
                      onClick={() => decide(application, "approved")}
                      className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-primary-dark disabled:opacity-60"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === application.id}
                      onClick={() => decide(application, "rejected")}
                      className="rounded-full border border-border px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:border-rose-200 disabled:opacity-60"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {pendingApplications.length > 0 && (
          <p className="mt-2 text-[11px] text-muted">{pendingApplications.length} awaiting a decision.</p>
        )}
      </section>

      {isManager(user) && user.role !== "agent" ? (
        <section className="rounded-3xl border border-border bg-card p-5">
          <h3 className="text-sm font-bold text-secondary">Assign an agent</h3>
          <form onSubmit={assignAgent} className="mt-3 grid gap-3 sm:grid-cols-4">
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Listing</span>
              <select
                required
                value={assignForm.propertyId}
                onChange={(event) => setAssignForm((prev) => ({ ...prev, propertyId: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              >
                <option value="">Choose your listing</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.slug ?? property.id}>
                    {property.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Agent</span>
              <select
                required
                value={assignForm.agentUserId}
                onChange={(event) => setAssignForm((prev) => ({ ...prev, agentUserId: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              >
                <option value="">Choose an agent</option>
                {directory.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name}
                    {agent.agency ? ` · ${agent.agency}` : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Commission %</span>
              <input
                type="number"
                min={0}
                max={20}
                step="0.5"
                value={assignForm.commissionPercent}
                onChange={(event) => setAssignForm((prev) => ({ ...prev, commissionPercent: event.target.value }))}
                className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
              />
            </label>
            <div className="sm:col-span-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" /> {saving ? "Assigning…" : "Assign agent"}
              </button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="rounded-3xl border border-border bg-card p-5">
        <h3 className="text-sm font-bold text-secondary">
          {user.role === "agent" ? "Listings I represent" : "Agents representing my listings"}
        </h3>
        {assignments.length === 0 ? (
          <p className="mt-3 text-xs text-muted">No active representations yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {assignments.map((assignment) => (
              <li key={assignment.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-secondary">{assignment.propertyTitle}</p>
                  <p className="text-xs text-slate-600">
                    {assignment.agentName}
                    {assignment.commissionPercent != null ? ` · ${assignment.commissionPercent}% commission` : ""}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                    assignment.status === "active" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {assignment.status}
                </span>
                {assignment.status === "active" && user.id === assignment.ownerId && (
                  <button
                    type="button"
                    disabled={busyId === assignment.id}
                    onClick={() => revoke(assignment)}
                    className="rounded-full border border-border px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:border-rose-200 disabled:opacity-60"
                  >
                    Revoke
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {user.role === "agent" ? (
        <>
          <section className="rounded-3xl border border-border bg-card p-5">
            <h3 className="flex items-center gap-2 text-sm font-bold text-secondary">
              <Handshake className="h-4 w-4 text-muted" /> Co-broke with another agent
            </h3>
            <form onSubmit={sendCollaboration} className="mt-3 grid gap-3 sm:grid-cols-4">
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Agent</span>
                <select
                  required
                  value={collabForm.toAgentId}
                  onChange={(event) => setCollabForm((prev) => ({ ...prev, toAgentId: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
                >
                  <option value="">Choose an agent</option>
                  {directory.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name}
                      {agent.agency ? ` · ${agent.agency}` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Listing (optional)</span>
                <select
                  value={collabForm.propertyId}
                  onChange={(event) => setCollabForm((prev) => ({ ...prev, propertyId: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
                >
                  <option value="">Open collaboration</option>
                  {publicListings.map((property) => (
                    <option key={property.id} value={property.slug ?? property.id}>
                      {property.title}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Their split %</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={collabForm.splitPercent}
                  onChange={(event) => setCollabForm((prev) => ({ ...prev, splitPercent: event.target.value }))}
                  className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
                />
              </label>
              <label className="block">
                <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Message</span>
                <input
                  value={collabForm.message}
                  onChange={(event) => setCollabForm((prev) => ({ ...prev, message: event.target.value }))}
                  placeholder="My client is looking in this area"
                  className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
                />
              </label>
              <div className="sm:col-span-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-60"
                >
                  {saving ? "Sending…" : "Send proposal"}
                </button>
              </div>
            </form>
          </section>

          <section className="rounded-3xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold text-secondary">Collaborations</h3>
            {collaborations.length === 0 ? (
              <p className="mt-3 text-xs text-muted">No collaboration proposals yet.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {collaborations.map((item) => {
                  const incoming = item.toAgentId === user.id
                  return (
                    <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-2xl bg-surface px-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-secondary">
                          {incoming ? `${item.fromAgentName} → you` : `You → ${item.toAgentName}`}
                          {item.propertyTitle ? ` · ${item.propertyTitle}` : ""}
                        </p>
                        <p className="text-xs text-slate-600">
                          Split {incoming ? `${100 - item.splitPercent}/${item.splitPercent}` : `${item.splitPercent}/${100 - item.splitPercent}`}
                          {item.message ? ` · ${item.message}` : ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                          item.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : item.status === "accepted"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-500",
                        )}
                      >
                        {item.status}
                      </span>
                      {incoming && item.status === "pending" && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => respondToCollaboration(item, "accepted")}
                            className="rounded-full bg-primary px-3 py-1.5 text-[11px] font-bold text-white hover:bg-primary-dark disabled:opacity-60"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => respondToCollaboration(item, "declined")}
                            className="rounded-full border border-border px-3 py-1.5 text-[11px] font-bold text-rose-600 hover:border-rose-200 disabled:opacity-60"
                          >
                            Decline
                          </button>
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            {pendingIncoming.length > 0 && (
              <p className="mt-2 text-[11px] text-muted">{pendingIncoming.length} proposal(s) need your answer.</p>
            )}
            {outgoing.length > 0 && pendingIncoming.length === 0 && (
              <p className="mt-2 text-[11px] text-muted">Waiting on partners to respond to your proposals.</p>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
