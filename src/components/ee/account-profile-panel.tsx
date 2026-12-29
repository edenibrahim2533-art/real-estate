"use client"

import { useEffect, useState } from "react"
import { KeyRound, Save, UserRound } from "lucide-react"
import { toast } from "sonner"
import { useApi } from "@/components/live/core"
import { PushToggle } from "@/components/ee/push-toggle"
import { Panel, Pill } from "@/components/ee/ui"

interface MeUser {
  id: string
  name: string
  email: string
  phone?: string | null
  role: string
  isVerified: boolean
  kycStatus: string
  agency?: string | null
  accountType?: "individual" | "company"
  companyName?: string | null
  createdAt: string
}

const ROLE_LABEL: Record<string, string> = {
  buyer: "Customer",
  owner: "Property owner",
  agent: "Agent",
  developer: "Developer",
  admin: "Administrator",
}

export function AccountProfilePanel() {
  const { data, loading, reload } = useApi<{ user: MeUser | null }>("/api/auth/me")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [companyName, setCompanyName] = useState("")
  const [savingProfile, setSavingProfile] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [savingPassword, setSavingPassword] = useState(false)

  const me = data?.user ?? null

  useEffect(() => {
    if (!me) return
    setName(me.name)
    setPhone(me.phone ?? "")
    setCompanyName(me.companyName ?? "")
  }, [me])

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    setSavingProfile(true)
    try {
      const response = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(me?.accountType === "company" ? { name, phone, companyName } : { name, phone }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error ?? "Unable to save your profile.")
      toast.success("Profile updated.")
      reload()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save your profile.")
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (event: React.FormEvent) => {
    event.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error("The new passwords do not match.")
      return
    }
    setSavingPassword(true)
    try {
      const response = await fetch("/api/auth/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const body = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(body.error ?? "Unable to change your password.")
      toast.success(body.message ?? "Password updated.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to change your password.")
    } finally {
      setSavingPassword(false)
    }
  }

  const inputCls =
    "h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel icon={<UserRound className="h-4 w-4 text-primary" />} title="Your profile">
          {loading && !data ? (
            <p className="py-4 text-[12.5px] text-muted">Loading your account…</p>
          ) : me ? (
            <form className="space-y-3" onSubmit={saveProfile}>
              <div className="flex flex-wrap items-center gap-2">
                <Pill tone="green">{ROLE_LABEL[me.role] ?? me.role}</Pill>
                <Pill tone={me.kycStatus === "verified" ? "green" : "gold"}>
                  {me.kycStatus === "verified" ? "KYC verified" : `KYC ${me.kycStatus}`}
                </Pill>
                {me.agency && <Pill tone="grey">{me.agency}</Pill>}
                <Pill tone="grey">{me.accountType === "company" ? "Company account" : "Individual account"}</Pill>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Full name</span>
                <input className={inputCls} maxLength={80} onChange={(event) => setName(event.target.value)} required value={name} />
              </label>
              {me.accountType === "company" && (
                <label className="block">
                  <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Company name</span>
                  <input
                    className={inputCls}
                    maxLength={120}
                    onChange={(event) => setCompanyName(event.target.value)}
                    required
                    value={companyName}
                  />
                </label>
              )}
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Phone</span>
                <input
                  className={inputCls}
                  inputMode="tel"
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+251 911 234 567"
                  value={phone}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Email</span>
                <input className={inputCls} disabled readOnly value={me.email} />
              </label>
              <p className="text-[11.5px] text-muted">
                Member since {new Date(me.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}.
              </p>
              <button
                className="ee-btn ee-btn-primary h-10 px-4 text-[12px] font-bold disabled:opacity-60"
                disabled={savingProfile}
                type="submit"
              >
                <Save className="h-4 w-4" /> {savingProfile ? "Saving…" : "Save profile"}
              </button>
            </form>
          ) : (
            <p className="py-4 text-[12.5px] text-muted">Sign in to manage your profile.</p>
          )}
        </Panel>

        <Panel icon={<KeyRound className="h-4 w-4 text-primary" />} title="Change password">
          <form className="space-y-3" onSubmit={changePassword}>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Current password</span>
              <input
                autoComplete="current-password"
                className={inputCls}
                onChange={(event) => setCurrentPassword(event.target.value)}
                required
                type="password"
                value={currentPassword}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-foreground">New password</span>
              <input
                autoComplete="new-password"
                className={inputCls}
                minLength={8}
                onChange={(event) => setNewPassword(event.target.value)}
                required
                type="password"
                value={newPassword}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-foreground">Confirm new password</span>
              <input
                autoComplete="new-password"
                className={inputCls}
                minLength={8}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </label>
            <p className="text-[11.5px] leading-5 text-muted">
              At least 8 characters. Changing your password signs out your other devices; this session stays active.
            </p>
            <button
              className="ee-btn ee-btn-ghost h-10 px-4 text-[12px] font-bold text-primary disabled:opacity-60"
              disabled={savingPassword || !currentPassword || newPassword.length < 8}
              type="submit"
            >
              <KeyRound className="h-4 w-4" /> {savingPassword ? "Updating…" : "Update password"}
            </button>
          </form>
        </Panel>
      </div>
      <PushToggle />
    </div>
  )
}
