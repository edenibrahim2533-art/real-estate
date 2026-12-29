"use client"

import { useState, type FormEvent } from "react"
import { CheckCircle2, MessageSquare, Send, ShieldCheck, XCircle } from "lucide-react"
import { toast } from "sonner"
import { Badge, Btn, PanelFrame, StateRow, Td, Th, apiAction, dateLabel, inputCls, useApi } from "./core"

interface MessagingEnvField {
  name: string
  present: boolean
  help: string
}

interface MessagingResponse {
  provider: {
    id: string
    name: string
    configured: boolean
    webhookConfigured: boolean
    sandboxForced: boolean
    baseUrl: string
    docs: string
    env: MessagingEnvField[]
  }
  templates: Array<{ key: string; en: string; am: string }>
  messages: Array<{
    id: string
    provider: string
    providerMessageId: string | null
    toPhone: string
    template: string
    language: string
    body: string
    status: string
    error: string | null
    lastEvent: string | null
    sandbox: boolean
    createdAt: string
  }>
}

export function MessagingPanel() {
  const { data, loading, error, reload } = useApi<MessagingResponse>("/api/admin/messaging")
  const [to, setTo] = useState("")
  const [template, setTemplate] = useState("otp")
  const [lang, setLang] = useState("en")
  const [sandbox, setSandbox] = useState(true)
  const [sending, setSending] = useState(false)

  const provider = data?.provider
  const messages = data?.messages ?? []

  const sendTest = async (event: FormEvent) => {
    event.preventDefault()
    setSending(true)
    try {
      const res = await apiAction<{ result: { delivered: boolean; status: string; error?: string; sandbox?: boolean } }>(
        "/api/admin/messaging",
        "POST",
        { to, template, lang, sandbox },
      )
      if (res.result.delivered) {
        toast.success(res.result.sandbox ? "Sandbox send accepted (no real SMS)." : `SMS accepted by Sent.dm (${res.result.status}).`)
      } else {
        toast.error(res.result.error ?? "The send failed.")
      }
      reload()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "The send failed.")
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="space-y-4">
      <PanelFrame
        action={
          provider && (
            <Badge className="normal-case" tone={provider.configured ? "green" : "gold"}>
              {provider.configured ? "API key configured" : "API key missing"}
            </Badge>
          )
        }
        icon={<MessageSquare className="h-4 w-4" />}
        title="SMS messaging provider — Sent.dm"
      >
        <StateRow loading={loading && !data} error={error} onRetry={reload} />
        {provider && (
            <div className="space-y-3">
              <p className="text-[12.5px] leading-6 text-muted">
                Sent.dm sends transactional SMS (OTP, contract signing codes, appointment reminders, reservation and
                payment notices). Credentials are read from server environment variables only and are never shown
                here. Docs:{" "}
                <a className="font-semibold text-primary underline" href={provider.docs} rel="noreferrer" target="_blank">
                  docs.sent.dm
                </a>
              </p>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {provider.env.map((field) => (
                  <li className="flex items-start gap-3 px-3 py-2.5" key={field.name}>
                    {field.present ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-ok" />
                    ) : (
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-muted" />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block font-mono text-[12px] font-semibold">{field.name}</span>
                      <span className="block text-[11.5px] leading-5 text-muted">{field.help}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-muted">{field.present ? "Set" : "Missing"}</span>
                  </li>
                ))}
              </ul>
              <p className="text-[11.5px] text-muted">
                Webhook endpoint: <span className="font-mono">/api/webhooks/sentdm</span> · Webhook secret{" "}
                {provider.webhookConfigured ? "set" : "missing"} · Sandbox forced: {provider.sandboxForced ? "yes" : "no"}
              </p>
            </div>
        )}
      </PanelFrame>

      <PanelFrame icon={<Send className="h-4 w-4" />} title="Send a test SMS">
        <form className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end" onSubmit={sendTest}>
          <label className="block sm:col-span-2 lg:col-span-1">
            <span className="mb-1 block text-[11.5px] font-semibold text-muted">Ethiopian mobile number</span>
            <input className={inputCls} onChange={(e) => setTo(e.target.value)} placeholder="+251 9xx xxx xxx" required value={to} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-semibold text-muted">Template</span>
            <select className={inputCls} onChange={(e) => setTemplate(e.target.value)} value={template}>
              {(data?.templates ?? []).map((item) => (
                <option key={item.key} value={item.key}>
                  {item.key}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11.5px] font-semibold text-muted">Language</span>
            <select className={inputCls} onChange={(e) => setLang(e.target.value)} value={lang}>
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
            </select>
          </label>
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-2 text-[12px] font-semibold">
              <input checked={sandbox} onChange={(e) => setSandbox(e.target.checked)} type="checkbox" /> Sandbox
            </label>
            <Btn disabled={sending || !provider?.configured} tone="primary" type="submit">
              {sending ? "Sending…" : "Send test"}
            </Btn>
          </div>
        </form>
        <p className="mt-2 text-[11.5px] text-muted">
          Sandbox sends validate the request without delivering an SMS. Uncheck Sandbox to send a real message (charges apply).
        </p>
      </PanelFrame>

      <PanelFrame icon={<ShieldCheck className="h-4 w-4" />} title="Message templates (English / አማርኛ)">
        <ul className="divide-y divide-line">
          {(data?.templates ?? []).map((item) => (
            <li className="py-2.5" key={item.key}>
              <p className="font-mono text-[11.5px] font-semibold text-primary">{item.key}</p>
              <p className="mt-0.5 text-[12px] text-foreground/85">{item.en}</p>
              <p className="mt-0.5 text-[12px] text-foreground/85">{item.am}</p>
            </li>
          ))}
        </ul>
      </PanelFrame>

      <PanelFrame icon={<MessageSquare className="h-4 w-4" />} title="Recent SMS delivery log">
        <StateRow loading={loading && !data} error={error} onRetry={reload} />
        {loading && !data ? null : messages.length === 0 ? (
            <p className="text-[12.5px] text-muted">No SMS messages have been sent yet.</p>
          ) : (
            <div className="-mx-2 overflow-x-auto px-2">
              <table className="w-full min-w-[720px] text-left text-[12px]">
                <thead>
                  <tr className="border-b border-line text-[11px] font-bold uppercase tracking-wide text-muted">
                    <Th>Time</Th>
                    <Th>To</Th>
                    <Th>Template</Th>
                    <Th>Lang</Th>
                    <Th>Status</Th>
                    <Th>Last event</Th>
                    <Th>Message</Th>
                  </tr>
                </thead>
                <tbody>
                  {messages.map((item) => (
                    <tr className="border-b border-line/70 last:border-0" key={item.id}>
                      <Td>{dateLabel(item.createdAt)}</Td>
                      <Td>{item.toPhone}</Td>
                      <Td>
                        {item.template}
                        {item.sandbox && <span className="ml-1 text-[10px] text-muted">(sandbox)</span>}
                      </Td>
                      <Td>{item.language}</Td>
                      <Td>
                        <Badge tone={item.status === "failed" || item.status === "blocked" ? "red" : item.status === "delivered" || item.status === "read" || item.status === "sent" ? "green" : "gold"}>
                          {item.status}
                        </Badge>
                      </Td>
                      <Td>{item.lastEvent ?? "—"}</Td>
                      <Td className="max-w-[260px] truncate">
                        {item.body}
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
