"use client"

import { useEffect, useState, type FormEvent } from "react"
import { CheckCircle2, Copy, Eye, EyeOff, KeyRound, Loader2, Lock, ShieldCheck, Trash2, Wallet } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Badge, Btn, PanelFrame, StateRow, Td, Th, apiAction, dateLabel, etb, inputCls, useApi } from "./core"

interface GatewayField {
  env: string
  label: string
  kind: "text" | "secret" | "url"
  help: string
  configured: boolean
  source: "vault" | "environment" | "missing"
  hint: string | null
  updatedAt: string | null
  updatedBy: string | null
  unreadable: boolean
}

interface GatewayProvider {
  id: string
  name: string
  configured: boolean
  /** Required API credentials are present, so hosted checkout can be started. */
  checkoutReady?: boolean
  missingEnv: string[]
  docs: string
  fields?: GatewayField[]
}

interface PaymentsResponse {
  providers: GatewayProvider[]
  vault?: { available: boolean; keyEnv: string }
  intents: Array<{ id: string; provider: string; reference: string; amountEtb: number; status: string; purpose?: string; createdAt: string }>
}

export function PaymentGatewayPanel() {
  const { data, loading, error, reload } = useApi<PaymentsResponse>("/api/payments")
  const providers = data?.providers ?? []
  const intents = data?.intents ?? []
  const vault = data?.vault
  const connected = providers.filter((provider) => provider.configured).length

  return (
    <div className="space-y-4">
      <PanelFrame
        action={data && providers.length > 0 ? <Badge className="normal-case" tone={connected > 0 ? "green" : "gold"}>{connected} of {providers.length} connected</Badge> : undefined}
        icon={<ShieldCheck className="h-4 w-4" />}
        title="Payment gateway credentials"
      >
        <StateRow loading={loading && !data} error={error} onRetry={reload} />
        {data && (
          <>
            {vault && <VaultStatus available={vault.available} keyEnv={vault.keyEnv} />}
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {providers.map((provider) => (
                <GatewayCard key={provider.id} onChanged={reload} provider={provider} vaultReady={Boolean(vault?.available)} />
              ))}
            </div>
            <p className="mt-4 text-[11.5px] leading-5 text-muted">
              Payment intents are idempotent by reference. Chapa intents initialize a hosted checkout and turn paid only after Chapa&apos;s verify endpoint confirms the amount, currency and key mode; webhook callbacks must carry a valid HMAC-SHA256 signature. A gateway stays blocked until every field below has a value, either stored in the vault or present as a project environment variable.
            </p>
          </>
        )}
      </PanelFrame>

      <PanelFrame icon={<Wallet className="h-4 w-4" />} title="Payment intents">
        <StateRow loading={loading && !data} error={error} empty={!loading && intents.length === 0} onRetry={reload} />
        {intents.length > 0 && (
          <div className="ee-scroll overflow-x-auto rounded-2xl border border-line/80 bg-card">
            <table className="w-full min-w-[520px] border-collapse">
              <thead className="bg-surface/60">
                <tr>
                  <Th>Reference</Th>
                  <Th>Provider</Th>
                  <Th>Purpose</Th>
                  <Th>Amount</Th>
                  <Th>Status</Th>
                  <Th>Created</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {intents.map((intent) => (
                  <tr key={intent.id}>
                    <Td className="font-mono text-[11.5px]">{intent.reference}</Td>
                    <Td className="capitalize">{intent.provider.replace("_", " ")}</Td>
                    <Td>{intent.purpose === "wallet_topup" ? "Wallet top-up" : "General"}</Td>
                    <Td>{etb(intent.amountEtb)}</Td>
                    <Td>
                      <Badge tone={intent.status === "paid" ? "green" : intent.status === "blocked" || intent.status === "failed" ? "red" : "gold"}>{intent.status}</Badge>
                    </Td>
                    <Td>{dateLabel(intent.createdAt)}</Td>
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

function VaultStatus({ available, keyEnv }: { available: boolean; keyEnv: string }) {
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-3xl border px-4 py-3.5 shadow-soft",
        available ? "border-ok/25 bg-oksoft/70" : "border-gold/30 bg-goldsoft/70"
      )}
    >
      <span
        aria-hidden="true"
        className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-card shadow-soft", available ? "text-ok" : "text-golddeep")}
      >
        {available ? <ShieldCheck className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
      </span>
      <div className="min-w-0">
        <p className="text-[12.5px] font-bold text-foreground">{available ? "Credential vault unlocked" : "Credential vault locked"}</p>
        {available ? (
          <p className="mt-0.5 text-[11.5px] leading-5 text-muted">
            Saved values are sealed with AES-256-GCM and decrypted only on the server when a payment starts or a webhook arrives. This page only ever shows a masked hint.
          </p>
        ) : (
          <p className="mt-0.5 text-[11.5px] leading-5 text-muted">
            Add{" "}
            <code className="rounded bg-card px-1.5 py-0.5 font-mono text-[11px] text-foreground">{keyEnv}</code>{" "}
            to the project environment (32 characters or more) to save credentials here. Environment variables set outside this page keep working in the meantime.
          </p>
        )}
      </div>
    </div>
  )
}

function GatewayCard({ provider, vaultReady, onChanged }: { provider: GatewayProvider; vaultReady: boolean; onChanged: () => void }) {
  const fields = provider.fields ?? []
  const formId = `gateway-form-${provider.id}`
  const [open, setOpen] = useState(false)
  const [values, setValues] = useState<Record<string, string>>({})
  const [revealed, setRevealed] = useState<Record<string, boolean>>({})
  const [error, setError] = useState("")
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmRemoveAll, setConfirmRemoveAll] = useState(false)

  const configuredCount = fields.filter((field) => field.configured).length
  const unreadableCount = fields.filter((field) => field.unreadable).length
  const vaultCount = fields.filter((field) => field.source === "vault").length
  const saving = busy === "save"

  const toggle = () => {
    setConfirmRemoveAll(false)
    setError("")
    setOpen((value) => !value)
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    const payload: Record<string, string> = {}
    for (const field of fields) {
      const raw = (values[field.env] ?? "").trim()
      if (raw) payload[field.env] = raw
    }
    if (Object.keys(payload).length === 0) {
      setError("Enter at least one credential before saving.")
      return
    }
    setBusy("save")
    try {
      await apiAction("/api/payments/credentials", "PUT", { provider: provider.id, values: payload })
      setValues({})
      setRevealed({})
      toast.success(`${provider.name} credentials saved`, { description: "Sealed in the credential vault." })
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save the credentials.")
    } finally {
      setBusy(null)
    }
  }

  async function handleRemove(env?: string) {
    setError("")
    setBusy(env ?? "all")
    try {
      await apiAction("/api/payments/credentials", "DELETE", env ? { provider: provider.id, env } : { provider: provider.id })
      setConfirmRemoveAll(false)
      if (env) setValues((current) => ({ ...current, [env]: "" }))
      toast.success(env ? "Stored credential removed" : `${provider.name} stored credentials removed`)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove the credential.")
    } finally {
      setBusy(null)
    }
  }

  const statusCopy = provider.configured
    ? "All credentials are in place. Checkout, intents and webhooks can be authenticated."
    : provider.checkoutReady
      ? "Hosted checkout is live. Add the webhook signing secret to accept signed callbacks."
      : unreadableCount > 0
        ? `${unreadableCount} stored credential${unreadableCount === 1 ? "" : "s"} cannot be decrypted with the current vault key.`
        : configuredCount > 0
          ? `${provider.missingEnv.length} credential${provider.missingEnv.length === 1 ? "" : "s"} still missing.`
          : "No credentials saved yet."

  return (
    <article className="ee-lift flex flex-col rounded-3xl border border-line/80 bg-card p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-brandsoft text-primary ring-1 ring-inset ring-primary/10">
            {provider.configured ? <CheckCircle2 className="h-5 w-5" /> : <Wallet className="h-5 w-5" />}
          </span>
          <div className="min-w-0">
            <h3 className="font-display text-[14px] font-bold text-foreground">{provider.name}</h3>
            <p className="mt-0.5 text-[11.5px] leading-5 text-muted">{provider.docs}</p>
          </div>
        </div>
        <Badge
          className="normal-case whitespace-nowrap"
          tone={provider.configured ? "green" : provider.checkoutReady || configuredCount > 0 ? "gold" : unreadableCount > 0 ? "red" : "grey"}
        >
          {provider.configured
            ? "live"
            : provider.checkoutReady
              ? "checkout live"
              : unreadableCount > 0
                ? "key mismatch"
                : fields.length > 0
                  ? `${configuredCount}/${fields.length} set`
                  : "not connected"}
        </Badge>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11.5px] leading-5 text-muted">{statusCopy}</p>
        <Btn ariaControls={formId} ariaExpanded={open} onClick={toggle} tone={open ? "outline" : "primary"}>
          <KeyRound className="h-3.5 w-3.5" />
          {open ? "Close setup" : configuredCount > 0 || vaultCount > 0 ? "Manage credentials" : "Set up credentials"}
        </Btn>
      </div>

      {open && fields.length > 0 && (
        <form className="mt-4 space-y-4 border-t border-line pt-4" id={formId} noValidate onSubmit={handleSave}>
          <fieldset className="space-y-4">
            <legend className="sr-only">{provider.name} credentials</legend>
            {fields.map((field) => {
              const inputId = `${provider.id}-${field.env}`
              const helpId = `${inputId}-help`
              const statusId = `${inputId}-status`
              const showValue = field.kind !== "secret" || Boolean(revealed[field.env])
              const placeholder = field.unreadable
                ? "Re-enter to replace the stored value"
                : field.configured
                  ? `Leave blank to keep the saved value`
                  : field.kind === "url"
                    ? "https://…"
                    : `Paste ${field.label}`
              return (
                <div key={field.env}>
                  <label className="block text-[12px] font-semibold text-foreground" htmlFor={inputId}>
                    {field.label}
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      aria-describedby={`${helpId} ${statusId}`}
                      autoComplete="off"
                      className={cn(inputCls, "font-mono text-[12px]", field.kind === "secret" && "pr-11")}
                      id={inputId}
                      inputMode={field.kind === "url" ? "url" : undefined}
                      onChange={(event) => setValues((current) => ({ ...current, [field.env]: event.target.value }))}
                      placeholder={placeholder}
                      spellCheck={false}
                      type={showValue ? "text" : "password"}
                      value={values[field.env] ?? ""}
                    />
                    {field.kind === "secret" && (
                      <button
                        aria-label={revealed[field.env] ? `Hide ${field.label}` : `Show ${field.label}`}
                        aria-pressed={Boolean(revealed[field.env])}
                        className="absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-surface hover:text-foreground"
                        onClick={() => setRevealed((current) => ({ ...current, [field.env]: !current[field.env] }))}
                        type="button"
                      >
                        {revealed[field.env] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] leading-4 text-muted" id={helpId}>
                    {field.help}
                  </p>
                  <div id={statusId}>
                    <FieldMeta field={field} onRemove={() => handleRemove(field.env)} removing={busy === field.env} />
                  </div>
                </div>
              )
            })}
          </fieldset>

          <WebhookEndpoint providerId={provider.id} providerName={provider.name} />

          {error && (
            <p className="rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2.5 text-[12px] font-medium text-danger" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <Btn disabled={busy !== null || !vaultReady} type="submit">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              {saving ? "Saving…" : configuredCount > 0 || vaultCount > 0 ? "Update credentials" : "Save credentials"}
            </Btn>
            {vaultCount > 0 &&
              (confirmRemoveAll ? (
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2 text-[11.5px] font-medium text-danger">
                  Remove all stored credentials?
                  <button className="font-bold underline disabled:opacity-60" disabled={busy !== null} onClick={() => handleRemove()} type="button">
                    Yes, remove
                  </button>
                  <button className="font-bold underline disabled:opacity-60" disabled={busy !== null} onClick={() => setConfirmRemoveAll(false)} type="button">
                    Cancel
                  </button>
                </span>
              ) : (
                <Btn disabled={busy !== null} onClick={() => setConfirmRemoveAll(true)} tone="outline">
                  <Trash2 className="h-3.5 w-3.5" /> Remove stored
                </Btn>
              ))}
          </div>
          {!vaultReady && (
            <p className="text-[11.5px] leading-5 text-muted">Saving is disabled until the vault key is configured in the project environment.</p>
          )}
        </form>
      )}
    </article>
  )
}

function FieldMeta({ field, onRemove, removing }: { field: GatewayField; onRemove: () => void; removing: boolean }) {
  if (field.source === "vault") {
    return (
      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-5 text-muted">
        <Badge className="normal-case" tone={field.unreadable ? "red" : "green"}>{field.unreadable ? "unreadable" : "vault"}</Badge>
        <span className="min-w-0 flex-1">
          {field.unreadable
            ? "Stored value cannot be decrypted with the current key. Enter it again, or remove it to fall back to an environment variable."
            : `${field.hint ?? "••••••••"} · saved ${dateLabel(field.updatedAt)}${field.updatedBy ? ` by ${field.updatedBy}` : ""}`}
        </span>
        <button
          aria-label={`Remove stored ${field.label}`}
          className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold text-danger transition hover:bg-dangersoft disabled:opacity-60"
          disabled={removing}
          onClick={onRemove}
          type="button"
        >
          {removing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />} Remove
        </button>
      </div>
    )
  }
  if (field.source === "environment") {
    return (
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-5 text-muted">
        <Badge className="normal-case" tone="blue">environment</Badge>
        <span>{field.hint ?? "••••••••"} read from the project environment</span>
      </p>
    )
  }
  return (
    <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-5 text-muted">
      <Badge className="normal-case" tone="grey">not set</Badge>
      <span>Payments stay blocked until this is provided.</span>
    </p>
  )
}

function WebhookEndpoint({ providerId, providerName }: { providerId: string; providerName: string }) {
  const [origin, setOrigin] = useState("")
  useEffect(() => setOrigin(window.location.origin), [])
  const url = `${origin}/api/payments/webhook/${providerId}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      toast.success("Webhook URL copied")
    } catch {
      toast.error("Copy is unavailable — select the URL and copy it manually.")
    }
  }

  return (
    <div className="rounded-2xl border border-line/80 bg-surface/50 p-3.5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Webhook endpoint</p>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 break-all rounded-lg bg-card px-2.5 py-1.5 font-mono text-[11px] text-foreground">{url}</code>
        <button
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-line/80 bg-card px-3 text-[11.5px] font-semibold text-foreground shadow-soft transition hover:-translate-y-px hover:border-primary/40"
          onClick={copy}
          type="button"
        >
          <Copy className="h-3.5 w-3.5" /> Copy
        </button>
      </div>
      <p className="mt-1.5 text-[11px] leading-4 text-muted">
        Register this URL in the {providerName} dashboard. Incoming callbacks must be signed with the webhook signing secret above.
      </p>
    </div>
  )
}
