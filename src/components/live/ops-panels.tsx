"use client"

import { useState } from "react"
import { toast } from "sonner"
import {
  BarChart3,
  Building2,
  Compass,
  Download,
  Eye,
  FileText,
  LocateFixed,
  MapPin,
  Phone,
  Radio,
  Send,
  Sparkles,
  TrendingUp,
  Trophy,
  UserPlus,
} from "lucide-react"
import { Badge, Btn, PanelFrame, StateRow, StatCard, Td, Th, apiAction, dateLabel, etb, inputCls, useApi } from "./core"

/* ------------------------------ availability ------------------------------- */

interface Availability {
  availability: { status: string; areas: string[]; lat?: number | null; lng?: number | null; lastCheckInAt?: string | null; updatedAt: string }
}

interface AvailableAgent {
  userId: string
  name: string
  agency?: string | null
  phone?: string | null
  status: string
  areas: string[]
  distanceKm?: number | null
  lastCheckInAt?: string | null
}

interface Checkin {
  id: string
  lat?: number | null
  lng?: number | null
  kind: string
  note: string
  createdAt: string
}

export function AvailabilityPanel({ canEdit = true }: { canEdit?: boolean }) {
  const { data, loading, error, reload } = useApi<Availability>("/api/agents/availability")
  const { data: directory, reload: reloadDirectory } = useApi<{ agents: AvailableAgent[] }>("/api/agents/availability?available=1")
  const { data: checkins, reload: reloadCheckins } = useApi<{ checkins: Checkin[] }>(canEdit ? "/api/agents/checkins" : null)
  const [areas, setAreas] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState("")

  const current = data?.availability
  const areaList = current?.areas ?? []

  const update = async (status: string, nextAreas?: string[]) => {
    setBusy(status)
    setMessage("")
    try {
      await apiAction("/api/agents/availability", "PUT", { status, areas: nextAreas ?? areaList })
      setMessage(`Availability set to ${status}.`)
      reload()
      reloadDirectory()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to update availability")
    } finally {
      setBusy("")
    }
  }

  const checkIn = () => {
    if (!navigator.geolocation) {
      setMessage("This browser does not support GPS location.")
      return
    }
    setBusy("gps")
    setMessage("")
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          await apiAction("/api/agents/checkins", "POST", {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracyM: position.coords.accuracy,
            kind: "gps",
            note: "Field check-in",
          })
          setMessage("GPS check-in recorded.")
          reloadCheckins()
          reload()
        } catch (err) {
          setMessage(err instanceof Error ? err.message : "Check-in failed")
        } finally {
          setBusy("")
        }
      },
      () => {
        setMessage("Location permission was denied. Enable it to record a GPS check-in.")
        setBusy("")
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const agents = directory?.agents ?? []

  return (
    <div className="space-y-4">
      {canEdit && (
        <PanelFrame
          action={
            current ? (
              <Badge tone={current.status === "available" ? "green" : current.status === "busy" ? "gold" : "grey"}>{current.status}</Badge>
            ) : null
          }
          icon={<Radio className="h-4 w-4" />}
          title="My field status"
        >
          <StateRow loading={loading && !data} error={error} onRetry={reload} />
          <div className="flex flex-wrap gap-2">
            <Btn disabled={busy === "available"} onClick={() => update("available")}>
              <Radio className="h-4 w-4" /> Available
            </Btn>
            <Btn disabled={busy === "busy"} onClick={() => update("busy")} tone="outline">
              Busy
            </Btn>
            <Btn disabled={busy === "offline"} onClick={() => update("offline")} tone="outline">
              Offline
            </Btn>
            <Btn disabled={busy === "gps"} onClick={checkIn} tone="outline">
              <LocateFixed className="h-4 w-4" /> GPS check-in
            </Btn>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-2">
            <div className="min-w-[220px] flex-1">
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="availability-areas">
                Service areas (comma separated)
              </label>
              <input
                className={inputCls}
                id="availability-areas"
                onChange={(e) => setAreas(e.target.value)}
                placeholder={areaList.length ? areaList.join(", ") : "Bole, CMC, Ayat"}
                value={areas}
              />
            </div>
            <Btn
              onClick={() => {
                const next = areas
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean)
                if (next.length) void update(current?.status === "offline" || !current ? "available" : current.status, next)
              }}
              tone="outline"
            >
              Save areas
            </Btn>
          </div>
          {areaList.length > 0 && <p className="mt-2 text-[11.5px] text-muted">Current areas: {areaList.join(" · ")}</p>}
          {current?.lastCheckInAt && (
            <p className="mt-1 text-[11.5px] text-muted">
              Last check-in: {dateLabel(current.lastCheckInAt)} at {current.lat?.toFixed(4)}, {current.lng?.toFixed(4)}
            </p>
          )}
          {message && <p className="mt-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
        </PanelFrame>
      )}

      <PanelFrame icon={<UserPlus className="h-4 w-4" />} title={`Available agents (${agents.length})`}>
        <StateRow loading={!agents.length && !directory} error={error} empty={agents.length === 0} />
        {agents.length > 0 && (
          <ul className="divide-y divide-line">
            {agents.map((agent) => (
              <li className="flex flex-wrap items-center gap-3 py-2.5" key={agent.userId}>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-bold">{agent.name}</p>
                  <p className="text-[11px] text-muted">
                    {agent.agency ? `${agent.agency} · ` : ""}
                    {agent.areas.join(", ") || "No areas set"}
                    {agent.distanceKm !== null && agent.distanceKm !== undefined ? ` · ${agent.distanceKm} km` : ""}
                  </p>
                </div>
                <Badge tone="green">{agent.status}</Badge>
                {agent.phone && (
                  <a
                    aria-label={`Call ${agent.name}`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-primary"
                    href={`tel:${agent.phone}`}
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>

      {canEdit && (
        <PanelFrame icon={<LocateFixed className="h-4 w-4" />} title="Recent GPS check-ins">
          <StateRow loading={!checkins && !error} error={error} empty={(checkins?.checkins.length ?? 0) === 0} onRetry={reloadCheckins} />
          {(checkins?.checkins.length ?? 0) > 0 && (
            <ul className="divide-y divide-line">
              {checkins!.checkins.map((checkin) => (
                <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={checkin.id}>
                  <span className="text-[12.5px]">
                    <span className="font-semibold capitalize">{checkin.kind}</span> · {checkin.note || "Field check-in"}
                  </span>
                  <span className="text-[11px] text-muted">
                    {dateLabel(checkin.createdAt)} · {checkin.lat?.toFixed(4)}, {checkin.lng?.toFixed(4)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </PanelFrame>
      )}
    </div>
  )
}

/* -------------------------------- dispatch --------------------------------- */

interface DispatchPlan {
  propertyId: string
  fallbackAfterMinutes: number
  candidates: Array<{ userId: string; name: string; agency?: string | null; distanceKm: number | null; areas: string[]; performanceScore: number; rankScore: number; lastCheckInAt?: string | null }>
  fallback: { window: string; minutes: number; note: string }
}

interface DispatchTask {
  id: string
  propertyId: string
  propertyTitle: string
  candidateIds: string[]
  currentIndex: number
  currentAgentId: string | null
  fallbackMinutes: number
  status: string
  nextEscalationAt: string | null
  createdAt: string
}

const DISPATCH_STATUS_TONE: Record<string, "blue" | "green" | "red" | "grey" | "gold"> = {
  offered: "blue",
  accepted: "green",
  exhausted: "red",
  cancelled: "grey",
}

export function DispatchPanel({ canRequest = false }: { canRequest?: boolean }) {
  const { data: props } = useApi<{ properties: Array<{ id: string; title: string }> }>("/api/properties?mine=1&status=all")
  const { data: me } = useApi<{ user: { id: string } | null }>("/api/auth/me")
  const [propertyId, setPropertyId] = useState("")
  const [fallbackMinutes, setFallbackMinutes] = useState("10")
  const [busy, setBusy] = useState<string | null>(null)
  const { data, loading, error, reload } = useApi<{ plan: DispatchPlan }>(propertyId ? `/api/agents/dispatch?propertyId=${encodeURIComponent(propertyId)}` : null)
  const { data: tasksData, reload: reloadTasks } = useApi<{ tasks: DispatchTask[] }>("/api/agents/dispatch?mine=1", { refreshMs: 20000 })
  const properties = props?.properties ?? []
  const plan = data?.plan
  const tasks = tasksData?.tasks ?? []
  const meId = me?.user?.id

  const createTask = async () => {
    setBusy("create")
    try {
      await apiAction("/api/agents/dispatch", "POST", { action: "create", propertyId, fallbackMinutes: Number(fallbackMinutes) })
      toast.success("Timed dispatch started — the top-ranked agent was notified.")
      reloadTasks()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to start the dispatch.")
    } finally {
      setBusy(null)
    }
  }

  const actOnTask = async (taskId: string, action: "accept" | "decline") => {
    setBusy(`${action}-${taskId}`)
    try {
      await apiAction(`/api/agents/dispatch/${taskId}`, "POST", { action })
      toast.success(action === "accept" ? "Assignment accepted — the owner was notified." : "Declined — the next agent has been offered the property.")
      reloadTasks()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to update the offer.")
    } finally {
      setBusy(null)
    }
  }

  const cancelTask = async (taskId: string) => {
    setBusy(`cancel-${taskId}`)
    try {
      await apiAction("/api/agents/dispatch", "POST", { action: "cancel", taskId })
      toast.success("Dispatch cancelled.")
      reloadTasks()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Unable to cancel the dispatch.")
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      <PanelFrame icon={<Send className="h-4 w-4" />} title={canRequest ? "Dispatch an agent" : "Dispatch a viewing"}>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_160px]">
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Listing</span>
            <select className={inputCls} id="dispatch-property" onChange={(e) => setPropertyId(e.target.value)} value={propertyId}>
              <option value="">Choose a listing to dispatch…</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Fallback after (min)</span>
            <input
              className={inputCls}
              max={120}
              min={1}
              onChange={(event) => setFallbackMinutes(event.target.value)}
              type="number"
              value={fallbackMinutes}
            />
          </label>
        </div>
        <p className="mt-2 text-[11.5px] leading-5 text-muted">
          Candidates are ranked by service-area match, proximity, freshness of GPS check-in and track record. If the top agent
          does not respond within the window, the offer escalates to the next ranked agent automatically.
        </p>
        {canRequest && (
          <div className="mt-3">
            <Btn disabled={busy === "create" || !propertyId} onClick={() => void createTask()}>
              <Send className="h-4 w-4" /> {busy === "create" ? "Starting…" : "Start timed dispatch"}
            </Btn>
          </div>
        )}
      </PanelFrame>

      <PanelFrame
        action={
          <Btn onClick={reloadTasks} tone="outline">
            Refresh
          </Btn>
        }
        title={`Dispatch requests (${tasks.length})`}
      >
        {tasks.length === 0 ? (
          <p className="py-3 text-[12.5px] text-muted">
            {canRequest
              ? "No dispatch requests yet. Pick a listing and start a timed dispatch."
              : "No property offers right now. Offers appear here when an owner dispatches a listing you cover."}
          </p>
        ) : (
          <ul className="divide-y divide-line">
            {tasks.map((task) => {
              const offeredToMe = task.status === "offered" && task.currentAgentId === meId
              return (
                <li className="flex flex-wrap items-center gap-3 py-3" key={task.id}>
                  <div className="min-w-0 flex-1">
                    <p className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold">
                      {task.propertyTitle}
                      <Badge tone={DISPATCH_STATUS_TONE[task.status] ?? "grey"}>{task.status}</Badge>
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted">
                      Agent {Math.min(task.currentIndex + 1, task.candidateIds.length)} of {task.candidateIds.length} ·{" "}
                      {task.status === "offered" && task.nextEscalationAt
                        ? `escalates ${dateLabel(task.nextEscalationAt)}`
                        : `updated ${dateLabel(task.createdAt)}`}
                    </p>
                  </div>
                  {offeredToMe && (
                    <div className="flex gap-1.5">
                      <Btn disabled={busy === `accept-${task.id}`} onClick={() => void actOnTask(task.id, "accept")}>
                        {busy === `accept-${task.id}` ? "Accepting…" : "Accept"}
                      </Btn>
                      <Btn disabled={busy === `decline-${task.id}`} onClick={() => void actOnTask(task.id, "decline")} tone="outline">
                        Decline
                      </Btn>
                    </div>
                  )}
                  {canRequest && task.status === "offered" && (
                    <Btn disabled={busy === `cancel-${task.id}`} onClick={() => void cancelTask(task.id)} tone="outline">
                      Cancel
                    </Btn>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </PanelFrame>

      {propertyId && (
        <PanelFrame
          action={
            <Btn onClick={reload} tone="outline">
              <Compass className="h-4 w-4" /> Refresh plan
            </Btn>
          }
          title="Ranked agents"
        >
          <StateRow loading={loading && !data} error={error} empty={!loading && (plan?.candidates.length ?? 0) === 0} onRetry={reload} />
          {plan && (
            <>
              <ul className="divide-y divide-line">
                {plan.candidates.map((candidate, index) => (
                  <li className="flex flex-wrap items-center gap-3 py-2.5" key={candidate.userId}>
                    <span className="grid h-8 w-8 place-items-center rounded-full bg-brandsoft text-[12px] font-bold text-primary">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-bold">
                        {candidate.name} {candidate.agency ? <span className="font-normal text-muted">· {candidate.agency}</span> : null}
                      </p>
                      <p className="text-[11px] text-muted">
                        {candidate.areas.join(", ") || "No areas"} · score {candidate.performanceScore}
                        {candidate.distanceKm !== null ? ` · ${candidate.distanceKm} km` : ""}
                      </p>
                    </div>
                    <Badge tone="blue">rank {candidate.rankScore}</Badge>
                  </li>
                ))}
              </ul>
              <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-[12px] text-foreground/80">
                <strong>Timed fallback:</strong> {plan.fallback.note}
              </p>
            </>
          )}
        </PanelFrame>
      )}
    </div>
  )
}

/* -------------------------------- referrals -------------------------------- */

interface Referral {
  id: string
  code: string
  label: string
  clicks: number
  signups: number
  conversions: number
  createdAt: string
}

export function ReferralsPanel() {
  const { data, loading, error, reload } = useApi<{ referrals: Referral[] }>("/api/referrals")
  const [label, setLabel] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const referrals = data?.referrals ?? []

  const create = async () => {
    setBusy(true)
    setMessage("")
    try {
      await apiAction("/api/referrals", "POST", { label })
      setLabel("")
      setMessage("Referral link created.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to create referral")
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <PanelFrame icon={<UserPlus className="h-4 w-4" />} title="Create a referral link">
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="referral-label">
              Campaign label
            </label>
            <input className={inputCls} id="referral-label" onChange={(e) => setLabel(e.target.value)} placeholder="Bole open-house flyer" value={label} />
          </div>
          <Btn disabled={busy} onClick={create}>
            <UserPlus className="h-4 w-4" /> Generate link
          </Btn>
        </div>
        {message && <p className="mt-2 rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      </PanelFrame>
      <PanelFrame icon={<TrendingUp className="h-4 w-4" />} title="My referral performance">
        <StateRow loading={loading && !data} error={error} empty={!loading && referrals.length === 0} onRetry={reload} />
        {referrals.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[620px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Code</Th>
                  <Th>Label</Th>
                  <Th>Clicks</Th>
                  <Th>Signups</Th>
                  <Th>Deals</Th>
                  <Th>Link</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {referrals.map((referral) => (
                  <tr key={referral.id}>
                    <Td className="font-mono font-bold">{referral.code}</Td>
                    <Td>{referral.label || "—"}</Td>
                    <Td>{referral.clicks}</Td>
                    <Td>{referral.signups}</Td>
                    <Td>{referral.conversions}</Td>
                    <Td>
                      <span className="font-mono text-[11.5px] text-primary">/register?ref={referral.code}</span>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* ------------------------------- performance ------------------------------- */

interface Performance {
  agentUserId: string
  name?: string
  activeAssignments: number
  totalAssignments: number
  leads: number
  wonLeads: number
  pipelineValueEtb: number
  wonValueEtb: number
  checkins: number
  collaborations: number
  score: number
}

export function PerformancePanel({ all = false }: { all?: boolean }) {
  const { data, loading, error, reload } = useApi<{ performance: Performance | Performance[] }>(`/api/agents/performance${all ? "?all=1" : ""}`)
  const list: Performance[] = Array.isArray(data?.performance) ? data.performance : data?.performance ? [data.performance] : []
  const me = list[0]

  return (
    <div className="space-y-4">
      {me && (
        <div className="grid gap-3 sm:grid-cols-4">
          <StatCard label="Track-record score" value={`${me.score}/100`} />
          <StatCard label="Assignments" value={`${me.activeAssignments} active`} hint={`${me.totalAssignments} total`} />
          <StatCard label="Leads" value={me.leads} hint={`${me.wonLeads} won`} />
          <StatCard label="Pipeline" value={etb(me.pipelineValueEtb)} hint={`${etb(me.wonValueEtb)} closed`} />
        </div>
      )}
      <PanelFrame icon={<Trophy className="h-4 w-4" />} title={all ? "Agent performance league" : "My performance"}>
        <StateRow loading={loading && !data} error={error} empty={!loading && list.length === 0} onRetry={reload} />
        {list.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[600px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  {all && <Th>Agent</Th>}
                  <Th>Score</Th>
                  <Th>Assignments</Th>
                  <Th>Leads (won)</Th>
                  <Th>Pipeline</Th>
                  <Th>Check-ins</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {list.map((row) => (
                  <tr key={row.agentUserId}>
                    {all && <Td className="font-semibold">{row.name ?? row.agentUserId}</Td>}
                    <Td>
                      <Badge tone={row.score >= 60 ? "green" : row.score >= 30 ? "gold" : "grey"}>{row.score}</Badge>
                    </Td>
                    <Td>
                      {row.activeAssignments}/{row.totalAssignments}
                    </Td>
                    <Td>
                      {row.leads} ({row.wonLeads})
                    </Td>
                    <Td>{etb(row.pipelineValueEtb)}</Td>
                    <Td>{row.checkins}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* --------------------------------- market ---------------------------------- */

interface MarketSummary {
  subcity: string
  saleCount: number
  rentCount: number
  avgSalePricePerSqm: number
  avgRentEtb: number
  avgSalePriceEtb: number
  rentalYieldPct: number
}

interface Analysis {
  propertyId: string
  title: string
  pricePerSqm: number
  comparableCount: number
  medianPricePerSqm: number
  lowEstimateEtb: number
  highEstimateEtb: number
  suggestedPriceEtb: number
  pricePositionPct: number
}

export function MarketPanel() {
  const { data, loading, error, reload } = useApi<{ summary: MarketSummary[] }>("/api/valuation")
  const { data: props } = useApi<{ properties: Array<{ id: string; title: string }> }>("/api/properties?status=published")
  const [propertyId, setPropertyId] = useState("")
  const { data: analysisData, loading: analysisLoading, error: analysisError } = useApi<{ analysis: Analysis }>(
    propertyId ? `/api/valuation?propertyId=${encodeURIComponent(propertyId)}` : null,
  )
  const summary = data?.summary ?? []
  const analysis = analysisData?.analysis
  const properties = props?.properties ?? []

  return (
    <div className="space-y-4">
      <PanelFrame icon={<BarChart3 className="h-4 w-4" />} title="Price-per-m² & rental yield by sub-city">
        <StateRow loading={loading && !data} error={error} empty={!loading && summary.length === 0} onRetry={reload} />
        {summary.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[620px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Sub-city</Th>
                  <Th>For sale</Th>
                  <Th>For rent</Th>
                  <Th>Avg price/m²</Th>
                  <Th>Avg rent</Th>
                  <Th>Gross yield</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {summary.map((row) => (
                  <tr key={row.subcity}>
                    <Td className="font-semibold">{row.subcity}</Td>
                    <Td>{row.saleCount}</Td>
                    <Td>{row.rentCount}</Td>
                    <Td>{etb(row.avgSalePricePerSqm)}</Td>
                    <Td>{etb(row.avgRentEtb)}</Td>
                    <Td>
                      <Badge tone={row.rentalYieldPct >= 5 ? "green" : "grey"}>{row.rentalYieldPct}%</Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </PanelFrame>

      <PanelFrame icon={<TrendingUp className="h-4 w-4" />} title="Valuation check for a listing">
        <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="valuation-property">
          Listing
        </label>
        <select className={inputCls} id="valuation-property" onChange={(e) => setPropertyId(e.target.value)} value={propertyId}>
          <option value="">Choose a listed property…</option>
          {properties.map((property) => (
            <option key={property.id} value={property.id}>
              {property.title}
            </option>
          ))}
        </select>
        <StateRow loading={analysisLoading && propertyId !== ""} error={analysisError} onRetry={reload} />
        {analysis && (
          <div className="mt-3 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <StatCard label="Asking price per m²" value={etb(analysis.pricePerSqm)} />
              <StatCard label="Comparable median per m²" value={etb(analysis.medianPricePerSqm)} hint={`${analysis.comparableCount} comparables`} />
              <StatCard
                label="Position vs market"
                value={`${analysis.pricePositionPct > 0 ? "+" : ""}${analysis.pricePositionPct}%`}
                hint={analysis.pricePositionPct > 10 ? "Above market" : analysis.pricePositionPct < -10 ? "Below market" : "In line"}
              />
            </div>
            <p className="flex items-center gap-2 rounded-2xl border border-primary/15 bg-brandsoft/70 px-3.5 py-2.5 text-[12.5px]">
              <TrendingUp className="h-4 w-4 text-primary" /> Estimated range: {etb(analysis.lowEstimateEtb)} – {etb(analysis.highEstimateEtb)} · suggested{" "}
              <strong>{etb(analysis.suggestedPriceEtb)}</strong>
            </p>
          </div>
        )}
      </PanelFrame>
    </div>
  )
}

/* --------------------------------- reports --------------------------------- */

interface ReportData {
  generatedAt: string
  role: string
  summary: Record<string, number>
  pipelineByStage: Record<string, { count: number; valueEtb: number }>
}

export function ReportsPanel() {
  const { data, loading, error, reload } = useApi<ReportData>("/api/reports")
  const summary = data?.summary ?? {}
  const pipeline = data?.pipelineByStage ?? {}

  const exportUrl = (dataset: string) => `/api/reports?dataset=${dataset}&format=csv`

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint={`${summary.published ?? 0} published`}
          icon={<Building2 className="h-[18px] w-[18px]" />}
          label="Listings"
          value={summary.listings ?? 0}
        />
        <StatCard icon={<TrendingUp className="h-[18px] w-[18px]" />} label="Leads" tone="blue" value={summary.leads ?? 0} />
        <StatCard
          hint={`${etb(summary.monthlyRentEtb ?? 0)} monthly`}
          icon={<FileText className="h-[18px] w-[18px]" />}
          label="Active leases"
          tone="gold"
          value={summary.activeLeases ?? 0}
        />
        <StatCard icon={<Eye className="h-[18px] w-[18px]" />} label="Total views" tone="grey" value={summary.totalViews ?? 0} />
      </div>
      <PanelFrame
        icon={<Sparkles className="h-4 w-4" />}
        action={
          <span className="flex flex-wrap gap-2">
            <a className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-3.5 py-1.5 text-[12px] font-bold shadow-soft transition hover:-translate-y-px hover:border-primary/40" href={exportUrl("listings")}>
              <Download className="h-3.5 w-3.5" /> Listings CSV
            </a>
            <a className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-3.5 py-1.5 text-[12px] font-bold shadow-soft transition hover:-translate-y-px hover:border-primary/40" href={exportUrl("leads")}>
              <Download className="h-3.5 w-3.5" /> Leads CSV
            </a>
            <a className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-3.5 py-1.5 text-[12px] font-bold shadow-soft transition hover:-translate-y-px hover:border-primary/40" href={exportUrl("leases")}>
              <Download className="h-3.5 w-3.5" /> Leases CSV
            </a>
          </span>
        }
        title="Pipeline by stage"
      >
        <StateRow loading={loading && !data} error={error} empty={!loading && Object.keys(pipeline).length === 0} onRetry={reload} />
        {Object.keys(pipeline).length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[420px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Stage</Th>
                  <Th>Leads</Th>
                  <Th>Value</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {Object.entries(pipeline).map(([stage, bucket]) => (
                  <tr key={stage}>
                    <Td className="capitalize font-semibold">{stage.replace(/_/g, " ")}</Td>
                    <Td>{bucket.count}</Td>
                    <Td>{etb(bucket.valueEtb)}</Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {data && <p className="mt-2 text-[11px] text-muted">Generated {dateLabel(data.generatedAt)} for {data.role}</p>}
      </PanelFrame>
      <p className="flex items-center gap-2 text-[11.5px] text-muted">
        <MapPin className="h-3.5 w-3.5" /> Reports are scoped to your role: admins see everything, agents and owners see their own listings and leases.
      </p>
    </div>
  )
}
