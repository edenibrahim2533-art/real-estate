"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import { Phone, Plus, Trash2, UserRound } from "lucide-react"
import { apiGet, apiSend } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Lead, LeadStage, Property, User } from "@/lib/data-store"

const STAGES: { key: LeadStage; label: string; tone: string }[] = [
  { key: "new", label: "New", tone: "bg-sky-50 text-sky-700" },
  { key: "contacted", label: "Contacted", tone: "bg-amber-50 text-amber-700" },
  { key: "qualified", label: "Qualified", tone: "bg-violet-50 text-violet-700" },
  { key: "viewing", label: "Viewing", tone: "bg-indigo-50 text-indigo-700" },
  { key: "negotiation", label: "Negotiation", tone: "bg-orange-50 text-orange-700" },
  { key: "closed_won", label: "Won", tone: "bg-emerald-50 text-emerald-700" },
  { key: "closed_lost", label: "Lost", tone: "bg-slate-100 text-slate-500" },
]

const SOURCES = ["inquiry", "website", "referral", "walk_in", "manual"]
const OPEN_STAGES: LeadStage[] = ["new", "contacted", "qualified", "viewing", "negotiation"]

const stageMeta = (stage: LeadStage) => STAGES.find((item) => item.key === stage) ?? STAGES[0]

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  source: "manual",
  stage: "new" as LeadStage,
  propertyId: "",
  valueEtb: "",
  notes: "",
}

export function LeadsPanel({
  user,
  token,
  properties,
}: {
  user: User
  token: string | null
  properties: Property[]
}) {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [stageFilter, setStageFilter] = useState<LeadStage | "all">("all")
  const [form, setForm] = useState(EMPTY_FORM)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiGet<{ leads: Lead[] }>("/api/leads", token ?? undefined)
      setLeads(data.leads)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load leads")
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    load()
  }, [load])

  const metrics = useMemo(() => {
    const open = leads.filter((lead) => OPEN_STAGES.includes(lead.stage as LeadStage))
    const pipelineValue = open.reduce((sum, lead) => sum + (lead.valueEtb ?? 0), 0)
    const won = leads.filter((lead) => lead.stage === "closed_won")
    const wonValue = won.reduce((sum, lead) => sum + (lead.valueEtb ?? 0), 0)
    const wonRate = leads.length > 0 ? Math.round((won.length / leads.length) * 100) : 0
    return { open: open.length, pipelineValue, wonValue, wonRate }
  }, [leads])

  const visible = stageFilter === "all" ? leads : leads.filter((lead) => lead.stage === stageFilter)

  const createLead = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiSend(
        "/api/leads",
        "POST",
        {
          name: form.name,
          email: form.email || undefined,
          phone: form.phone || undefined,
          source: form.source,
          stage: form.stage,
          propertyId: form.propertyId || undefined,
          valueEtb: form.valueEtb === "" ? undefined : Number(form.valueEtb),
          notes: form.notes,
        },
        token ?? undefined,
      )
      setForm(EMPTY_FORM)
      setShowForm(false)
      await load()
      toast.success("Lead added to your pipeline")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add lead")
    } finally {
      setSaving(false)
    }
  }

  const moveStage = async (lead: Lead, stage: LeadStage) => {
    setBusyId(lead.id)
    try {
      await apiSend(`/api/leads/${lead.id}`, "PATCH", { stage }, token ?? undefined)
      setLeads((prev) => prev.map((item) => (item.id === lead.id ? { ...item, stage } : item)))
      toast.success(`${lead.name} moved to ${stageMeta(stage).label}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update stage")
    } finally {
      setBusyId(null)
    }
  }

  const removeLead = async (lead: Lead) => {
    if (!window.confirm(`Remove ${lead.name} from your pipeline?`)) return
    setBusyId(lead.id)
    try {
      await apiSend(`/api/leads/${lead.id}`, "DELETE", undefined, token ?? undefined)
      setLeads((prev) => prev.filter((item) => item.id !== lead.id))
      toast.success("Lead removed")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove lead")
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-secondary">Leads pipeline</h2>
          <p className="text-xs text-muted">
            {user.role === "admin"
              ? "Every lead captured across the marketplace."
              : "Track buyers from first contact to signed deal."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
        >
          <Plus className="h-4 w-4" /> {showForm ? "Close" : "New lead"}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Open leads", value: String(metrics.open) },
          { label: "Pipeline value", value: formatPrice(metrics.pipelineValue) },
          { label: "Won value", value: formatPrice(metrics.wonValue), hint: `${metrics.wonRate}% win rate` },
        ].map((card) => (
          <div key={card.label} className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">{card.label}</p>
            <p className="mt-1 text-lg font-extrabold text-secondary">{card.value}</p>
            {card.hint && <p className="text-[11px] text-muted">{card.hint}</p>}
          </div>
        ))}
      </div>

      {showForm && (
        <form onSubmit={createLead} className="grid gap-3 rounded-3xl border border-border bg-card p-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Full name</span>
            <input
              required
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Source</span>
            <select
              value={form.source}
              onChange={(event) => setForm((prev) => ({ ...prev, source: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            >
              {SOURCES.map((source) => (
                <option key={source} value={source}>
                  {source.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Phone</span>
            <input
              value={form.phone}
              onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Listing</span>
            <select
              value={form.propertyId}
              onChange={(event) => setForm((prev) => ({ ...prev, propertyId: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            >
              <option value="">No specific listing</option>
              {properties.map((property) => (
                <option key={property.id} value={property.slug ?? property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Deal value (ETB)</span>
            <input
              type="number"
              min={0}
              value={form.valueEtb}
              onChange={(event) => setForm((prev) => ({ ...prev, valueEtb: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Notes</span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))}
              className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-primary-dark disabled:opacity-60"
            >
              {saving ? "Saving…" : "Add lead"}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setStageFilter("all")}
          className={cn(
            "rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors",
            stageFilter === "all" ? "bg-secondary text-white" : "border border-border bg-card text-slate-600 hover:border-primary",
          )}
        >
          All ({leads.length})
        </button>
        {STAGES.map((stage) => {
          const count = leads.filter((lead) => lead.stage === stage.key).length
          return (
            <button
              key={stage.key}
              type="button"
              onClick={() => setStageFilter(stage.key)}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors",
                stageFilter === stage.key ? "bg-secondary text-white" : "border border-border bg-card text-slate-600 hover:border-primary",
              )}
            >
              {stage.label} ({count})
            </button>
          )
        })}
      </div>

      {loading ? (
        <p className="text-sm text-muted">Loading leads…</p>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
          No leads in this stage yet.
        </div>
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {visible.map((lead) => {
            const meta = stageMeta(lead.stage as LeadStage)
            const busy = busyId === lead.id
            return (
              <article key={lead.id} className="rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", meta.tone)}>
                        {meta.label}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wide text-muted">{lead.source.replace("_", " ")}</span>
                    </div>
                    <h3 className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-secondary">
                      <UserRound className="h-3.5 w-3.5 text-muted" /> {lead.name}
                    </h3>
                    <p className="mt-0.5 text-[11px] text-muted">
                      {[lead.email, lead.phone].filter(Boolean).join(" · ") || "No contact details"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => removeLead(lead)}
                    aria-label={`Remove ${lead.name}`}
                    className="rounded-full border border-border p-1.5 text-muted hover:border-rose-200 hover:text-rose-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {lead.propertyTitle && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
                    <Phone className="h-3 w-3 text-muted" /> {lead.propertyTitle}
                  </p>
                )}
                {lead.valueEtb != null && (
                  <p className="mt-1 text-sm font-extrabold text-primary">{formatPrice(lead.valueEtb)}</p>
                )}
                {lead.notes && <p className="mt-2 line-clamp-2 text-xs text-slate-600">{lead.notes}</p>}

                <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                  <label className="text-[11px] font-semibold uppercase tracking-wide text-muted" htmlFor={`stage-${lead.id}`}>
                    Stage
                  </label>
                  <select
                    id={`stage-${lead.id}`}
                    value={lead.stage}
                    disabled={busy}
                    onChange={(event) => moveStage(lead, event.target.value as LeadStage)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-bold text-secondary outline-none focus:border-primary disabled:opacity-60"
                  >
                    {STAGES.map((stage) => (
                      <option key={stage.key} value={stage.key}>
                        {stage.label}
                      </option>
                    ))}
                  </select>
                  <span className="ml-auto text-[10px] text-muted">
                    Updated {new Date(lead.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
