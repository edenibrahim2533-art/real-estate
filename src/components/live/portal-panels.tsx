"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  FileSignature,
  Handshake,
  Heart,
  MessageSquare,
  Sparkles,
  UserCheck,
  XCircle,
} from "lucide-react"
import {
  Badge,
  Btn,
  PanelFrame,
  StateRow,
  StatCard,
  Td,
  Th,
  apiAction,
  dateLabel,
  etb,
  inputCls,
  useApi,
} from "./core"
import type {
  AgentApplication,
  Appointment,
  Collaboration,
  Inquiry,
  Offer,
  Property,
  User,
} from "@/lib/data-store"
import { formatEthiopianAddress, formatEthiopianLocality } from "@/lib/ethiopian-address"

/* --------------------------------- shared --------------------------------- */

interface MeResponse {
  user: (Pick<User, "id" | "name" | "email" | "role"> & { kycStatus?: string }) | null
}

function useMe() {
  const { data } = useApi<MeResponse>("/api/auth/me")
  return data?.user ?? null
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Action failed")

type Tone = "green" | "gold" | "red" | "grey" | "blue"

function PillTabs({
  value,
  onChange,
  options,
}: {
  value: string
  onChange: (next: string) => void
  options: { key: string; label: string; count?: number }[]
}) {
  return (
    <div className="mb-3.5 inline-flex max-w-full flex-wrap gap-1 rounded-full border border-line/70 bg-surface/60 p-1">
      {options.map((option) => (
        <button
          aria-pressed={value === option.key}
          className={
            value === option.key
              ? "rounded-full ee-bg-brand px-3.5 py-1.5 text-[11.5px] font-bold text-cream shadow-pill"
              : "rounded-full px-3.5 py-1.5 text-[11.5px] font-semibold text-foreground/70 transition hover:bg-card hover:text-foreground"
          }
          key={option.key}
          onClick={() => onChange(option.key)}
          type="button"
        >
          {option.label}
          {typeof option.count === "number" ? ` (${option.count})` : ""}
        </button>
      ))}
    </div>
  )
}

function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="ee-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:rounded-2xl sm:border sm:border-line/80 sm:bg-card sm:px-0">
      <table className="w-full min-w-[640px] border-collapse">{children}</table>
    </div>
  )
}

const statusLabel = (value: string) => value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())

/* ---------------------------------- offers ---------------------------------- */

const OFFER_TONES: Record<string, Tone> = {
  submitted: "blue",
  countered: "gold",
  accepted: "green",
  declined: "red",
  withdrawn: "grey",
}

const OFFER_FINANCING: Record<string, string> = {
  cash: "Cash",
  mortgage: "Mortgage",
  installment: "Instalment plan",
}

export function OffersPanel({ mode }: { mode: "customer" | "owner" | "agent" | "admin" }) {
  const { data, loading, error, reload } = useApi<{ offers: Offer[] }>("/api/offers", { refreshMs: 30000 })
  const me = useMe()
  const [filter, setFilter] = useState<"all" | Offer["status"]>("all")
  const [busy, setBusy] = useState<string | null>(null)
  const [counterFor, setCounterFor] = useState<string | null>(null)
  const [counterAmount, setCounterAmount] = useState("")

  const all = data?.offers ?? []
  const offers = useMemo(() => all.filter((offer) => filter === "all" || offer.status === filter), [all, filter])
  const manager = mode === "owner" || mode === "agent" || mode === "admin"

  const count = (status?: Offer["status"]) => (status ? all.filter((offer) => offer.status === status).length : all.length)

  const run = async (offer: Offer, action: "accept" | "decline" | "counter" | "withdraw") => {
    const body: Record<string, unknown> = { action }
    if (action === "counter") {
      const amount = Math.round(Number(counterAmount))
      if (!Number.isFinite(amount) || amount < 10_000) {
        toast.error("Enter a counter amount of at least ETB 10,000.")
        return
      }
      body.counterAmountEtb = amount
    }
    setBusy(offer.id)
    try {
      await apiAction(`/api/offers/${offer.id}`, "PATCH", body)
      toast.success(
        action === "counter"
          ? "Counter offer sent to the buyer."
          : action === "withdraw"
            ? "Offer withdrawn."
            : `Offer ${action === "accept" ? "accepted" : "declined"}.`,
      )
      setCounterFor(null)
      setCounterAmount("")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint="Awaiting a response"
          icon={<FileSignature className="h-[18px] w-[18px]" />}
          label="Open offers"
          value={count("submitted")}
        />
        <StatCard
          hint="Waiting on the buyer"
          icon={<Clock className="h-[18px] w-[18px]" />}
          label="Countered"
          tone="gold"
          value={count("countered")}
        />
        <StatCard icon={<CheckCircle2 className="h-[18px] w-[18px]" />} label="Accepted" tone="blue" value={count("accepted")} />
        <StatCard
          icon={<XCircle className="h-[18px] w-[18px]" />}
          label="Closed"
          tone="grey"
          value={count("declined") + count("withdrawn")}
        />
      </div>

      <PanelFrame icon={<Handshake className="h-4 w-4" />} title="Offers & negotiation">
        <PillTabs
          onChange={(next) => setFilter(next as "all" | Offer["status"])}
          options={[
            { key: "all", label: "All", count: count() },
            { key: "submitted", label: "Submitted", count: count("submitted") },
            { key: "countered", label: "Countered", count: count("countered") },
            { key: "accepted", label: "Accepted", count: count("accepted") },
            { key: "declined", label: "Declined", count: count("declined") },
            { key: "withdrawn", label: "Withdrawn", count: count("withdrawn") },
          ]}
          value={filter}
        />

        <StateRow loading={loading && !data} error={error} empty={!loading && offers.length === 0} onRetry={reload} />

        {offers.length > 0 && (
          <TableWrap>
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                <Th>Property</Th>
                <Th>{manager ? "Buyer" : "Listing"}</Th>
                <Th>Offer</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => {
                const mine = me ? offer.userId === me.id : false
                const closed = offer.status === "accepted" || offer.status === "declined" || offer.status === "withdrawn"
                const showCounter = counterFor === offer.id
                return (
                  <tr className="border-b border-line/70 last:border-0" key={offer.id}>
                    <Td>
                      <Link className="font-semibold text-foreground hover:text-primary" href={`/properties/${offer.propertyId}`}>
                        {offer.propertyTitle}
                      </Link>
                      <span className="block text-[11px] text-muted">{dateLabel(offer.createdAt)}</span>
                    </Td>
                    <Td>
                      {manager && !mine ? (
                        <>
                          <span className="block font-semibold">{offer.userName}</span>
                          <span className="block text-[11px] text-muted">{offer.userEmail}</span>
                        </>
                      ) : (
                        <span className="text-[12px] text-muted">Your offer</span>
                      )}
                    </Td>
                    <Td>
                      <span className="block font-bold">{etb(offer.amountEtb)}</span>
                      {offer.counterAmountEtb ? (
                        <span className="block text-[11px] font-semibold text-golddeep">Countered at {etb(offer.counterAmountEtb)}</span>
                      ) : null}
                      <span className="block text-[11px] text-muted">{OFFER_FINANCING[offer.financing] ?? offer.financing}</span>
                    </Td>
                    <Td>
                      <Badge tone={OFFER_TONES[offer.status] ?? "grey"}>{offer.status}</Badge>
                    </Td>
                    <Td>
                      {closed ? (
                        <span className="text-[11.5px] text-muted">—</span>
                      ) : mine ? (
                        <div className="flex flex-wrap gap-1.5">
                          {offer.status === "countered" && (
                            <>
                              <Btn disabled={busy === offer.id} onClick={() => run(offer, "accept")}>
                                Accept counter
                              </Btn>
                              <Btn disabled={busy === offer.id} onClick={() => run(offer, "decline")} tone="outline">
                                Decline
                              </Btn>
                            </>
                          )}
                          <Btn disabled={busy === offer.id} onClick={() => run(offer, "withdraw")} tone="outline">
                            Withdraw
                          </Btn>
                        </div>
                      ) : offer.status === "submitted" ? (
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            <Btn disabled={busy === offer.id} onClick={() => run(offer, "accept")}>
                              Accept
                            </Btn>
                            <Btn disabled={busy === offer.id} onClick={() => run(offer, "decline")} tone="outline">
                              Decline
                            </Btn>
                            <Btn
                              disabled={busy === offer.id}
                              onClick={() => {
                                setCounterFor(showCounter ? null : offer.id)
                                setCounterAmount(offer.amountEtb ? String(offer.amountEtb) : "")
                              }}
                              tone="outline"
                            >
                              Counter
                            </Btn>
                          </div>
                          {showCounter && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <label className="sr-only" htmlFor={`counter-${offer.id}`}>
                                Counter amount in ETB
                              </label>
                              <input
                                className={`${inputCls} h-9 w-40`}
                                id={`counter-${offer.id}`}
                                inputMode="numeric"
                                onChange={(event) => setCounterAmount(event.target.value)}
                                placeholder="Counter ETB"
                                value={counterAmount}
                              />
                              <Btn disabled={busy === offer.id} onClick={() => run(offer, "counter")}>
                                Send counter
                              </Btn>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11.5px] text-muted">Awaiting buyer response</span>
                      )}
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </PanelFrame>
    </div>
  )
}

/* -------------------------------- listings --------------------------------- */

const PROPERTY_TONES: Record<string, Tone> = {
  published: "green",
  pending_review: "gold",
  rejected: "red",
  archived: "grey",
  sold: "blue",
  rented: "blue",
}

function freshness(p: Property) {
  if (p.status !== "published") return { label: "Not live", tone: "grey" as Tone }
  if (!p.proofOfLifeDueAt) return { label: "Awaiting first check", tone: "grey" as Tone }
  const due = new Date(p.proofOfLifeDueAt).getTime()
  if (Number.isNaN(due)) return { label: "—", tone: "grey" as Tone }
  const days = Math.ceil((due - Date.now()) / 86_400_000)
  if (days < 0) return { label: `Overdue ${Math.abs(days)}d`, tone: "red" as Tone }
  if (days <= 3) return { label: `Due in ${days}d`, tone: "gold" as Tone }
  return { label: `Fresh · due in ${days}d`, tone: "green" as Tone }
}

export function MyListingsPanel({
  mode,
  initialStatus = "all",
}: {
  mode: "owner" | "agent" | "admin"
  initialStatus?: string
}) {
  const endpoint = mode === "admin" ? "/api/properties?status=all" : "/api/properties?mine=1"
  const { data, loading, error, reload } = useApi<{ properties: Property[] }>(endpoint)
  const [status, setStatus] = useState(initialStatus)
  const [query, setQuery] = useState("")
  const [busy, setBusy] = useState<string | null>(null)

  const all = data?.properties ?? []
  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return all.filter((property) => {
      if (status !== "all" && property.status !== status) return false
      if (!term) return true
      const haystack = `${property.title} ${property.id} ${formatEthiopianAddress(property.location ?? {})} ${property.location?.woreda ?? ""} ${property.location?.kebele ?? ""} ${property.location?.houseNumber ?? ""}`
      return haystack.toLowerCase().includes(term)
    })
  }, [all, status, query])

  const count = (key: string) => all.filter((property) => property.status === key).length

  const act = async (property: Property, patch: Record<string, unknown>, success: string) => {
    setBusy(property.id)
    try {
      await apiAction(`/api/properties/${property.id}`, "PATCH", patch)
      toast.success(success)
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  const confirmAvailable = async (property: Property) => {
    setBusy(property.id)
    try {
      await apiAction(`/api/properties/${property.id}/proof-of-life`, "POST")
      toast.success("Availability confirmed — the listing stays live for another 14 days.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Building2 className="h-[18px] w-[18px]" />} label="Listings" value={all.length} />
        <StatCard icon={<Eye className="h-[18px] w-[18px]" />} label="Published" tone="blue" value={count("published")} />
        <StatCard
          icon={<Clock className="h-[18px] w-[18px]" />}
          label={mode === "admin" ? "Awaiting review" : "Pending review"}
          tone="gold"
          value={count("pending_review")}
        />
        <StatCard
          hint="Overdue availability check"
          icon={<Sparkles className="h-[18px] w-[18px]" />}
          label="Needs attention"
          tone="red"
          value={all.filter((p) => freshness(p).tone === "red").length}
        />
      </div>

      <PanelFrame icon={<Building2 className="h-4 w-4" />} title={`Listings (${rows.length})`}>
        <div className="mb-3 flex flex-wrap items-end gap-2">
          <div className="min-w-[200px] flex-1">
            <label className="mb-1.5 block text-[11.5px] font-semibold text-muted" htmlFor="listing-search">
              Search listings
            </label>
            <input
              className={inputCls}
              id="listing-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Title, area or reference"
              type="search"
              value={query}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[11.5px] font-semibold text-muted" htmlFor="listing-status">
              Status
            </label>
            <select
              className={`${inputCls} w-48`}
              id="listing-status"
              onChange={(event) => setStatus(event.target.value)}
              value={status}
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="pending_review">Pending review</option>
              <option value="rejected">Rejected</option>
              <option value="archived">Archived</option>
              <option value="sold">Sold</option>
              <option value="rented">Rented</option>
            </select>
          </div>
        </div>

        <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />

        {rows.length > 0 && (
          <TableWrap>
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                <Th>Listing</Th>
                <Th>Price</Th>
                <Th>Status</Th>
                <Th>Freshness</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((property) => {
                const fresh = freshness(property)
                const publicHref = `/properties/${property.slug ?? property.id}`
                return (
                  <tr className="border-b border-line/70 last:border-0" key={property.id}>
                    <Td>
                      <span className="block font-semibold">{property.title}</span>
                      <span className="block text-[11px] text-muted">
                        {formatEthiopianLocality(property.location ?? {})}
                      </span>
                    </Td>
                    <Td>
                      <span className="font-bold">{etb(property.priceEtb)}</span>
                      <span className="block text-[11px] text-muted">
                        {property.purpose === "rent" ? "For rent" : "For sale"} · {property.viewsCount} views
                      </span>
                    </Td>
                    <Td>
                      <Badge tone={PROPERTY_TONES[property.status] ?? "grey"}>{statusLabel(property.status)}</Badge>
                    </Td>
                    <Td>
                      <Badge tone={fresh.tone}>{fresh.label}</Badge>
                      {property.lastVerifiedAt ? (
                        <span className="mt-1 block text-[11px] text-muted">Confirmed {dateLabel(property.lastVerifiedAt)}</span>
                      ) : null}
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1.5">
                        {property.status === "published" && (
                          <Btn disabled={busy === property.id} onClick={() => confirmAvailable(property)} tone="outline">
                            Confirm available
                          </Btn>
                        )}
                        {mode === "admin" ? (
                          <>
                            {property.status !== "published" && (
                              <Btn
                                disabled={busy === property.id}
                                onClick={() => act(property, { status: "published" }, "Listing approved and published.")}
                              >
                                Approve
                              </Btn>
                            )}
                            {property.status === "pending_review" && (
                              <Btn
                                disabled={busy === property.id}
                                onClick={() => act(property, { status: "rejected" }, "Listing rejected.")}
                                tone="outline"
                              >
                                Reject
                              </Btn>
                            )}
                            <Btn
                              disabled={busy === property.id}
                              onClick={() =>
                                act(property, { featured: !property.featured }, property.featured ? "Removed from featured." : "Marked as featured.")
                              }
                              tone="outline"
                            >
                              {property.featured ? "Unfeature" : "Feature"}
                            </Btn>
                            <Btn
                              disabled={busy === property.id}
                              onClick={() =>
                                act(
                                  property,
                                  { cartaVerified: !property.cartaVerified },
                                  property.cartaVerified ? "Carta verification removed." : "Carta verification approved.",
                                )
                              }
                              tone="outline"
                            >
                              {property.cartaVerified ? "Unverify Carta" : "Verify Carta"}
                            </Btn>
                          </>
                        ) : (
                          <>
                            <Link
                              className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-4 py-2 text-[12px] font-bold text-foreground shadow-soft transition hover:-translate-y-px hover:border-primary/40 hover:text-primary"
                              href={`${mode === "owner" ? "/owner" : "/agent"}/properties/${property.id}/edit`}
                            >
                              Edit
                            </Link>
                            <Link
                              className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-4 py-2 text-[12px] font-bold text-foreground shadow-soft transition hover:-translate-y-px hover:border-primary/40 hover:text-primary"
                              href={`${mode === "owner" ? "/owner" : "/agent"}/properties/${property.id}`}
                            >
                              Details
                            </Link>
                          </>
                        )}
                        {property.status === "published" && (
                          <Link
                            className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-4 py-2 text-[12px] font-bold text-primary shadow-soft transition hover:-translate-y-px hover:border-primary/40"
                            href={publicHref}
                          >
                            View live
                          </Link>
                        )}
                      </div>
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </PanelFrame>
    </div>
  )
}

export function PropertyDetailPanel({ id }: { id: string }) {
  const { data, loading, error, reload } = useApi<{ property: Property }>(`/api/properties/${encodeURIComponent(id)}`)
  const [busy, setBusy] = useState(false)
  const property = data?.property

  const confirmAvailable = async () => {
    if (!property) return
    setBusy(true)
    try {
      await apiAction(`/api/properties/${property.id}/proof-of-life`, "POST")
      toast.success("Availability confirmed.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading && !data) {
    return (
      <PanelFrame title="Listing">
        <StateRow loading />
      </PanelFrame>
    )
  }
  if (error || !property) {
    return (
      <PanelFrame title="Listing">
        <StateRow error={error || "Listing not found"} onRetry={reload} />
      </PanelFrame>
    )
  }

  const fresh = freshness(property)
  const location = formatEthiopianAddress(property.location ?? {})

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint={property.purpose === "rent" ? "For rent" : "For sale"}
          icon={<FileSignature className="h-[18px] w-[18px]" />}
          label="Price"
          tone="gold"
          value={etb(property.priceEtb)}
        />
        <StatCard icon={<Eye className="h-[18px] w-[18px]" />} label="Views" tone="blue" value={property.viewsCount} />
        <StatCard
          icon={<Heart className="h-[18px] w-[18px]" />}
          label="Bedrooms / Baths"
          value={`${property.bedrooms} / ${property.bathrooms}`}
        />
        <StatCard icon={<Building2 className="h-[18px] w-[18px]" />} label="Area" tone="grey" value={`${property.areaSqm} m²`} />
      </div>

      <PanelFrame
        icon={<Building2 className="h-4 w-4" />}
        action={
          <div className="flex flex-wrap gap-1.5">
            <Link
              className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-4 py-2 text-[12px] font-bold text-foreground shadow-soft transition hover:-translate-y-px hover:border-primary/40 hover:text-primary"
              href={`/owner/properties/${property.id}/edit`}
            >
              Edit listing
            </Link>
            {property.status === "published" && (
              <Link
                className="inline-flex items-center gap-1.5 rounded-full border border-line/80 bg-card px-4 py-2 text-[12px] font-bold text-primary shadow-soft transition hover:-translate-y-px hover:border-primary/40"
                href={`/properties/${property.slug ?? property.id}`}
              >
                View live
              </Link>
            )}
          </div>
        }
        title={property.title}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={PROPERTY_TONES[property.status] ?? "grey"}>{statusLabel(property.status)}</Badge>
          <Badge tone={fresh.tone}>{fresh.label}</Badge>
          {property.featured && <Badge tone="gold">Featured</Badge>}
          {property.cartaVerified && <Badge tone="green">Carta verified</Badge>}
          <span className="text-[11.5px] text-muted">Ref {property.id}</span>
        </div>
        <p className="mt-2 text-[12.5px] text-muted">{location || "Location not set"}</p>
        <p className="mt-3 whitespace-pre-line text-[13px] leading-6 text-foreground/85">{property.description}</p>
        {property.images?.length ? (
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {property.images.slice(0, 4).map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={`${property.title} photo`} className="h-24 w-full rounded-xl object-cover" key={src} src={src} />
            ))}
          </div>
        ) : null}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {property.status === "published" && (
            <Btn disabled={busy} onClick={confirmAvailable}>
              Confirm still available
            </Btn>
          )}
          <span className="text-[11.5px] text-muted">
            {property.lastVerifiedAt ? `Last confirmed ${dateLabel(property.lastVerifiedAt)}` : "Not yet confirmed available"}
            {property.proofOfLifeDueAt ? ` · next check ${dateLabel(property.proofOfLifeDueAt)}` : ""}
          </span>
        </div>
      </PanelFrame>
    </div>
  )
}

/* ------------------------------- applications ------------------------------ */

const APPLICATION_TONES: Record<string, Tone> = {
  pending: "gold",
  approved: "green",
  rejected: "red",
  withdrawn: "grey",
}

export function ApplicationsPanel({ mode }: { mode: "agent" | "owner" | "admin" }) {
  const { data, loading, error, reload } = useApi<{ applications: AgentApplication[] }>("/api/agents/applications")
  const listings = useApi<{ properties: Property[] }>(mode === "agent" ? "/api/properties?limit=60" : null)
  const projects = useApi<{ projects: Array<{ id: string; name: string }> }>(mode === "agent" ? "/api/projects" : null)
  const [filter, setFilter] = useState<"all" | AgentApplication["status"]>("all")
  const [target, setTarget] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const all = data?.applications ?? []
  const rows = all.filter((application) => filter === "all" || application.status === filter)
  const count = (status?: AgentApplication["status"]) => (status ? all.filter((item) => item.status === status).length : all.length)

  const options = useMemo(() => {
    const propertyOptions = (listings.data?.properties ?? []).map((property) => ({
      value: `property:${property.id}`,
      label: `Property · ${property.title}`,
    }))
    const projectOptions = (projects.data?.projects ?? []).map((project) => ({
      value: `project:${project.id}`,
      label: `Project · ${project.name}`,
    }))
    return [...propertyOptions, ...projectOptions]
  }, [listings.data, projects.data])

  const apply = async () => {
    if (!target) {
      toast.error("Choose a listing or project to represent.")
      return
    }
    const [targetType, ...rest] = target.split(":")
    setSaving(true)
    try {
      await apiAction("/api/agents/applications", "POST", { targetType, targetId: rest.join(":"), message })
      toast.success("Request sent — the owner will be notified.")
      setTarget("")
      setMessage("")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  const decide = async (application: AgentApplication, decision: "approved" | "rejected") => {
    setBusy(application.id)
    try {
      await apiAction(`/api/agents/applications/${application.id}`, "PATCH", { decision })
      toast.success(decision === "approved" ? "Agent approved and assigned to the listing." : "Application declined.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard icon={<Clock className="h-[18px] w-[18px]" />} label="Pending" tone="gold" value={count("pending")} />
        <StatCard icon={<CheckCircle2 className="h-[18px] w-[18px]" />} label="Approved" value={count("approved")} />
        <StatCard icon={<XCircle className="h-[18px] w-[18px]" />} label="Declined" tone="red" value={count("rejected")} />
      </div>

      {mode === "agent" && (
        <PanelFrame icon={<UserCheck className="h-4 w-4" />} title="Request to represent a listing">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="application-target">
                Listing or project
              </label>
              <select className={inputCls} id="application-target" onChange={(event) => setTarget(event.target.value)} value={target}>
                <option value="">Select a listing or project…</option>
                {options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="application-message">
                Message to the owner
              </label>
              <input
                className={inputCls}
                id="application-message"
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Your experience with similar listings"
                value={message}
              />
            </div>
          </div>
          <div className="mt-3">
            <Btn disabled={saving} onClick={apply}>
              {saving ? "Sending…" : "Send request"}
            </Btn>
          </div>
        </PanelFrame>
      )}

      <PanelFrame icon={<UserCheck className="h-4 w-4" />} title={`Applications (${rows.length})`}>
        <PillTabs
          onChange={(next) => setFilter(next as "all" | AgentApplication["status"])}
          options={[
            { key: "all", label: "All", count: count() },
            { key: "pending", label: "Pending", count: count("pending") },
            { key: "approved", label: "Approved", count: count("approved") },
            { key: "rejected", label: "Declined", count: count("rejected") },
          ]}
          value={filter}
        />
        <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
        {rows.length > 0 && (
          <TableWrap>
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                {mode !== "agent" && <Th>Agent</Th>}
                <Th>Target</Th>
                <Th>Message</Th>
                <Th>Status</Th>
                {mode !== "agent" && <Th>Actions</Th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((application) => (
                <tr className="border-b border-line/70 last:border-0" key={application.id}>
                  {mode !== "agent" && (
                    <Td>
                      <span className="font-semibold">{application.agentName}</span>
                    </Td>
                  )}
                  <Td>
                    <span className="block font-semibold">{application.targetName}</span>
                    <span className="block text-[11px] text-muted">
                      {statusLabel(application.targetType)} · {dateLabel(application.createdAt)}
                    </span>
                  </Td>
                  <Td>
                    <span className="text-[12px] text-muted">{application.message || "—"}</span>
                  </Td>
                  <Td>
                    <Badge tone={APPLICATION_TONES[application.status] ?? "grey"}>{application.status}</Badge>
                  </Td>
                  {mode !== "agent" && (
                    <Td>
                      {application.status === "pending" ? (
                        <div className="flex flex-wrap gap-1.5">
                          <Btn disabled={busy === application.id} onClick={() => decide(application, "approved")}>
                            Approve
                          </Btn>
                          <Btn disabled={busy === application.id} onClick={() => decide(application, "rejected")} tone="outline">
                            Decline
                          </Btn>
                        </div>
                      ) : (
                        <span className="text-[11.5px] text-muted">
                          {application.decidedAt ? `Decided ${dateLabel(application.decidedAt)}` : "—"}
                        </span>
                      )}
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </TableWrap>
        )}
      </PanelFrame>
    </div>
  )
}

/* ------------------------------ collaborations ----------------------------- */

const COLLAB_TONES: Record<string, Tone> = { pending: "gold", accepted: "green", declined: "red" }

export function CollaborationsPanel() {
  const { data, loading, error, reload } = useApi<{ collaborations: Collaboration[] }>("/api/collaborations")
  const directory = useApi<{ agents: Array<{ id: string; name: string; agency: string | null; role: string }> }>("/api/agents/directory")
  const listings = useApi<{ properties: Property[] }>("/api/properties?mine=1")
  const me = useMe()
  const [form, setForm] = useState({ toAgentId: "", propertyId: "", splitPercent: "50", message: "" })
  const [busy, setBusy] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const all = data?.collaborations ?? []
  const incoming = me ? all.filter((item) => item.toAgentId === me.id) : all
  const peers = (directory.data?.agents ?? []).filter((agent) => agent.id !== me?.id)

  const submit = async () => {
    if (!form.toAgentId) {
      toast.error("Choose an agent to partner with.")
      return
    }
    setSaving(true)
    try {
      await apiAction("/api/collaborations", "POST", {
        toAgentId: form.toAgentId,
        propertyId: form.propertyId || undefined,
        splitPercent: Number(form.splitPercent),
        message: form.message,
      })
      toast.success("Collaboration request sent.")
      setForm({ toAgentId: "", propertyId: "", splitPercent: "50", message: "" })
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  const respond = async (collaboration: Collaboration, status: "accepted" | "declined") => {
    setBusy(collaboration.id)
    try {
      await apiAction(`/api/collaborations/${collaboration.id}`, "PATCH", { status })
      toast.success(status === "accepted" ? "Collaboration accepted." : "Collaboration declined.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      <PanelFrame icon={<Handshake className="h-4 w-4" />} title="Invite a co-agent">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="collab-peer">
              Partner agent
            </label>
            <select
              className={inputCls}
              id="collab-peer"
              onChange={(event) => setForm({ ...form, toAgentId: event.target.value })}
              value={form.toAgentId}
            >
              <option value="">Select an agent…</option>
              {peers.map((peer) => (
                <option key={peer.id} value={peer.id}>
                  {peer.name}
                  {peer.agency ? ` · ${peer.agency}` : ""}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="collab-property">
              Listing (optional)
            </label>
            <select
              className={inputCls}
              id="collab-property"
              onChange={(event) => setForm({ ...form, propertyId: event.target.value })}
              value={form.propertyId}
            >
              <option value="">Any listing</option>
              {(listings.data?.properties ?? []).map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="collab-split">
              Split to partner (%)
            </label>
            <input
              className={inputCls}
              id="collab-split"
              inputMode="numeric"
              onChange={(event) => setForm({ ...form, splitPercent: event.target.value })}
              value={form.splitPercent}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="collab-message">
              Message
            </label>
            <input
              className={inputCls}
              id="collab-message"
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              placeholder="How you will split the work"
              value={form.message}
            />
          </div>
        </div>
        <div className="mt-3">
          <Btn disabled={saving} onClick={submit}>
            {saving ? "Sending…" : "Send collaboration request"}
          </Btn>
        </div>
      </PanelFrame>

      <PanelFrame icon={<Handshake className="h-4 w-4" />} title={`Collaborations (${all.length})`}>
        <StateRow loading={loading && !data} error={error} empty={!loading && all.length === 0} onRetry={reload} />
        {all.length > 0 && (
          <TableWrap>
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                <Th>From → To</Th>
                <Th>Listing</Th>
                <Th>Split</Th>
                <Th>Status</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {all.map((collaboration) => {
                const canRespond = collaboration.status === "pending" && incoming.some((item) => item.id === collaboration.id)
                return (
                  <tr className="border-b border-line/70 last:border-0" key={collaboration.id}>
                    <Td>
                      <span className="block font-semibold">
                        {collaboration.fromAgentName} → {collaboration.toAgentName}
                      </span>
                      <span className="block text-[11px] text-muted">
                        {collaboration.message || "—"} · {dateLabel(collaboration.createdAt)}
                      </span>
                    </Td>
                    <Td>{collaboration.propertyTitle ?? "Any listing"}</Td>
                    <Td>{collaboration.splitPercent}%</Td>
                    <Td>
                      <Badge tone={COLLAB_TONES[collaboration.status] ?? "grey"}>{collaboration.status}</Badge>
                    </Td>
                    <Td>
                      {canRespond ? (
                        <div className="flex flex-wrap gap-1.5">
                          <Btn disabled={busy === collaboration.id} onClick={() => respond(collaboration, "accepted")}>
                            Accept
                          </Btn>
                          <Btn disabled={busy === collaboration.id} onClick={() => respond(collaboration, "declined")} tone="outline">
                            Decline
                          </Btn>
                        </div>
                      ) : (
                        <span className="text-[11.5px] text-muted">—</span>
                      )}
                    </Td>
                  </tr>
                )
              })}
            </tbody>
          </TableWrap>
        )}
      </PanelFrame>
    </div>
  )
}

/* ------------------------------- appointments ------------------------------ */

const APPT_TONES: Record<string, Tone> = { pending: "gold", confirmed: "blue", completed: "green", cancelled: "red" }

export function AppointmentsPanel({ mode }: { mode: "customer" | "owner" | "agent" | "admin" }) {
  const { data, loading, error, reload } = useApi<{ appointments: Appointment[] }>("/api/appointments", { refreshMs: 30000 })
  const me = useMe()
  const [filter, setFilter] = useState<"all" | Appointment["status"]>("all")
  const [busy, setBusy] = useState<string | null>(null)

  const all = data?.appointments ?? []
  const rows = all.filter((appointment) => filter === "all" || appointment.status === filter)
  const count = (status?: Appointment["status"]) => (status ? all.filter((item) => item.status === status).length : all.length)
  const manager = mode !== "customer"

  const update = async (appointment: Appointment, status: Appointment["status"]) => {
    setBusy(appointment.id)
    try {
      await apiAction(`/api/appointments/${appointment.id}`, "PATCH", { status })
      toast.success(`Viewing marked ${status}.`)
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <PanelFrame icon={<CalendarDays className="h-4 w-4" />} title={`Viewings (${rows.length})`}>
      <PillTabs
        onChange={(next) => setFilter(next as "all" | Appointment["status"])}
        options={[
          { key: "all", label: "All", count: count() },
          { key: "pending", label: "Pending", count: count("pending") },
          { key: "confirmed", label: "Confirmed", count: count("confirmed") },
          { key: "completed", label: "Completed", count: count("completed") },
          { key: "cancelled", label: "Cancelled", count: count("cancelled") },
        ]}
        value={filter}
      />
      <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
      {rows.length > 0 && (
        <TableWrap>
          <thead className="bg-surface/60">
            <tr className="border-b border-line">
              <Th>Property</Th>
              {manager && <Th>Requested by</Th>}
              <Th>When</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((appointment) => {
              const mine = me ? appointment.userId === me.id : false
              const canManage = manager || mine
              return (
                <tr className="border-b border-line/70 last:border-0" key={appointment.id}>
                  <Td>
                    <Link className="font-semibold hover:text-primary" href={`/properties/${appointment.propertyId}`}>
                      {appointment.propertyTitle}
                    </Link>
                    <span className="block text-[11px] text-muted">{appointment.type === "virtual-tour" ? "Virtual tour" : "In person"}</span>
                  </Td>
                  {manager && (
                    <Td>
                      <span className="block font-semibold">{appointment.userName}</span>
                      <span className="block text-[11px] text-muted">
                        {appointment.userPhone || appointment.userEmail}
                      </span>
                    </Td>
                  )}
                  <Td>
                    <span className="block font-semibold">{dateLabel(appointment.date)}</span>
                    <span className="block text-[11px] text-muted">{appointment.timeSlot}</span>
                  </Td>
                  <Td>
                    <Badge tone={APPT_TONES[appointment.status] ?? "grey"}>{appointment.status}</Badge>
                  </Td>
                  <Td>
                    {!canManage || appointment.status === "completed" || appointment.status === "cancelled" ? (
                      <span className="text-[11.5px] text-muted">—</span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {manager && appointment.status === "pending" && (
                          <Btn disabled={busy === appointment.id} onClick={() => update(appointment, "confirmed")}>
                            Confirm
                          </Btn>
                        )}
                        {manager && appointment.status === "confirmed" && (
                          <Btn disabled={busy === appointment.id} onClick={() => update(appointment, "completed")}>
                            Complete
                          </Btn>
                        )}
                        <Btn disabled={busy === appointment.id} onClick={() => update(appointment, "cancelled")} tone="outline">
                          Cancel
                        </Btn>
                      </div>
                    )}
                  </Td>
                </tr>
              )
            })}
          </tbody>
        </TableWrap>
      )}
    </PanelFrame>
  )
}

/* -------------------------------- inquiries -------------------------------- */

const INQUIRY_TONES: Record<string, Tone> = { new: "blue", contacted: "gold", appointment_scheduled: "green", closed: "grey" }
const INQUIRY_STATUSES: Inquiry["status"][] = ["new", "contacted", "appointment_scheduled", "closed"]

export function InquiriesPanel({ mode }: { mode: "customer" | "owner" | "agent" | "admin" }) {
  const { data, loading, error, reload } = useApi<{ inquiries: Inquiry[] }>("/api/inquiries")
  const [filter, setFilter] = useState<"all" | Inquiry["status"]>("all")
  const [busy, setBusy] = useState<string | null>(null)

  const all = data?.inquiries ?? []
  const rows = all.filter((inquiry) => filter === "all" || inquiry.status === filter)
  const count = (status?: Inquiry["status"]) => (status ? all.filter((item) => item.status === status).length : all.length)
  const manager = mode !== "customer"

  const setStatus = async (inquiry: Inquiry, status: Inquiry["status"]) => {
    setBusy(inquiry.id)
    try {
      await apiAction(`/api/inquiries/${inquiry.id}`, "PATCH", { status })
      toast.success("Inquiry updated.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <PanelFrame
      icon={<MessageSquare className="h-4 w-4" />}
      title={`${mode === "customer" ? "My inquiries" : "Inquiries"} (${rows.length})`}
    >
      <PillTabs
        onChange={(next) => setFilter(next as "all" | Inquiry["status"])}
        options={[
          { key: "all", label: "All", count: count() },
          { key: "new", label: "New", count: count("new") },
          { key: "contacted", label: "Contacted", count: count("contacted") },
          { key: "appointment_scheduled", label: "Viewing set", count: count("appointment_scheduled") },
          { key: "closed", label: "Closed", count: count("closed") },
        ]}
        value={filter}
      />
      <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
      {rows.length > 0 && (
        <TableWrap>
          <thead className="bg-surface/60">
            <tr className="border-b border-line">
              <Th>Property</Th>
              {manager && <Th>From</Th>}
              <Th>Message</Th>
              <Th>Status</Th>
              {manager && <Th>Update</Th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((inquiry) => (
              <tr className="border-b border-line/70 last:border-0" key={inquiry.id}>
                <Td>
                  <Link className="font-semibold hover:text-primary" href={`/properties/${inquiry.propertyId}`}>
                    {inquiry.propertyTitle}
                  </Link>
                  <span className="block text-[11px] text-muted">{dateLabel(inquiry.createdAt)}</span>
                </Td>
                {manager && (
                  <Td>
                    <span className="block font-semibold">{inquiry.userName}</span>
                    <span className="block text-[11px] text-muted">{inquiry.userPhone || inquiry.userEmail}</span>
                  </Td>
                )}
                <Td>
                  <span className="text-[12px] text-muted">{inquiry.message}</span>
                </Td>
                <Td>
                  <Badge tone={INQUIRY_TONES[inquiry.status] ?? "grey"}>{statusLabel(inquiry.status)}</Badge>
                </Td>
                {manager && (
                  <Td>
                    <label className="sr-only" htmlFor={`inquiry-status-${inquiry.id}`}>
                      Inquiry status
                    </label>
                    <select
                      className={`${inputCls} h-9 w-40`}
                      disabled={busy === inquiry.id}
                      id={`inquiry-status-${inquiry.id}`}
                      onChange={(event) => setStatus(inquiry, event.target.value as Inquiry["status"])}
                      value={inquiry.status}
                    >
                      {INQUIRY_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {statusLabel(status)}
                        </option>
                      ))}
                    </select>
                  </Td>
                )}
              </tr>
            ))}
          </tbody>
        </TableWrap>
      )}
    </PanelFrame>
  )
}
