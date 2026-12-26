"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  AlertTriangle,
  Bell,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  UserCheck,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { ListingForm } from "@/components/dashboard/listing-form"
import { ProjectsPanel } from "@/components/dashboard/projects-panel"
import { LeadsPanel } from "@/components/dashboard/leads-panel"
import { AgentNetworkPanel } from "@/components/dashboard/agent-network-panel"
import { useTranslation } from "@/i18n-context"
import { useMarketplace } from "@/context/marketplace-context"
import { apiGet, apiSend } from "@/lib/api"
import { cn } from "@/lib/utils"
import { formatEthiopianDate, formatGregorianDate } from "@/lib/format"
import { DEMO_ACCOUNTS } from "@/lib/constants"
import type { Appointment, Inquiry, KycSubmission, Property, DeveloperProject } from "@/lib/data-store"

const ROLE_LABEL_KEYS: Record<string, string> = {
  buyer: "roleBuyer",
  owner: "roleOwner",
  agent: "roleAgent",
  developer: "roleDeveloper",
  admin: "roleAdmin",
}

const TAB_LABELS: Record<string, string> = {
  overview: "tabOverview",
  listings: "tabListings",
  moderation: "tabModeration",
  kycReview: "tabKycReview",
  inquiries: "tabInquiries",
  appointments: "tabAppointments",
  kyc: "tabKyc",
  projects: "tabProjects",
  leads: "tabLeads",
  network: "tabNetwork",
  audit: "tabAudit",
}

const STATUS_LABEL_KEYS: Record<string, string> = {
  published: "statusPublished",
  pending_review: "statusPendingReview",
  sold: "statusSold",
  rented: "statusRented",
  rejected: "statusRejected",
}

const STATUS_STYLES: Record<string, string> = {
  published: "bg-emerald-50 text-emerald-700",
  pending_review: "bg-amber-50 text-amber-700",
  sold: "bg-slate-100 text-slate-600",
  rented: "bg-sky-50 text-sky-700",
  rejected: "bg-rose-50 text-rose-600",
}

const INQUIRY_STATUS_KEYS: Record<string, string> = {
  new: "leadsStatusNew",
  contacted: "leadsStatusContacted",
  appointment_scheduled: "leadsStatusScheduled",
  closed: "leadsStatusClosed",
}

const INQUIRY_STYLES: Record<string, string> = {
  new: "bg-sky-50 text-sky-700",
  contacted: "bg-amber-50 text-amber-700",
  appointment_scheduled: "bg-violet-50 text-violet-700",
  closed: "bg-slate-100 text-slate-600",
}

const APPT_STATUS_KEYS: Record<string, string> = {
  pending: "statusPending",
  confirmed: "statusConfirmed",
  completed: "statusCompleted",
  cancelled: "statusCancelled",
}

const APPT_STYLES: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-primary-soft text-primary",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-slate-100 text-slate-500",
}

const KYC_STATUS_KEYS: Record<string, string> = {
  none: "kycStatusNone",
  pending: "kycStatusPending",
  verified: "kycStatusVerified",
  rejected: "kycStatusRejected",
}

const KYC_STATUS_STYLES: Record<string, string> = {
  none: "bg-slate-100 text-slate-600",
  pending: "bg-amber-50 text-amber-700",
  verified: "bg-emerald-50 text-emerald-700",
  rejected: "bg-rose-50 text-rose-600",
}

interface NotificationItem {
  id: string
  title: string
  message: string
  kind: string
  read: boolean
  createdAt: string
}

interface AuditItem {
  id: string
  actorName: string
  action: string
  target: string
  createdAt: string
}

const fieldClass =
  "w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm text-secondary outline-none placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/20"
const labelClass = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"

function StatTile({
  icon: Icon,
  label,
  value,
  tint,
}: {
  icon: LucideIcon
  label: string
  value: string | number
  tint: string
}) {
  return (
    <div className="rounded-3xl border border-border bg-white p-4 shadow-sm sm:p-5">
      <span className={cn("flex h-10 w-10 items-center justify-center rounded-2xl", tint)}>
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-2xl font-extrabold tracking-tight text-secondary">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-3xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
      {text}
    </p>
  )
}

function LoadingRows({ count = 3, tall = false }: { count?: number; tall?: boolean }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className={cn("animate-pulse rounded-3xl bg-slate-100", tall ? "h-36" : "h-20")}
        />
      ))}
    </div>
  )
}

function KycPanel({
  submissions,
  status,
  onSubmitted,
}: {
  submissions: KycSubmission[]
  status: string
  onSubmitted: () => void
}) {
  const { t, language } = useTranslation()
  const { token } = useMarketplace()
  const [idType, setIdType] = useState("national_id")
  const [idNumber, setIdNumber] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const active = status === "pending" || status === "verified"

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")
    if (idNumber.trim().length < 4) {
      setError(t("kycFailed"))
      return
    }
    try {
      const parsed = new URL(documentUrl.trim())
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error("invalid")
    } catch {
      setError(t("kycFailed"))
      return
    }
    setBusy(true)
    try {
      await apiSend(
        "/api/kyc",
        "POST",
        { idType, idNumber: idNumber.trim(), documentUrl: documentUrl.trim() },
        token ?? undefined
      )
      toast.success(t("kycSubmitted"))
      setIdNumber("")
      setDocumentUrl("")
      onSubmitted()
    } catch (err) {
      const message = err instanceof Error ? err.message : t("kycFailed")
      setError(message)
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  const idTypeLabel = (value: string) =>
    value === "national_id" ? t("idNational") : value === "passport" ? t("idPassport") : t("idResident")

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
      <div className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-secondary">{t("kycFormTitle")}</h2>
        <p className="mt-1.5 text-xs leading-relaxed text-muted">{t("kycFormDesc")}</p>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-surface px-4 py-3">
          <span className="text-xs font-semibold text-muted">{t("tabKyc")}</span>
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-bold",
              KYC_STATUS_STYLES[status] || "bg-slate-100 text-slate-600"
            )}
          >
            {t(KYC_STATUS_KEYS[status] || "kycStatusNone")}
          </span>
        </div>

        {active ? (
          <p className="mt-4 rounded-2xl bg-primary-soft p-4 text-xs font-semibold leading-relaxed text-primary">
            {status === "verified" ? t("kycStatusVerified") : t("kycStatusPending")}
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 grid gap-3">
            <label className="block">
              <span className={labelClass}>{t("idTypeLabel")}</span>
              <select value={idType} onChange={(e) => setIdType(e.target.value)} className={fieldClass}>
                <option value="national_id">{t("idNational")}</option>
                <option value="passport">{t("idPassport")}</option>
                <option value="resident_id">{t("idResident")}</option>
              </select>
            </label>
            <label className="block">
              <span className={labelClass}>{t("idNumberLabel")}</span>
              <input value={idNumber} onChange={(e) => setIdNumber(e.target.value)} className={fieldClass} />
            </label>
            <label className="block">
              <span className={labelClass}>{t("documentUrlLabel")}</span>
              <input
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="https://..."
                className={fieldClass}
              />
              <span className="mt-1 block text-[11px] text-muted">{t("documentUrlHint")}</span>
            </label>
            {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}
            <button
              type="submit"
              disabled={busy}
              className="rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60"
            >
              {busy ? t("saving") : t("submitKyc")}
            </button>
          </form>
        )}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-bold text-secondary">{t("profileTitle")}</h2>
        {submissions.length === 0 ? (
          <EmptyState text={t("kycStatusNone")} />
        ) : (
          submissions.map((submission) => (
            <article key={submission.id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-secondary">
                  {idTypeLabel(submission.idType)} · {submission.idNumber}
                </p>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                    KYC_STATUS_STYLES[submission.status] || "bg-slate-100 text-slate-600"
                  )}
                >
                  {t(KYC_STATUS_KEYS[submission.status] || "kycStatusNone")}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-muted">
                {formatGregorianDate(submission.submittedAt)} · {formatEthiopianDate(submission.submittedAt, language)}
              </p>
              <a
                href={submission.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-xs font-bold text-primary hover:underline"
              >
                {t("documentUrlLabel")}
              </a>
              {submission.notes && <p className="mt-2 text-xs text-slate-600">{submission.notes}</p>}
            </article>
          ))
        )}
      </div>
    </div>
  )
}

export function DashboardClient() {
  const { t, language } = useTranslation()
  const { user, token, authReady, logout, refreshUser, login, formatPrice, favorites } = useMarketplace()
  const router = useRouter()

  const [tab, setTab] = useState("overview")
  const [dataLoading, setDataLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  const [myListings, setMyListings] = useState<Property[]>([])
  const [allListings, setAllListings] = useState<Property[]>([])
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [notifications, setNotifications] = useState<NotificationItem[]>([])
  const [kycSubs, setKycSubs] = useState<KycSubmission[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditItem[]>([])
  const [projects, setProjects] = useState<DeveloperProject[]>([])

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Property | null>(null)
  const [demoBusy, setDemoBusy] = useState<string | null>(null)

  const tabs = useMemo(() => {
    if (!user) return [] as string[]
    switch (user.role) {
      case "admin":
        return ["overview", "moderation", "kycReview", "inquiries", "audit"]
      case "developer":
        return ["overview", "listings", "projects", "inquiries", "leads", "network", "kyc"]
      case "owner":
      case "agent":
        return ["overview", "listings", "inquiries", "appointments", "leads", "network", "kyc"]
      default:
        return ["overview", "inquiries", "appointments", "kyc"]
    }
  }, [user])

  const loadData = useCallback(async () => {
    if (!user) return
    setDataLoading(true)
    setLoadError(false)
    try {
      const requests: Promise<void>[] = []

      if (user.role === "owner" || user.role === "agent" || user.role === "developer") {
        requests.push(
          apiGet<{ properties: Property[] }>("/api/properties?mine=1&limit=200", token ?? undefined).then((data) =>
            setMyListings(data.properties)
          )
        )
      }
      if (user.role === "admin") {
        requests.push(
          apiGet<{ properties: Property[] }>("/api/properties?status=all&limit=200", token ?? undefined).then((data) =>
            setAllListings(data.properties)
          )
        )
      }
      if (user.role === "developer") {
        requests.push(
          apiGet<{ projects: DeveloperProject[] }>("/api/projects").then((data) =>
            setProjects(data.projects.filter((project) => project.developerUserId === user.id))
          )
        )
      }

      requests.push(
        apiGet<{ inquiries: Inquiry[] }>("/api/inquiries", token ?? undefined).then((data) => setInquiries(data.inquiries))
      )
      requests.push(
        apiGet<{ appointments: Appointment[] }>("/api/appointments", token ?? undefined).then((data) =>
          setAppointments(data.appointments)
        )
      )
      requests.push(
        apiGet<{ notifications: NotificationItem[] }>("/api/notifications", token ?? undefined).then((data) =>
          setNotifications(data.notifications)
        )
      )
      requests.push(
        apiGet<{ submissions: KycSubmission[] }>("/api/kyc", token ?? undefined).then((data) => setKycSubs(data.submissions))
      )
      if (user.role === "admin") {
        requests.push(apiGet<{ logs: AuditItem[] }>("/api/audit", token ?? undefined).then((data) => setAuditLogs(data.logs)))
      }

      await Promise.all(requests)
    } catch {
      setLoadError(true)
    } finally {
      setDataLoading(false)
    }
  }, [token, user])

  useEffect(() => {
    if (authReady && user) loadData()
  }, [authReady, token, user, loadData])

  useEffect(() => {
    if (tabs.length > 0 && !tabs.includes(tab)) setTab(tabs[0])
  }, [tabs, tab])

  /* ------------------------------- actions -------------------------------- */

  const startNewListing = () => {
    setEditing(null)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const startEditListing = (property: Property) => {
    setEditing(property)
    setShowForm(true)
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSaved = () => {
    setShowForm(false)
    setEditing(null)
    loadData()
  }

  const confirmAvailability = async (property: Property) => {
    try {
      await apiSend(`/api/properties/${property.id}/proof-of-life`, "POST", {}, token ?? undefined)
      toast.success(t("availabilityConfirmed"))
      loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const handleDelete = async (property: Property) => {
    if (!window.confirm(t("deleteConfirm"))) return
    try {
      await apiSend(`/api/properties/${property.id}`, "DELETE", undefined, token ?? undefined)
      toast.success(t("listingDeleted"))
      loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const moderate = async (property: Property, body: Record<string, unknown>, message: string) => {
    try {
      await apiSend(`/api/properties/${property.id}`, "PATCH", body, token ?? undefined)
      toast.success(message)
      loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const updateInquiry = async (id: string, status: string) => {
    try {
      await apiSend(`/api/inquiries/${id}`, "PATCH", { status }, token ?? undefined)
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: status as Inquiry["status"] } : item))
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const updateAppointment = async (id: string, status: string) => {
    try {
      await apiSend(`/api/appointments/${id}`, "PATCH", { status }, token ?? undefined)
      setAppointments((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: status as Appointment["status"] } : item))
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const reviewKyc = async (id: string, status: "verified" | "rejected") => {
    try {
      await apiSend(`/api/kyc/${id}`, "PATCH", { status }, token ?? undefined)
      toast.success(status === "verified" ? t("kycStatusVerified") : t("kycStatusRejected"))
      loadData()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const markAllRead = async () => {
    try {
      await apiSend("/api/notifications", "PATCH", { all: true }, token ?? undefined)
      setNotifications((prev) => prev.map((item) => ({ ...item, read: true })))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const demoLogin = async (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setDemoBusy(account.role)
    const result = await login(account.email, account.password)
    setDemoBusy(null)
    if (!result.ok) toast.error(result.error || t("loginFailed"))
  }

  /* ------------------------------- gates ---------------------------------- */

  if (!authReady) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center text-sm text-muted sm:px-6">
        {t("loading")}
      </main>
    )
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-xl px-4 py-16 sm:px-6">
        <div className="rounded-[2rem] border border-border bg-white p-6 text-center shadow-card sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-primary-soft text-primary">
            <LayoutDashboard className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-secondary">{t("signInToView")}</h1>
          <p className="mt-2 text-sm text-muted">{t("signInToViewDesc")}</p>

          <div className="mt-6 grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => demoLogin(account)}
                disabled={demoBusy !== null}
                className="flex items-center justify-between rounded-2xl border border-border bg-surface px-4 py-3 text-left transition-colors hover:border-primary disabled:opacity-60"
              >
                <span>
                  <span className="block text-sm font-bold text-secondary">{account.label}</span>
                  <span className="block text-xs text-muted">
                    {account.name} · {account.email}
                  </span>
                </span>
                <span className="text-xs font-bold text-primary">
                  {demoBusy === account.role ? t("loading") : t("signInButton")}
                </span>
              </button>
            ))}
          </div>

          <Link
            href="/login"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
          >
            {t("signInButton")}
          </Link>
        </div>
      </main>
    )
  }

  /* --------------------------- derived + helpers --------------------------- */

  const isAdmin = user.role === "admin"
  const canManageLeads = user.role !== "buyer"
  const publishedListings = myListings.filter((property) => property.status === "published")
  const pendingListings = allListings.filter((property) => property.status === "pending_review")
  const pendingKyc = kycSubs.filter((submission) => submission.status === "pending")
  const unread = notifications.filter((item) => !item.read).length

  const priceWithSuffix = (property: Property) =>
    formatPrice(
      property.priceEtb,
      property.priceUsd,
      property.purpose === "rent" ? ` ${t("perMonthShort")}` : ""
    )

  const idTypeLabel = (value: string) =>
    value === "national_id" ? t("idNational") : value === "passport" ? t("idPassport") : t("idResident")

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-bold text-primary">
            <LayoutDashboard className="h-3.5 w-3.5" /> {t("dashboardTitle")}
          </span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-secondary sm:text-4xl">
            {t("welcomeBack", { name: user.name })}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-secondary px-3 py-1 font-bold text-white">
              {t(ROLE_LABEL_KEYS[user.role] || "roleBuyer")}
            </span>
            <span
              className={cn(
                "rounded-full px-3 py-1 font-bold",
                user.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
              )}
            >
              {user.isVerified ? t("verifiedBadge") : t("verificationPending")}
            </span>
            <span className="text-muted">{user.email}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/search"
            className="rounded-full border border-border bg-white px-4 py-2 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary"
          >
            {t("navSearch")}
          </Link>
          <button
            type="button"
            onClick={() => {
              logout()
              router.push("/")
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:border-rose-200 hover:text-rose-600"
          >
            <LogOut className="h-3.5 w-3.5" /> {t("signOut")}
          </button>
        </div>
      </div>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
        {tabs.map((tabKey) => (
          <button
            key={tabKey}
            type="button"
            onClick={() => {
              setTab(tabKey)
              setShowForm(false)
            }}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors",
              tab === tabKey
                ? "bg-primary text-white shadow-soft"
                : "border border-border bg-white text-slate-600 hover:border-primary hover:text-primary"
            )}
          >
            {t(TAB_LABELS[tabKey] || tabKey)}
          </button>
        ))}
      </div>

      {loadError && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          <AlertTriangle className="h-4 w-4" /> {t("errorLoad")}
          <button type="button" onClick={loadData} className="rounded-full bg-white px-3 py-1 font-bold text-amber-800">
            {t("tryAgain")}
          </button>
        </div>
      )}

      <div className="mt-6">
        {/* ------------------------------ Overview ----------------------------- */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {isAdmin ? (
                <>
                  <StatTile icon={Building2} label={t("statListings")} value={allListings.length} tint="bg-primary-soft text-primary" />
                  <StatTile icon={Clock} label={t("statPending")} value={pendingListings.length} tint="bg-amber-50 text-amber-700" />
                  <StatTile icon={Inbox} label={t("statInquiries")} value={inquiries.length} tint="bg-sky-50 text-sky-700" />
                  <StatTile icon={UserCheck} label={t("statKycPending")} value={pendingKyc.length} tint="bg-violet-50 text-violet-700" />
                </>
              ) : user.role === "buyer" ? (
                <>
                  <StatTile icon={Inbox} label={t("statInquiries")} value={inquiries.length} tint="bg-sky-50 text-sky-700" />
                  <StatTile icon={CalendarDays} label={t("statAppointments")} value={appointments.length} tint="bg-primary-soft text-primary" />
                  <StatTile icon={Heart} label={t("navSaved")} value={favorites.length} tint="bg-rose-50 text-rose-600" />
                  <StatTile icon={CheckCircle2} label={t("tabKyc")} value={t(KYC_STATUS_KEYS[user.kycStatus] || "kycStatusNone")} tint="bg-emerald-50 text-emerald-700" />
                </>
              ) : (
                <>
                  <StatTile icon={Building2} label={t("statListings")} value={myListings.length} tint="bg-primary-soft text-primary" />
                  <StatTile icon={CheckCircle2} label={t("statPublished")} value={publishedListings.length} tint="bg-emerald-50 text-emerald-700" />
                  <StatTile icon={Inbox} label={t("statInquiries")} value={inquiries.length} tint="bg-sky-50 text-sky-700" />
                  <StatTile icon={CalendarDays} label={t("statAppointments")} value={appointments.length} tint="bg-amber-50 text-amber-700" />
                </>
              )}
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 text-lg font-bold text-secondary">
                    <Bell className="h-4 w-4 text-primary" /> {t("notificationsTitle")}
                    {unread > 0 && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">
                        {unread}
                      </span>
                    )}
                  </h2>
                  {unread > 0 && (
                    <button type="button" onClick={markAllRead} className="text-xs font-bold text-primary hover:underline">
                      {t("markAllRead")}
                    </button>
                  )}
                </div>

                {dataLoading ? (
                  <div className="mt-4 space-y-3">
                    {[1, 2, 3].map((item) => (
                      <div key={item} className="h-14 animate-pulse rounded-2xl bg-slate-100" />
                    ))}
                  </div>
                ) : notifications.length === 0 ? (
                  <p className="mt-4 text-sm text-muted">{t("noNotifications")}</p>
                ) : (
                  <ul className="mt-4 space-y-2.5">
                    {notifications.slice(0, 8).map((notification) => (
                      <li
                        key={notification.id}
                        className={cn(
                          "rounded-2xl border p-3.5",
                          notification.read ? "border-border bg-white" : "border-primary/20 bg-primary-soft/50"
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-secondary">{notification.title}</p>
                          {!notification.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{notification.message}</p>
                        <p className="mt-1.5 text-[11px] text-muted">
                          {formatEthiopianDate(notification.createdAt, language)}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <aside className="space-y-4">
                <section className="rounded-3xl border border-border bg-white p-5 shadow-sm sm:p-6">
                  <h2 className="text-lg font-bold text-secondary">{t("profileTitle")}</h2>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">{t("profileRole")}</dt>
                      <dd className="font-semibold text-secondary">{t(ROLE_LABEL_KEYS[user.role] || "roleBuyer")}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">{t("profileEmail")}</dt>
                      <dd className="truncate font-semibold text-secondary">{user.email}</dd>
                    </div>
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">{t("profilePhone")}</dt>
                      <dd className="font-semibold text-secondary">{user.phone || "—"}</dd>
                    </div>
                    {user.createdAt && (
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted">{t("profileJoined")}</dt>
                        <dd className="font-semibold text-secondary">{formatGregorianDate(user.createdAt)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between gap-3">
                      <dt className="text-muted">{t("tabKyc")}</dt>
                      <dd>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[11px] font-bold",
                            KYC_STATUS_STYLES[user.kycStatus] || "bg-slate-100 text-slate-600"
                          )}
                        >
                          {t(KYC_STATUS_KEYS[user.kycStatus] || "kycStatusNone")}
                        </span>
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="rounded-3xl bg-primary p-5 text-white shadow-sm sm:p-6">
                  <h2 className="text-base font-bold">{t("browseTitle")}</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      { href: "/search", label: t("navSearch") },
                      { href: "/agents", label: t("navAgents") },
                      { href: "/messages", label: t("navMessages") },
                      { href: "/saved", label: t("navSaved") },
                    ].map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold transition-colors hover:bg-white/25"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </section>
              </aside>
            </div>
          </div>
        )}

        {/* ------------------------------ Listings ----------------------------- */}
        {tab === "listings" && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-secondary">{t("tabListings")}</h2>
                <p className="text-xs text-muted">{t("listingStatusNote")}</p>
              </div>
              {!showForm && (
                <button
                  type="button"
                  onClick={startNewListing}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-dark"
                >
                  <Plus className="h-4 w-4" /> {t("newListing")}
                </button>
              )}
            </div>

            {showForm && (
              <ListingForm
                key={editing ? editing.id : "new"}
                initial={editing}
                onSaved={handleSaved}
                onCancel={() => {
                  setShowForm(false)
                  setEditing(null)
                }}
              />
            )}

            {!showForm &&
              (dataLoading ? (
                <LoadingRows count={2} tall />
              ) : myListings.length === 0 ? (
                <EmptyState text={t("noListings")} />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {myListings.map((property) => (
                    <article
                      key={property.id}
                      className="flex flex-col overflow-hidden rounded-3xl border border-border bg-white shadow-sm"
                    >
                      <div className="flex gap-4 p-4">
                        <img
                          src={property.images[0]}
                          alt={property.title}
                          className="h-24 w-28 shrink-0 rounded-2xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                                STATUS_STYLES[property.status] || "bg-slate-100 text-slate-600"
                              )}
                            >
                              {t(STATUS_LABEL_KEYS[property.status] || property.status)}
                            </span>
                            {property.featured && <Star className="h-3.5 w-3.5 fill-accent text-accent" />}
                            {property.cartaVerified && (
                              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
                                {t("cartaVerified")}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-1.5 line-clamp-1 text-sm font-bold text-secondary">{property.title}</h3>
                          <p className="text-xs text-muted">
                            {property.location.neighborhood}, {property.location.subcity}
                          </p>
                          <p className="mt-1 text-sm font-extrabold text-primary">{priceWithSuffix(property)}</p>
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                            <Eye className="h-3 w-3" /> {t("viewsLabel", { count: property.viewsCount })}
                          </p>
                        </div>
                      </div>
                      {property.status === "published" &&
                        property.proofOfLifeDueAt &&
                        property.proofOfLifeDueAt < new Date().toISOString() && (
                          <div className="mx-4 mb-2 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-semibold text-amber-800">
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {t("proofOfLifeDue")}
                            <button
                              type="button"
                              onClick={() => confirmAvailability(property)}
                              className="ml-auto rounded-full bg-white px-2.5 py-1 font-bold text-amber-800"
                            >
                              {t("confirmAvailable")}
                            </button>
                          </div>
                        )}
                      <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3">
                        <button
                          type="button"
                          onClick={() => startEditListing(property)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary"
                        >
                          <Pencil className="h-3.5 w-3.5" /> {t("edit")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(property)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:border-rose-200"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> {t("deleteListing")}
                        </button>
                        {property.status === "published" && (
                          <Link
                            href={`/properties/${property.id}`}
                            className="ml-auto text-xs font-bold text-primary hover:underline"
                          >
                            {t("viewDetails")}
                          </Link>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              ))}
          </div>
        )}

        {/* ------------------------------ Inquiries ---------------------------- */}
        {tab === "inquiries" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-secondary">{t("tabInquiries")}</h2>
            {dataLoading ? (
              <LoadingRows />
            ) : inquiries.length === 0 ? (
              <EmptyState text={t("noInquiries")} />
            ) : (
              inquiries.map((inquiry) => (
                <article key={inquiry.id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-secondary">{inquiry.propertyTitle}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatGregorianDate(inquiry.createdAt)} · {formatEthiopianDate(inquiry.createdAt, language)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                        INQUIRY_STYLES[inquiry.status] || "bg-slate-100 text-slate-600"
                      )}
                    >
                      {t(INQUIRY_STATUS_KEYS[inquiry.status] || "leadsStatusNew")}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line rounded-2xl bg-surface p-3.5 text-sm text-slate-700">
                    {inquiry.message}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-bold text-secondary">{inquiry.userName}</span>
                    <a href={`tel:${inquiry.userPhone}`} className="text-primary hover:underline">
                      {inquiry.userPhone}
                    </a>
                    <a href={`mailto:${inquiry.userEmail}`} className="text-primary hover:underline">
                      {inquiry.userEmail}
                    </a>
                  </div>
                  {canManageLeads && (
                    <label className="mt-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-600">
                      {t("updateStatus")}
                      <select
                        value={inquiry.status}
                        onChange={(e) => updateInquiry(inquiry.id, e.target.value)}
                        className="rounded-xl border border-border bg-white px-3 py-1.5 text-xs font-semibold text-secondary outline-none focus:border-primary"
                      >
                        <option value="new">{t("leadsStatusNew")}</option>
                        <option value="contacted">{t("leadsStatusContacted")}</option>
                        <option value="appointment_scheduled">{t("leadsStatusScheduled")}</option>
                        <option value="closed">{t("leadsStatusClosed")}</option>
                      </select>
                    </label>
                  )}
                </article>
              ))
            )}
          </div>
        )}

        {/* ----------------------------- Appointments -------------------------- */}
        {tab === "appointments" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-secondary">{t("tabAppointments")}</h2>
            {dataLoading ? (
              <LoadingRows />
            ) : appointments.length === 0 ? (
              <EmptyState text={t("noAppointments")} />
            ) : (
              appointments.map((appointment) => (
                <article key={appointment.id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-secondary">{appointment.propertyTitle}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {appointment.date} · {appointment.timeSlot} ·{" "}
                        {appointment.type === "in-person" ? t("inPerson") : t("virtualTour")} ·{" "}
                        {formatEthiopianDate(`${appointment.date}T00:00:00.000Z`, language)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                        APPT_STYLES[appointment.status] || "bg-slate-100 text-slate-600"
                      )}
                    >
                      {t(APPT_STATUS_KEYS[appointment.status] || "statusPending")}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                    <span className="font-bold text-secondary">{appointment.userName}</span>
                    <a href={`tel:${appointment.userPhone}`} className="text-primary hover:underline">
                      {appointment.userPhone}
                    </a>
                    <a href={`mailto:${appointment.userEmail}`} className="text-primary hover:underline">
                      {appointment.userEmail}
                    </a>
                  </div>
                  {canManageLeads && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {appointment.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => updateAppointment(appointment.id, "confirmed")}
                          className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary-dark"
                        >
                          {t("confirmAppointment")}
                        </button>
                      )}
                      {appointment.status === "confirmed" && (
                        <button
                          type="button"
                          onClick={() => updateAppointment(appointment.id, "completed")}
                          className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary-dark"
                        >
                          {t("completeAppointment")}
                        </button>
                      )}
                      {(appointment.status === "pending" || appointment.status === "confirmed") && (
                        <button
                          type="button"
                          onClick={() => updateAppointment(appointment.id, "cancelled")}
                          className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:border-rose-200"
                        >
                          {t("cancelAppointment")}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </div>
        )}

        {/* --------------------------------- KYC ------------------------------- */}
        {tab === "kyc" && (
          <KycPanel
            submissions={kycSubs.filter((submission) => submission.userId === user.id)}
            status={user.kycStatus}
            onSubmitted={() => {
              refreshUser()
              loadData()
            }}
          />
        )}

        {/* ------------------------------- Projects ---------------------------- */}
        {tab === "projects" && user.role === "developer" && (
          <ProjectsPanel projects={projects} developerName={user.agency || user.name} onChanged={loadData} />
        )}

        {/* -------------------------------- Leads ------------------------------ */}
        {tab === "leads" && user && (
          <LeadsPanel
            user={user}
            token={token}
            properties={user.role === "admin" ? allListings : myListings}
          />
        )}

        {/* ---------------------------- Agent network -------------------------- */}
        {tab === "network" && user && <AgentNetworkPanel user={user} token={token} properties={myListings} />}

        {/* ------------------------------ Moderation --------------------------- */}
        {tab === "moderation" && (
          <div className="space-y-8">
            <section>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-secondary">{t("tabModeration")}</h2>
                {pendingListings.length > 0 && (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
                    {pendingListings.length}
                  </span>
                )}
              </div>
              {dataLoading ? (
                <div className="mt-4">
                  <LoadingRows count={2} tall />
                </div>
              ) : pendingListings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState text={t("noPending")} />
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {pendingListings.map((property) => (
                    <article key={property.id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                      <div className="flex flex-col gap-4 sm:flex-row">
                        <img
                          src={property.images[0]}
                          alt={property.title}
                          className="h-36 w-full rounded-2xl object-cover sm:w-48"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-700">
                              {t("statusPendingReview")}
                            </span>
                            {property.cartaId && (
                              <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
                                {property.cartaId}
                              </span>
                            )}
                          </div>
                          <h3 className="mt-2 text-base font-bold text-secondary">{property.title}</h3>
                          <p className="text-xs text-muted">
                            {property.location.neighborhood}, {property.location.subcity} · {property.agent.name} (
                            {property.agent.agency})
                          </p>
                          <p className="mt-1 text-sm font-extrabold text-primary">{priceWithSuffix(property)}</p>
                          <p className="mt-1 line-clamp-2 text-xs text-slate-600">{property.description}</p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                moderate(
                                  property,
                                  { status: "published", cartaVerified: Boolean(property.cartaId) },
                                  property.cartaId ? t("approveAndVerify") : t("approveAndPublish")
                                )
                              }
                              className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-primary-dark"
                            >
                              {property.cartaId ? t("approveAndVerify") : t("approveAndPublish")}
                            </button>
                            <button
                              type="button"
                              onClick={() => moderate(property, { status: "rejected" }, t("reject"))}
                              className="rounded-full border border-border px-4 py-2 text-xs font-bold text-rose-600 transition-colors hover:border-rose-200"
                            >
                              {t("reject")}
                            </button>
                            <Link
                              href={`/properties/${property.id}`}
                              className="rounded-full border border-border px-4 py-2 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary"
                            >
                              {t("viewDetails")}
                            </Link>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section>
              <h2 className="text-lg font-bold text-secondary">{t("statListings")}</h2>
              {dataLoading ? (
                <div className="mt-4">
                  <LoadingRows count={4} />
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {allListings.map((property) => (
                    <div
                      key={property.id}
                      className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white p-3.5 shadow-sm"
                    >
                      <img src={property.images[0]} alt="" className="h-14 w-20 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-secondary">{property.title}</p>
                        <p className="text-xs text-muted">
                          {property.location.subcity} · {priceWithSuffix(property)}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide",
                          STATUS_STYLES[property.status] || "bg-slate-100 text-slate-600"
                        )}
                      >
                        {t(STATUS_LABEL_KEYS[property.status] || property.status)}
                      </span>
                      {property.cartaVerified && (
                        <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
                          {t("cartaVerified")}
                        </span>
                      )}
                      <div className="flex flex-wrap gap-1.5">
                        {property.cartaId && !property.cartaVerified && (
                          <button
                            type="button"
                            onClick={() => moderate(property, { cartaVerified: true }, t("cartaVerified"))}
                            className="rounded-full border border-border px-3 py-1.5 text-[11px] font-bold text-primary transition-colors hover:border-primary"
                          >
                            {t("verifyCarta")}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            moderate(
                              property,
                              { featured: !property.featured },
                              property.featured ? t("unfeature") : t("feature")
                            )
                          }
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors",
                            property.featured
                              ? "border-amber-200 bg-amber-50 text-amber-700"
                              : "border-border text-slate-600 hover:border-primary hover:text-primary"
                          )}
                        >
                          <Star className={cn("h-3 w-3", property.featured && "fill-current")} />
                          {property.featured ? t("unfeature") : t("feature")}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* ------------------------------ KYC review --------------------------- */}
        {tab === "kycReview" && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-secondary">{t("kycReviewTitle")}</h2>
            {dataLoading ? (
              <LoadingRows />
            ) : kycSubs.length === 0 ? (
              <EmptyState text={t("noKycSubmissions")} />
            ) : (
              kycSubs.map((submission) => (
                <article key={submission.id} className="rounded-3xl border border-border bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-secondary">
                        {submission.userName}{" "}
                        <span className="ml-1 rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                          {submission.userRole}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {idTypeLabel(submission.idType)} · {submission.idNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-muted">
                        {formatGregorianDate(submission.submittedAt)} ·{" "}
                        {formatEthiopianDate(submission.submittedAt, language)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                        KYC_STATUS_STYLES[submission.status] || "bg-slate-100 text-slate-600"
                      )}
                    >
                      {t(KYC_STATUS_KEYS[submission.status] || "kycStatusNone")}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <a
                      href={submission.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary"
                    >
                      {t("viewDetails")}
                    </a>
                    {submission.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => reviewKyc(submission.id, "verified")}
                          className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-primary-dark"
                        >
                          {t("verify")}
                        </button>
                        <button
                          type="button"
                          onClick={() => reviewKyc(submission.id, "rejected")}
                          className="rounded-full border border-border px-3.5 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:border-rose-200"
                        >
                          {t("reject")}
                        </button>
                      </>
                    )}
                    {submission.status !== "pending" && submission.reviewedAt && (
                      <span className="text-[11px] text-muted">
                        {t("reviewedOn", { date: formatGregorianDate(submission.reviewedAt) })}
                      </span>
                    )}
                  </div>
                  {submission.notes && <p className="mt-2 text-xs text-slate-600">{submission.notes}</p>}
                </article>
              ))
            )}
          </div>
        )}

        {/* -------------------------------- Audit ------------------------------ */}
        {tab === "audit" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-secondary">{t("tabAudit")}</h2>
              <button
                type="button"
                onClick={loadData}
                className="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary"
              >
                <RefreshCw className="h-3.5 w-3.5" /> {t("tryAgain")}
              </button>
            </div>
            {dataLoading ? (
              <LoadingRows />
            ) : auditLogs.length === 0 ? (
              <EmptyState text={t("auditEmpty")} />
            ) : (
              <div className="overflow-hidden rounded-3xl border border-border bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-surface text-xs font-bold uppercase tracking-wide text-muted">
                      <tr>
                        <th className="px-5 py-3">{t("auditTime")}</th>
                        <th className="px-5 py-3">{t("auditActor")}</th>
                        <th className="px-5 py-3">{t("auditAction")}</th>
                        <th className="px-5 py-3">{t("auditTarget")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {auditLogs.map((log) => (
                        <tr key={log.id}>
                          <td className="whitespace-nowrap px-5 py-3 text-xs text-muted">
                            {formatEthiopianDate(log.createdAt, language)}
                          </td>
                          <td className="px-5 py-3 text-xs font-semibold text-secondary">{log.actorName}</td>
                          <td className="px-5 py-3">
                            <span className="rounded-full bg-surface px-2.5 py-1 text-[11px] font-bold text-slate-700">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-xs text-slate-600">{log.target}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
