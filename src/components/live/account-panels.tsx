"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Building2,
  CalendarDays,
  CreditCard,
  FileSignature,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Wallet,
} from "lucide-react"
import {
  Badge,
  Btn,
  LiveBadge,
  OverviewHero,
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
import { uploadFile } from "@/lib/api"
import { PushToggle } from "@/components/ee/push-toggle"
import type {
  Appointment,
  AuditLog,
  Inquiry,
  KycSubmission,
  Lead,
  Notification,
  Offer,
  Property,
  User,
} from "@/lib/data-store"

const errorText = (err: unknown) => (err instanceof Error ? err.message : "Action failed")

function statusLabel(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
}

/* ------------------------------ notifications ------------------------------ */

const KIND_TONE: Record<string, "green" | "gold" | "red" | "grey" | "blue"> = {
  inquiry: "blue",
  appointment: "gold",
  kyc: "green",
  lease: "blue",
  payment: "green",
  offer: "gold",
  review: "gold",
  chat: "grey",
  reservation: "blue",
  agent: "gold",
  subscription: "green",
  system: "grey",
}

export function NotificationsPanel() {
  const { data, loading, error, reload } = useApi<{ notifications: Notification[] }>("/api/notifications", { refreshMs: 60000 })
  const [busy, setBusy] = useState<string | null>(null)
  const [showUnread, setShowUnread] = useState(false)

  const all = data?.notifications ?? []
  const rows = showUnread ? all.filter((item) => !item.read) : all
  const unread = all.filter((item) => !item.read).length

  const markRead = async (notification: Notification) => {
    if (notification.read) return
    setBusy(notification.id)
    try {
      await apiAction("/api/notifications", "PATCH", { id: notification.id })
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  const markAll = async () => {
    setBusy("all")
    try {
      await apiAction("/api/notifications", "PATCH", { all: true })
      toast.success("All notifications marked as read.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      <PushToggle />
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total" value={all.length} />
        <StatCard label="Unread" value={unread} />
        <StatCard label="Last 24h" value={all.filter((item) => Date.now() - new Date(item.createdAt).getTime() < 86_400_000).length} />
      </div>
      <PanelFrame
        action={
          <div className="flex flex-wrap gap-1.5">
            <Btn onClick={() => setShowUnread((value) => !value)} tone="outline">
              {showUnread ? "Show all" : "Unread only"}
            </Btn>
            <Btn disabled={unread === 0 || busy === "all"} onClick={markAll} tone="outline">
              Mark all read
            </Btn>
          </div>
        }
        title={`Notifications (${rows.length})`}
      >
        <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
        {rows.length > 0 && (
          <ul className="divide-y divide-line">
            {rows.map((notification) => (
              <li className="flex flex-wrap items-start justify-between gap-2 py-2.5" key={notification.id}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {!notification.read && <span aria-label="Unread" className="h-2 w-2 rounded-full bg-gold" />}
                    <span className="text-[12.5px] font-semibold text-foreground">{notification.title}</span>
                    <Badge tone={KIND_TONE[notification.kind] ?? "grey"}>{notification.kind}</Badge>
                  </div>
                  <p className="mt-0.5 text-[12px] leading-5 text-muted">{notification.message}</p>
                  <p className="mt-0.5 text-[11px] text-muted">{dateLabel(notification.createdAt)}</p>
                </div>
                {!notification.read && (
                  <Btn disabled={busy === notification.id} onClick={() => markRead(notification)} tone="outline">
                    Mark read
                  </Btn>
                )}
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
    </div>
  )
}

/* ----------------------------------- KYC ----------------------------------- */

const KYC_TONES: Record<string, "green" | "gold" | "red" | "grey"> = { verified: "green", pending: "gold", rejected: "red", none: "grey" }
const ID_TYPE_LABELS: Record<KycSubmission["idType"], string> = {
  national_id: "National ID (Fayda)",
  passport: "Passport",
  resident_id: "Resident ID",
}

interface MeShape {
  user: (Pick<User, "id" | "name" | "email" | "role"> & { kycStatus?: string }) | null
}

export function KycPanel() {
  const me = useApi<MeShape>("/api/auth/me")
  const { data, loading, error, reload } = useApi<{ submissions: KycSubmission[] }>("/api/kyc")
  const [idType, setIdType] = useState<KycSubmission["idType"]>("national_id")
  const [idNumber, setIdNumber] = useState("")
  const [documentUrl, setDocumentUrl] = useState("")
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  const submissions = data?.submissions ?? []
  const latest = submissions[0]
  const kycStatus = me.data?.user?.kycStatus ?? latest?.status ?? "none"
  const canSubmit = kycStatus !== "verified" && kycStatus !== "pending"

  const upload = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    try {
      const uploaded = await uploadFile(file, "kyc")
      setDocumentUrl(uploaded.url)
      toast.success("Document uploaded.")
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setUploading(false)
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiAction("/api/kyc", "POST", { idType, idNumber, documentUrl })
      toast.success("Verification submitted — a moderator will review it.")
      setIdNumber("")
      setDocumentUrl("")
      me.reload()
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Verification status" value={statusLabel(kycStatus)} />
        <StatCard label="Submissions" value={submissions.length} />
        <StatCard label="Latest decision" value={latest?.reviewedAt ? dateLabel(latest.reviewedAt) : "—"} />
      </div>

      {latest?.status === "rejected" && latest.notes ? (
        <p className="rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-danger" role="alert">
          Reviewer note: {latest.notes}
        </p>
      ) : null}

      {canSubmit ? (
        <PanelFrame title="Submit identity verification">
          <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit}>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="kyc-type">
                Document type
              </label>
              <select className={inputCls} id="kyc-type" onChange={(event) => setIdType(event.target.value as KycSubmission["idType"])} value={idType}>
                {Object.entries(ID_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="kyc-number">
                Document number
              </label>
              <input className={inputCls} id="kyc-number" onChange={(event) => setIdNumber(event.target.value)} placeholder="e.g. 1234567890" value={idNumber} />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="kyc-upload">
                Upload the document
              </label>
              <input
                accept="image/*,application/pdf"
                className="block w-full text-[12px] file:mr-3 file:rounded-lg file:border-0 file:bg-brandsoft file:px-3 file:py-2 file:text-[12px] file:font-bold file:text-primary"
                disabled={uploading}
                id="kyc-upload"
                onChange={(event) => upload(event.target.files?.[0])}
                type="file"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="kyc-url">
                Document link
              </label>
              <input className={inputCls} id="kyc-url" onChange={(event) => setDocumentUrl(event.target.value)} placeholder="https:// or uploaded file link" value={documentUrl} />
            </div>
            <div className="sm:col-span-2">
              <Btn disabled={saving || uploading || !idNumber.trim() || !documentUrl.trim()} type="submit">
                {saving ? "Submitting…" : "Submit for review"}
              </Btn>
              {uploading && <span className="ml-2 text-[11.5px] text-muted">Uploading…</span>}
            </div>
          </form>
        </PanelFrame>
      ) : (
        <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">
          {kycStatus === "verified"
            ? "Your identity is verified — your badge is active across EthioEstate."
            : "Your submission is with a moderator. You will be notified once it is reviewed."}
        </p>
      )}

      <PanelFrame title="Submission history">
        <StateRow loading={loading && !data} error={error} empty={!loading && submissions.length === 0} onRetry={reload} />
        {submissions.length > 0 && (
          <ul className="divide-y divide-line">
            {submissions.map((submission) => (
              <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={submission.id}>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold">
                    {ID_TYPE_LABELS[submission.idType] ?? submission.idType} · {submission.idNumber.replace(/.(?=.{3})/g, "•")}
                  </span>
                  <span className="block text-[11px] text-muted">Submitted {dateLabel(submission.submittedAt)}</span>
                </span>
                <Badge tone={KYC_TONES[submission.status] ?? "grey"}>{submission.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
    </div>
  )
}

export function KycReviewPanel() {
  const { data, loading, error, reload } = useApi<{ submissions: KycSubmission[] }>("/api/kyc")
  const [filter, setFilter] = useState<"pending" | "all">("pending")
  const [busy, setBusy] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  const all = data?.submissions ?? []
  const rows = filter === "pending" ? all.filter((item) => item.status === "pending") : all

  const review = async (submission: KycSubmission, status: "verified" | "rejected") => {
    setBusy(submission.id)
    try {
      await apiAction(`/api/kyc/${submission.id}`, "PATCH", { status, notes: notes[submission.id] || undefined })
      toast.success(status === "verified" ? "Identity verified." : "Submission rejected.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <PanelFrame
      action={
        <Btn onClick={() => setFilter(filter === "pending" ? "all" : "pending")} tone="outline">
          {filter === "pending" ? "Show all" : "Pending only"}
        </Btn>
      }
      title={`KYC submissions (${rows.length})`}
    >
      <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
      {rows.length > 0 && (
        <div className="ee-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:rounded-2xl sm:border sm:border-line/80 sm:px-0">
          <table className="w-full min-w-[720px] border-collapse">
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                <Th>Applicant</Th>
                <Th>Document</Th>
                <Th>Status</Th>
                <Th>Decision</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((submission) => (
                <tr className="border-b border-line/70 last:border-0" key={submission.id}>
                  <Td>
                    <span className="block font-semibold">{submission.userName}</span>
                    <span className="block text-[11px] text-muted">
                      {statusLabel(submission.userRole)} · {dateLabel(submission.submittedAt)}
                    </span>
                  </Td>
                  <Td>
                    <span className="block">{ID_TYPE_LABELS[submission.idType] ?? submission.idType}</span>
                    <a className="text-[11.5px] font-semibold text-primary underline" href={submission.documentUrl} rel="noreferrer noopener" target="_blank">
                      Open document
                    </a>
                  </Td>
                  <Td>
                    <Badge tone={KYC_TONES[submission.status] ?? "grey"}>{submission.status}</Badge>
                  </Td>
                  <Td>
                    {submission.status === "pending" ? (
                      <div className="space-y-1.5">
                        <label className="sr-only" htmlFor={`kyc-note-${submission.id}`}>
                          Reviewer note
                        </label>
                        <input
                          className={`${inputCls} h-9 w-44`}
                          id={`kyc-note-${submission.id}`}
                          onChange={(event) => setNotes({ ...notes, [submission.id]: event.target.value })}
                          placeholder="Note (optional)"
                          value={notes[submission.id] ?? ""}
                        />
                        <div className="flex flex-wrap gap-1.5">
                          <Btn disabled={busy === submission.id} onClick={() => review(submission, "verified")}>
                            Verify
                          </Btn>
                          <Btn disabled={busy === submission.id} onClick={() => review(submission, "rejected")} tone="outline">
                            Reject
                          </Btn>
                        </div>
                      </div>
                    ) : (
                      <span className="text-[11.5px] text-muted">
                        {submission.reviewedAt ? dateLabel(submission.reviewedAt) : "—"}
                        {submission.notes ? ` · ${submission.notes}` : ""}
                      </span>
                    )}
                  </Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelFrame>
  )
}

/* --------------------------------- security -------------------------------- */

interface AuditResponse {
  logs: AuditLog[]
  chain: { valid: boolean; checked: number; brokenAtId: string | null }
}

export function AuditPanel({ compact = false }: { compact?: boolean }) {
  const { data, loading, error, reload } = useApi<AuditResponse>("/api/audit")
  const logs = compact ? (data?.logs ?? []).slice(0, 8) : data?.logs ?? []
  return (
    <PanelFrame
      action={
        data ? (
          <Badge tone={data.chain.valid ? "green" : "red"}>
            {data.chain.valid ? `Audit chain intact · ${data.chain.checked} entries` : `Chain broken at ${data.chain.brokenAtId}`}
          </Badge>
        ) : null
      }
      icon={<FileSignature className="h-4 w-4" />}
      title="Audit trail"
    >
      <StateRow loading={loading && !data} error={error} empty={!loading && logs.length === 0} onRetry={reload} />
      {logs.length > 0 && (
        <ul className="divide-y divide-line">
          {logs.map((log) => (
            <li className="flex flex-wrap items-center justify-between gap-2 py-2" key={log.id}>
              <span className="min-w-0">
                <span className="block text-[12px] font-semibold text-foreground">{log.action}</span>
                <span className="block text-[11.5px] text-muted">
                  {log.target} · {log.actorName || "System"}
                </span>
              </span>
              <span className="text-[11px] text-muted">{dateLabel(log.createdAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </PanelFrame>
  )
}

export function SecurityPanel({ showAudit = false }: { showAudit?: boolean }) {
  const { data, loading, error, reload } = useApi<{ enabled: boolean; recoveryCodesRemaining: number }>("/api/auth/mfa")
  const [enroll, setEnroll] = useState<{ secret: string; otpauthUrl: string } | null>(null)
  const [code, setCode] = useState("")
  const [disableCode, setDisableCode] = useState("")
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null)
  const [busy, setBusy] = useState(false)

  const enabled = Boolean(data?.enabled)

  const startEnroll = async () => {
    setBusy(true)
    try {
      const result = await apiAction<{ secret: string; otpauthUrl: string }>("/api/auth/mfa", "POST")
      setEnroll(result)
      setRecoveryCodes(null)
      setCode("")
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const confirmEnroll = async () => {
    setBusy(true)
    try {
      const result = await apiAction<{ recoveryCodes: string[] }>("/api/auth/mfa", "PUT", { code })
      setRecoveryCodes(result.recoveryCodes)
      setEnroll(null)
      setCode("")
      toast.success("Two-factor authentication enabled.")
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  const disable = async () => {
    setBusy(true)
    try {
      await apiAction("/api/auth/mfa", "DELETE", { code: disableCode })
      toast.success("Two-factor authentication disabled.")
      setDisableCode("")
      setRecoveryCodes(null)
      reload()
    } catch (err) {
      toast.error(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Two-factor auth" value={enabled ? "Enabled" : "Off"} hint="Authenticator app (TOTP)" />
        <StatCard label="Recovery codes left" value={enabled ? data?.recoveryCodesRemaining ?? 0 : "—"} />
        <StatCard label="Session" value="HttpOnly cookie" hint="30-day session, revocable on sign-out" />
      </div>

      <PanelFrame title="Two-factor authentication">
        <StateRow loading={loading && !data} error={error} onRetry={reload} />

        {recoveryCodes && recoveryCodes.length > 0 && (
          <div className="mb-3 rounded-2xl border border-gold/25 bg-goldsoft/70 p-3.5">
            <p className="text-[12.5px] font-bold text-golddeep">Save these recovery codes now — they are shown once.</p>
            <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-[12px] text-foreground sm:grid-cols-3">
              {recoveryCodes.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {enabled ? (
          <div className="space-y-2">
            <p className="text-[12.5px] text-muted">
              Two-factor authentication is protecting your account. Enter a current authenticator or recovery code to turn it off.
            </p>
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-48">
                <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="mfa-disable-code">
                  Current code
                </label>
                <input
                  autoComplete="one-time-code"
                  className={inputCls}
                  id="mfa-disable-code"
                  inputMode="numeric"
                  onChange={(event) => setDisableCode(event.target.value)}
                  placeholder="123456"
                  value={disableCode}
                />
              </div>
              <Btn disabled={busy || !disableCode.trim()} onClick={disable} tone="danger">
                Disable 2FA
              </Btn>
            </div>
          </div>
        ) : enroll ? (
          <div className="space-y-2">
            <p className="text-[12.5px] text-muted">
              Add this key to your authenticator app (Google Authenticator, Authy, 1Password), then enter the 6-digit code it shows.
            </p>
            <div className="rounded-2xl border border-line/80 bg-surface/60 p-3.5 text-[12px]">
              <p className="font-semibold text-foreground">Setup key</p>
              <p className="mt-1 break-all font-mono text-[13px] text-primary">{enroll.secret}</p>
              <p className="mt-2 break-all text-[11px] text-muted">{enroll.otpauthUrl}</p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <div className="w-48">
                <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="mfa-confirm-code">
                  Verification code
                </label>
                <input
                  autoComplete="one-time-code"
                  className={inputCls}
                  id="mfa-confirm-code"
                  inputMode="numeric"
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="123456"
                  value={code}
                />
              </div>
              <Btn disabled={busy || !code.trim()} onClick={confirmEnroll}>
                Confirm and enable
              </Btn>
              <Btn disabled={busy} onClick={() => setEnroll(null)} tone="outline">
                Cancel
              </Btn>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-3">
            <Btn disabled={busy} onClick={startEnroll}>
              Enable two-factor authentication
            </Btn>
            <span className="text-[12px] text-muted">Recommended for owners, agents and moderators.</span>
          </div>
        )}
      </PanelFrame>

      <PanelFrame title="Password & sessions">
        <p className="text-[12.5px] leading-6 text-muted">
          Passwords are stored as scrypt hashes and never leave the server. Sessions use a signed, HttpOnly cookie that is cleared on sign-out.
          Need a new password? Request a one-time reset link from the sign-in screen.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link className="ee-btn ee-btn-ghost px-4 text-[12px]" href="/forgot-password">
            Send password reset link
          </Link>
          <Link className="ee-btn ee-btn-ghost px-4 text-[12px]" href="/settings">
            Notification preferences
          </Link>
        </div>
      </PanelFrame>

      {showAudit && <AuditPanel />}
    </div>
  )
}

/* -------------------------------- directory -------------------------------- */

interface DirectoryUser extends User {
  mfaEnabled: boolean
}

export function PeoplePanel({ role }: { role: User["role"] }) {
  const { data, loading, error, reload } = useApi<{ users: DirectoryUser[]; counts: Record<string, number> }>(
    `/api/admin/users?role=${role}`,
  )
  const [query, setQuery] = useState("")

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    const users = data?.users ?? []
    if (!term) return users
    return users.filter((user) => `${user.name} ${user.email} ${user.phone ?? ""} ${user.agency ?? ""}`.toLowerCase().includes(term))
  }, [data, query])

  const users = data?.users ?? []

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Accounts" value={users.length} />
        <StatCard label="KYC verified" value={users.filter((user) => user.kycStatus === "verified").length} />
        <StatCard label="Two-factor on" value={users.filter((user) => user.mfaEnabled).length} />
      </div>

      <PanelFrame title={`Accounts (${rows.length})`}>
        <div className="mb-3">
          <label className="mb-1.5 block text-[11.5px] font-semibold text-muted" htmlFor="people-search">
            Search accounts
          </label>
          <input
            className={`${inputCls} max-w-sm`}
            id="people-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, email, phone or agency"
            type="search"
            value={query}
          />
        </div>
        <StateRow loading={loading && !data} error={error} empty={!loading && rows.length === 0} onRetry={reload} />
        {rows.length > 0 && (
          <div className="ee-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:rounded-2xl sm:border sm:border-line/80 sm:px-0">
            <table className="w-full min-w-[720px] border-collapse">
              <thead className="bg-surface/60">
                <tr className="border-b border-line">
                  <Th>Account</Th>
                  <Th>Contact</Th>
                  <Th>Agency</Th>
                  <Th>KYC</Th>
                  <Th>Security</Th>
                  <Th>Joined</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((user) => (
                  <tr className="border-b border-line/70 last:border-0" key={user.id}>
                    <Td>
                      <span className="block font-semibold">{user.name}</span>
                      <span className="block text-[11px] text-muted">{statusLabel(user.role)}</span>
                    </Td>
                    <Td>
                      <span className="block">{user.email}</span>
                      <span className="block text-[11px] text-muted">{user.phone || "—"}</span>
                    </Td>
                    <Td>{user.agency || "—"}</Td>
                    <Td>
                      <Badge tone={KYC_TONES[user.kycStatus] ?? "grey"}>{user.kycStatus}</Badge>
                    </Td>
                    <Td>
                      <div className="flex flex-wrap gap-1">
                        {user.isVerified && <Badge tone="green">Verified</Badge>}
                        {user.mfaEnabled && <Badge tone="blue">2FA</Badge>}
                        {!user.isVerified && !user.mfaEnabled && <span className="text-[11.5px] text-muted">—</span>}
                      </div>
                    </Td>
                    <Td>{dateLabel(user.createdAt)}</Td>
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

export function AgenciesPanel() {
  const { data, loading, error, reload } = useApi<{ users: DirectoryUser[] }>("/api/admin/users?role=agent")

  const groups = useMemo(() => {
    const map = new Map<string, { agency: string; agents: DirectoryUser[] }>()
    for (const user of data?.users ?? []) {
      const key = user.agency?.trim() || "Independent agents"
      const bucket = map.get(key) ?? { agency: key, agents: [] }
      bucket.agents.push(user)
      map.set(key, bucket)
    }
    return [...map.values()].sort((a, b) => b.agents.length - a.agents.length)
  }, [data])

  return (
    <PanelFrame title={`Agencies (${groups.length})`}>
      <StateRow loading={loading && !data} error={error} empty={!loading && groups.length === 0} onRetry={reload} />
      {groups.length > 0 && (
        <div className="ee-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:rounded-2xl sm:border sm:border-line/80 sm:px-0">
          <table className="w-full min-w-[600px] border-collapse">
            <thead className="bg-surface/60">
              <tr className="border-b border-line">
                <Th>Agency</Th>
                <Th>Agents</Th>
                <Th>KYC verified</Th>
                <Th>Two-factor on</Th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr className="border-b border-line/70 last:border-0" key={group.agency}>
                  <Td>
                    <span className="font-semibold">{group.agency}</span>
                  </Td>
                  <Td>{group.agents.length}</Td>
                  <Td>{group.agents.filter((agent) => agent.kycStatus === "verified").length}</Td>
                  <Td>{group.agents.filter((agent) => agent.mfaEnabled).length}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PanelFrame>
  )
}

/* -------------------------------- overviews -------------------------------- */

const heroGhostCls =
  "ee-btn border border-cream/20 bg-cream/[0.08] px-5 text-[12.5px] font-bold text-cream backdrop-blur transition hover:bg-cream/[0.16]"

function HeroAside({ items }: { items: Array<{ label: string; value: React.ReactNode }> }) {
  return (
    <div className="w-full rounded-2xl border border-cream/15 bg-cream/[0.08] p-4 backdrop-blur-md sm:min-w-[220px]">
      <LiveBadge />
      <dl className="mt-3.5 space-y-2.5">
        {items.map((item) => (
          <div className="flex items-baseline justify-between gap-4" key={item.label}>
            <dt className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream/60">{item.label}</dt>
            <dd className="tnum text-right font-display text-[14px] font-bold text-cream">{item.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

function QuickLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            className="group flex items-center justify-between gap-3 rounded-2xl border border-line/80 bg-surface/40 px-4 py-3 text-[12.5px] font-bold text-foreground transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:bg-card hover:shadow-soft"
            href={link.href}
          >
            <span className="truncate">{link.label}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
            />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function OwnerOverviewPanel() {
  const properties = useApi<{ properties: Property[] }>("/api/properties?mine=1")
  const inquiries = useApi<{ inquiries: Inquiry[] }>("/api/inquiries")
  const appointments = useApi<{ appointments: Appointment[] }>("/api/appointments")
  const offers = useApi<{ offers: Offer[] }>("/api/offers")
  const me = useApi<MeShape>("/api/auth/me")

  const listings = properties.data?.properties ?? []
  const openOffers = (offers.data?.offers ?? []).filter((offer) => offer.status === "submitted" || offer.status === "countered")
  const newInquiries = (inquiries.data?.inquiries ?? []).filter((item) => item.status === "new")
  const pendingViewings = (appointments.data?.appointments ?? []).filter((item) => item.status === "pending")
  const needsCheck = listings.filter((property) => {
    if (property.status !== "published" || !property.proofOfLifeDueAt) return false
    return new Date(property.proofOfLifeDueAt).getTime() <= Date.now() + 3 * 86_400_000
  })

  const loading = properties.loading && !properties.data
  const firstName = me.data?.user?.name?.split(" ")[0]
  const published = listings.filter((p) => p.status === "published").length
  const awaitingReview = listings.filter((p) => p.status === "pending_review").length

  return (
    <div className="space-y-5">
      <OverviewHero
        actions={
          <>
            <Link className="ee-btn ee-btn-gold px-5 text-[12.5px]" href="/owner/add-property">
              <Plus aria-hidden="true" className="h-4 w-4" /> Add a property
            </Link>
            <Link className={heroGhostCls} href="/owner/properties">
              <Building2 aria-hidden="true" className="h-4 w-4" /> Manage listings
            </Link>
          </>
        }
        aside={
          <HeroAside
            items={[
              { label: "Published", value: published },
              { label: "In review", value: awaitingReview },
              { label: "KYC", value: statusLabel(me.data?.user?.kycStatus ?? "none") },
            ]}
          />
        }
        description="Listings, inquiries, negotiation and viewings sync live from your EthioEstate portfolio."
        eyebrow="Portfolio overview"
        title={firstName ? `Welcome back, ${firstName}` : "Your portfolio, live"}
      />
      <StateRow loading={loading} error={properties.error} onRetry={properties.reload} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard hint={`${published} published`} icon={<Building2 className="h-[18px] w-[18px]" />} label="Listings" value={listings.length} />
        <StatCard icon={<MessageSquare className="h-[18px] w-[18px]" />} label="New inquiries" tone="blue" value={newInquiries.length} />
        <StatCard hint="Submitted or countered" icon={<FileSignature className="h-[18px] w-[18px]" />} label="Open offers" tone="gold" value={openOffers.length} />
        <StatCard icon={<CalendarDays className="h-[18px] w-[18px]" />} label="Pending viewings" tone="blue" value={pendingViewings.length} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PanelFrame icon={<Sparkles className="h-4 w-4" />} title="Needs your attention">
          {needsCheck.length === 0 && listings.filter((p) => p.status === "pending_review").length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">Nothing needs a confirmation or review right now.</p>
          ) : (
            <ul className="divide-y divide-line">
              {listings
                .filter((p) => p.status === "pending_review" || needsCheck.some((item) => item.id === p.id))
                .slice(0, 6)
                .map((property) => (
                  <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={property.id}>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold">{property.title}</span>
                      <span className="block text-[11px] text-muted">
                        {property.status === "pending_review"
                          ? "Waiting for moderation"
                          : property.proofOfLifeDueAt
                            ? `Availability check due ${dateLabel(property.proofOfLifeDueAt)}`
                            : "Availability check due"}
                      </span>
                    </span>
                    <Link className="text-[12px] font-bold text-primary underline" href={`/owner/properties/${property.id}`}>
                      Review
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </PanelFrame>

        <PanelFrame icon={<MessageSquare className="h-4 w-4" />} title="Latest inquiries">
          {newInquiries.length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No new inquiries yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {newInquiries.slice(0, 5).map((inquiry) => (
                <li className="py-2.5" key={inquiry.id}>
                  <span className="block text-[12.5px] font-semibold">
                    {inquiry.userName} · {inquiry.propertyTitle}
                  </span>
                  <span className="block text-[11.5px] text-muted">
                    {inquiry.message} · {dateLabel(inquiry.createdAt)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </PanelFrame>
      </div>

      <PanelFrame icon={<LayoutDashboard className="h-4 w-4" />} title="Jump back in">
        <QuickLinks
          links={[
            { href: "/owner/properties", label: "Property management" },
            { href: "/owner/add-property", label: "Add property" },
            { href: "/owner/finance/offers", label: "Offers & negotiation" },
            { href: "/owner/approvals", label: "Agent approvals" },
            { href: "/owner/finance/leases", label: "Leases & rent" },
            { href: "/owner/verification", label: "KYC & verification" },
          ]}
        />
        {me.data?.user && (
          <p className="mt-3 text-[11.5px] text-muted">
            Signed in as {me.data.user.name} ({statusLabel(me.data.user.role)}) · KYC {me.data.user.kycStatus ?? "none"}
          </p>
        )}
      </PanelFrame>
    </div>
  )
}

export function WorkspaceOverviewPanel({ kind }: { kind: "agent" | "agency" }) {
  const properties = useApi<{ properties: Property[] }>("/api/properties?mine=1")
  const applications = useApi<{ applications: Array<{ id: string; status: string; targetName: string; createdAt: string }> }>(
    "/api/agents/applications",
  )
  const leads = useApi<{ leads: Lead[] }>("/api/leads")
  const offers = useApi<{ offers: Offer[] }>("/api/offers")
  const appointments = useApi<{ appointments: Appointment[] }>("/api/appointments")
  const wallet = useApi<{ wallet: { balanceEtb: number; pendingEtb: number } }>("/api/wallet")

  const listings = properties.data?.properties ?? []
  const apps = applications.data?.applications ?? []
  const allLeads = leads.data?.leads ?? []
  const openLeads = allLeads.filter((lead) => !["closed_won", "closed_lost"].includes(lead.stage))
  const openOffers = (offers.data?.offers ?? []).filter((offer) => offer.status === "submitted" || offer.status === "countered")
  const upcoming = (appointments.data?.appointments ?? []).filter((item) => item.status === "pending" || item.status === "confirmed")
  const me = useApi<MeShape>("/api/auth/me")
  const firstName = me.data?.user?.name?.split(" ")[0]
  const published = listings.filter((p) => p.status === "published").length
  const pendingApps = apps.filter((a) => a.status === "pending").length

  return (
    <div className="space-y-5">
      <OverviewHero
        actions={
          <>
            <Link className="ee-btn ee-btn-gold px-5 text-[12.5px]" href={kind === "agency" ? "/agency/properties" : "/agent/properties"}>
              <Building2 aria-hidden="true" className="h-4 w-4" /> {kind === "agency" ? "Agency listings" : "My listings"}
            </Link>
            <Link className={heroGhostCls} href={kind === "agency" ? "/agency/leads" : "/agent/leads"}>
              <TrendingUp aria-hidden="true" className="h-4 w-4" /> Leads pipeline
            </Link>
          </>
        }
        aside={
          <HeroAside
            items={[
              { label: "Published", value: published },
              { label: "Open leads", value: openLeads.length },
              { label: "Wallet", value: etb(wallet.data?.wallet.balanceEtb ?? 0) },
            ]}
          />
        }
        description="Your listings, lead pipeline, viewings and wallet update in real time as clients move."
        eyebrow={kind === "agency" ? "Agency overview" : "Agent overview"}
        title={firstName ? `Welcome back, ${firstName}` : "Your desk, live"}
      />
      <StateRow loading={properties.loading && !properties.data} error={properties.error} onRetry={properties.reload} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard hint={`${published} published`} icon={<Building2 className="h-[18px] w-[18px]" />} label="My listings" value={listings.length} />
        <StatCard icon={<UserCheck className="h-[18px] w-[18px]" />} label="Applications pending" tone="gold" value={pendingApps} />
        <StatCard hint={`${allLeads.length} total`} icon={<TrendingUp className="h-[18px] w-[18px]" />} label="Open leads" tone="blue" value={openLeads.length} />
        <StatCard icon={<FileSignature className="h-[18px] w-[18px]" />} label="Open offers" tone="gold" value={openOffers.length} />
        <StatCard icon={<CalendarDays className="h-[18px] w-[18px]" />} label="Viewings booked" tone="blue" value={upcoming.length} />
        <StatCard
          hint={`${etb(wallet.data?.wallet.pendingEtb ?? 0)} pending`}
          icon={<Wallet className="h-[18px] w-[18px]" />}
          label="Wallet balance"
          value={etb(wallet.data?.wallet.balanceEtb ?? 0)}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PanelFrame icon={<TrendingUp className="h-4 w-4" />} title="Pipeline by stage">
          {openLeads.length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No open leads yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {["new", "contacted", "qualified", "viewing", "negotiation"].map((stage) => {
                const bucket = openLeads.filter((lead) => lead.stage === stage)
                return (
                  <li className="flex items-center justify-between gap-2 py-2" key={stage}>
                    <span className="text-[12.5px] font-semibold">{statusLabel(stage)}</span>
                    <Badge tone={bucket.length ? "blue" : "grey"}>{bucket.length}</Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </PanelFrame>
        <PanelFrame icon={<UserCheck className="h-4 w-4" />} title="Pending representation requests">
          {apps.filter((a) => a.status === "pending").length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No requests awaiting a decision.</p>
          ) : (
            <ul className="divide-y divide-line">
              {apps
                .filter((a) => a.status === "pending")
                .slice(0, 5)
                .map((application) => (
                  <li className="flex items-center justify-between gap-2 py-2" key={application.id}>
                    <span className="text-[12.5px] font-semibold">{application.targetName}</span>
                    <span className="text-[11px] text-muted">{dateLabel(application.createdAt)}</span>
                  </li>
                ))}
            </ul>
          )}
        </PanelFrame>
      </div>

      <PanelFrame icon={<LayoutDashboard className="h-4 w-4" />} title="Jump back in">
        <QuickLinks
          links={
            kind === "agency"
              ? [
                  { href: "/agency/properties", label: "Agency listings" },
                  { href: "/agency/agents", label: "Agents & network" },
                  { href: "/agency/leads", label: "Leads" },
                  { href: "/agency/reports", label: "Reports" },
                ]
              : [
                  { href: "/agent/properties", label: "My listings" },
                  { href: "/agent/leads", label: "Leads pipeline" },
                  { href: "/agent/applications", label: "Representation requests" },
                  { href: "/agent/collaborations", label: "Collaborations" },
                  { href: "/agent/offers", label: "Offers" },
                  { href: "/agent/viewings", label: "Viewings" },
                  { href: "/agent/finance", label: "Finance" },
                ]
          }
        />
      </PanelFrame>
    </div>
  )
}

export function CustomerOverviewPanel() {
  const favorites = useApi<{ favorites: string[] }>("/api/favorites")
  const offers = useApi<{ offers: Offer[] }>("/api/offers")
  const appointments = useApi<{ appointments: Appointment[] }>("/api/appointments")
  const notifications = useApi<{ notifications: Notification[] }>("/api/notifications")
  const wallet = useApi<{ wallet: { balanceEtb: number; pendingEtb: number } }>("/api/wallet")
  const me = useApi<MeShape>("/api/auth/me")

  const myOffers = offers.data?.offers ?? []
  const myViewings = appointments.data?.appointments ?? []
  const unread = (notifications.data?.notifications ?? []).filter((item) => !item.read)
  const firstName = me.data?.user?.name?.split(" ")[0]
  const savedCount = favorites.data?.favorites.length ?? 0

  return (
    <div className="space-y-5">
      <OverviewHero
        actions={
          <>
            <Link className="ee-btn ee-btn-gold px-5 text-[12.5px]" href="/search">
              <Search aria-hidden="true" className="h-4 w-4" /> Browse listings
            </Link>
            <Link className={heroGhostCls} href="/customer/favorites">
              <Heart aria-hidden="true" className="h-4 w-4" /> Saved homes
            </Link>
          </>
        }
        aside={
          <HeroAside
            items={[
              { label: "Saved homes", value: savedCount },
              { label: "Unread", value: unread.length },
              { label: "KYC", value: statusLabel(me.data?.user?.kycStatus ?? "none") },
            ]}
          />
        }
        description="Saved homes, offers, viewings and payments stay in sync from your buyer account."
        eyebrow="Account overview"
        title={firstName ? `Welcome back, ${firstName}` : "Your next address, in motion"}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard icon={<Heart className="h-[18px] w-[18px]" />} label="Saved homes" tone="gold" value={savedCount} />
        <StatCard
          hint={`${myOffers.filter((o) => o.status === "submitted" || o.status === "countered").length} open`}
          icon={<FileSignature className="h-[18px] w-[18px]" />}
          label="Offers"
          value={myOffers.length}
        />
        <StatCard
          hint={`${myViewings.filter((a) => a.status === "pending").length} awaiting confirmation`}
          icon={<CalendarDays className="h-[18px] w-[18px]" />}
          label="Viewings"
          tone="blue"
          value={myViewings.length}
        />
        <StatCard icon={<Bell className="h-[18px] w-[18px]" />} label="Unread notifications" tone="red" value={unread.length} />
        <StatCard icon={<Wallet className="h-[18px] w-[18px]" />} label="Wallet balance" value={etb(wallet.data?.wallet.balanceEtb ?? 0)} />
        <StatCard
          icon={<BadgeCheck className="h-[18px] w-[18px]" />}
          label="KYC status"
          tone="blue"
          value={statusLabel(me.data?.user?.kycStatus ?? "none")}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PanelFrame icon={<FileSignature className="h-4 w-4" />} title="My offers">
          {myOffers.length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No offers yet — browse listings and make your first offer.</p>
          ) : (
            <ul className="divide-y divide-line">
              {myOffers.slice(0, 5).map((offer) => (
                <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={offer.id}>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold">{offer.propertyTitle}</span>
                    <span className="block text-[11px] text-muted">
                      {etb(offer.amountEtb)}
                      {offer.counterAmountEtb ? ` · counter ${etb(offer.counterAmountEtb)}` : ""} · {dateLabel(offer.createdAt)}
                    </span>
                  </span>
                  <Badge tone={offer.status === "accepted" ? "green" : offer.status === "countered" ? "gold" : offer.status === "declined" ? "red" : "blue"}>
                    {offer.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </PanelFrame>
        <PanelFrame icon={<CalendarDays className="h-4 w-4" />} title="Upcoming viewings">
          {myViewings.length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No viewings booked yet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {myViewings
                .filter((item) => item.status === "pending" || item.status === "confirmed")
                .slice(0, 5)
                .map((appointment) => (
                  <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={appointment.id}>
                    <span className="min-w-0">
                      <span className="block text-[12.5px] font-semibold">{appointment.propertyTitle}</span>
                      <span className="block text-[11px] text-muted">
                        {dateLabel(appointment.date)} · {appointment.timeSlot}
                      </span>
                    </span>
                    <Badge tone={appointment.status === "confirmed" ? "green" : "gold"}>{appointment.status}</Badge>
                  </li>
                ))}
            </ul>
          )}
        </PanelFrame>
      </div>

      <PanelFrame icon={<LayoutDashboard className="h-4 w-4" />} title="Jump back in">
        <QuickLinks
          links={[
            { href: "/customer/favorites", label: "Favorites" },
            { href: "/customer/offers", label: "My offers" },
            { href: "/customer/viewings", label: "Viewings" },
            { href: "/customer/reservations", label: "Reservations" },
            { href: "/customer/contracts", label: "Contracts" },
            { href: "/customer/notifications", label: "Notifications" },
            { href: "/customer/transactions", label: "Transactions" },
          ]}
        />
      </PanelFrame>
    </div>
  )
}

export function TenantOverviewPanel() {
  const wallet = useApi<{ wallet: { balanceEtb: number; pendingEtb: number } }>("/api/wallet")
  const notifications = useApi<{ notifications: Notification[] }>("/api/notifications")
  const payments = useApi<{ payments: Array<{ id: string; amountEtb?: number; dueDate?: string; status?: string }> }>("/api/leases/payments")

  const unread = (notifications.data?.notifications ?? []).filter((item) => !item.read).length
  const allPayments = payments.data?.payments ?? []
  const due = allPayments.filter((payment) => payment.status && payment.status !== "paid")
  const me = useApi<MeShape>("/api/auth/me")
  const firstName = me.data?.user?.name?.split(" ")[0]

  return (
    <div className="space-y-5">
      <OverviewHero
        actions={
          <>
            <Link className="ee-btn ee-btn-gold px-5 text-[12.5px]" href="/tenant/payments">
              <CreditCard aria-hidden="true" className="h-4 w-4" /> Rent payments
            </Link>
            <Link className={heroGhostCls} href="/tenant/lease">
              <FileSignature aria-hidden="true" className="h-4 w-4" /> My lease
            </Link>
          </>
        }
        aside={
          <HeroAside
            items={[
              { label: "Wallet", value: etb(wallet.data?.wallet.balanceEtb ?? 0) },
              { label: "Due", value: due.length },
              { label: "Unread", value: unread },
            ]}
          />
        }
        description="Rent schedule, payments and lease documents in one calm, live view of your tenancy."
        eyebrow="Tenancy overview"
        title={firstName ? `Welcome back, ${firstName}` : "Your tenancy, live"}
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<Wallet className="h-[18px] w-[18px]" />} label="Wallet balance" value={etb(wallet.data?.wallet.balanceEtb ?? 0)} />
        <StatCard icon={<CalendarDays className="h-[18px] w-[18px]" />} label="Rent payments" tone="blue" value={allPayments.length} />
        <StatCard icon={<CreditCard className="h-[18px] w-[18px]" />} label="Payments due" tone="gold" value={due.length} />
        <StatCard icon={<Bell className="h-[18px] w-[18px]" />} label="Unread notifications" tone="grey" value={unread} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <PanelFrame icon={<CreditCard className="h-4 w-4" />} title="Rent payments due">
          {due.length === 0 ? (
            <p className="py-2 text-[12.5px] text-muted">No outstanding rent payments.</p>
          ) : (
            <ul className="divide-y divide-line">
              {due.slice(0, 6).map((payment) => (
                <li className="flex flex-wrap items-center justify-between gap-2 py-2.5" key={payment.id}>
                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold">{etb(payment.amountEtb ?? 0)}</span>
                    <span className="block text-[11px] text-muted">{payment.dueDate ? `Due ${dateLabel(payment.dueDate)}` : "Due date pending"}</span>
                  </span>
                  <Badge tone="gold">{payment.status ?? "due"}</Badge>
                </li>
              ))}
            </ul>
          )}
        </PanelFrame>
        <PanelFrame icon={<LayoutDashboard className="h-4 w-4" />} title="Jump back in">
          <QuickLinks
            links={[
              { href: "/tenant/lease", label: "My lease" },
              { href: "/tenant/payments", label: "Rent payments" },
              { href: "/tenant/messages", label: "Messages" },
              { href: "/tenant/settings", label: "Settings" },
            ]}
          />
        </PanelFrame>
      </div>
    </div>
  )
}

export function AdminOverviewPanel() {
  const users = useApi<{ counts: Record<string, number> }>("/api/admin/users")
  const pending = useApi<{ properties: Property[] }>("/api/properties?status=pending_review")
  const kyc = useApi<{ submissions: KycSubmission[] }>("/api/kyc")
  const offers = useApi<{ offers: Offer[] }>("/api/offers")
  const appointments = useApi<{ appointments: Appointment[] }>("/api/appointments")

  const counts = users.data?.counts ?? {}
  const totalUsers = Object.values(counts).reduce((sum, value) => sum + value, 0)
  const kycPending = (kyc.data?.submissions ?? []).filter((item) => item.status === "pending").length
  const openOffers = (offers.data?.offers ?? []).filter((offer) => offer.status === "submitted" || offer.status === "countered").length
  const pendingViewings = (appointments.data?.appointments ?? []).filter((item) => item.status === "pending").length
  const me = useApi<MeShape>("/api/auth/me")
  const firstName = me.data?.user?.name?.split(" ")[0]
  const awaitingReview = pending.data?.properties.length ?? 0

  return (
    <div className="space-y-5">
      <OverviewHero
        actions={
          <>
            <Link className="ee-btn ee-btn-gold px-5 text-[12.5px]" href="/admin/moderation">
              <Sparkles aria-hidden="true" className="h-4 w-4" /> Moderation queue
            </Link>
            <Link className={heroGhostCls} href="/admin/security">
              <ShieldCheck aria-hidden="true" className="h-4 w-4" /> Security &amp; audit
            </Link>
          </>
        }
        aside={
          <HeroAside
            items={[
              { label: "Accounts", value: totalUsers },
              { label: "In review", value: awaitingReview },
              { label: "KYC pending", value: kycPending },
            ]}
          />
        }
        description="Moderation, KYC approvals, listings and platform health across EthioEstate — read live."
        eyebrow="Platform overview"
        title={firstName ? `Welcome back, ${firstName}` : "Platform command centre"}
      />
      <StateRow loading={users.loading && !users.data} error={users.error} onRetry={users.reload} />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          hint={`${counts.agent ?? 0} agents · ${counts.owner ?? 0} owners`}
          icon={<Users className="h-[18px] w-[18px]" />}
          label="Accounts"
          value={totalUsers}
        />
        <StatCard
          hint="Listings pending moderation"
          icon={<Building2 className="h-[18px] w-[18px]" />}
          label="Awaiting review"
          tone="gold"
          value={awaitingReview}
        />
        <StatCard icon={<BadgeCheck className="h-[18px] w-[18px]" />} label="KYC pending" tone="blue" value={kycPending} />
        <StatCard
          hint={`${pendingViewings} viewings pending`}
          icon={<FileSignature className="h-[18px] w-[18px]" />}
          label="Open offers"
          value={openOffers}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <PanelFrame icon={<Users className="h-4 w-4" />} title="Role distribution">
          <ul className="divide-y divide-line">
            {["buyer", "owner", "agent", "developer", "admin"].map((role) => (
              <li className="flex items-center justify-between gap-2 py-2" key={role}>
                <span className="text-[12.5px] font-semibold">{statusLabel(role)}</span>
                <Badge tone="blue">{counts[role] ?? 0}</Badge>
              </li>
            ))}
          </ul>
        </PanelFrame>
        <PanelFrame className="lg:col-span-2" icon={<LayoutDashboard className="h-4 w-4" />} title="Jump back in">
          <QuickLinks
            links={[
              { href: "/admin/moderation", label: "Moderation queue" },
              { href: "/admin/listings", label: "All listings" },
              { href: "/admin/approvals", label: "KYC & agent approvals" },
              { href: "/admin/offers", label: "Offers" },
              { href: "/admin/appointments", label: "Appointments" },
              { href: "/admin/leads", label: "Leads" },
              { href: "/admin/agencies", label: "Agencies" },
              { href: "/admin/security", label: "Security & audit" },
            ]}
          />
        </PanelFrame>
      </div>

      <AuditPanel compact />
    </div>
  )
}
