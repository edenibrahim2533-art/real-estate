"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, Inbox, MapPin, Phone, Search, Send, ShieldCheck, Video } from "lucide-react"
import { Avatar, Card, IconBox, Panel, Pill, type Tone } from "@/components/ee/ui"
import { useMarketplace } from "@/context/marketplace-context"
import { useTranslation } from "@/i18n-context"
import { apiGet } from "@/lib/api"
import type { Inquiry } from "@/lib/data-store"
import { IMG, inquiries as sampleInquiries } from "@/lib/ee-data"
import { cn } from "@/lib/utils"

interface Thread {
  id: string
  title: string
  location: string
  status: "Pending" | "Replied" | "Viewing scheduled" | "Closed"
  message: string
  time: string
  image: string
  agent: { name: string; role: string; avatar: string }
  live?: boolean
}

const statusTone: Record<Thread["status"], Tone> = {
  Pending: "gold",
  Replied: "green",
  "Viewing scheduled": "blue",
  Closed: "grey",
}

const tabs = ["All", "Pending", "Replied"] as const
type Tab = (typeof tabs)[number]

const sampleThreads: Thread[] = sampleInquiries.map((inquiry, index) => ({
  id: `sample-${index + 1}`,
  title: inquiry.title,
  location: inquiry.location,
  status: inquiry.status === "Replied" ? "Replied" : "Pending",
  message: inquiry.message,
  time: inquiry.time,
  image: inquiry.image,
  agent: {
    name: index === 0 ? "Mekdes T." : index === 1 ? "Tsegay M." : "Selam A.",
    role: index === 0 ? "Listing Agent · Verified" : "Property Consultant",
    avatar: index === 1 ? IMG.avatarCustomer : IMG.avatarAgent,
  },
}))

const replySeed: Record<string, Array<{ from: "user" | "agent"; text: string; time: string }>> = {
  "sample-1": [
    { from: "user", text: "Hello, I am interested in the 3 Bedroom Apartment in Bole. Is it still available?", time: "Dec 22, 9:12 AM" },
    { from: "agent", text: "The property is available. When would you like to view it?", time: "Today, 10:24 AM" },
  ],
  "sample-2": [
    { from: "user", text: "Is there parking and security?", time: "Yesterday, 4:18 PM" },
  ],
  "sample-3": [
    { from: "user", text: "Can I schedule a viewing this week?", time: "Dec 20, 11:40 AM" },
    { from: "agent", text: "We can arrange a viewing this week.", time: "Dec 20, 2:05 PM" },
  ],
}

function fromApiInquiry(inquiry: Inquiry): Thread {
  const status: Thread["status"] =
    inquiry.status === "contacted"
      ? "Replied"
      : inquiry.status === "appointment_scheduled"
        ? "Viewing scheduled"
        : inquiry.status === "closed"
          ? "Closed"
          : "Pending"
  return {
    id: inquiry.id,
    title: inquiry.propertyTitle,
    location: "Addis Ababa, Ethiopia",
    status,
    message: inquiry.message,
    time: new Date(inquiry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    image: IMG.apartment,
    agent: { name: "Listing Agent", role: "Assigned by EthioEstate", avatar: IMG.avatarAgent },
    live: true,
  }
}

const statusKey = (status: Thread["status"]) =>
  status === "Replied"
    ? "inboxReplied"
    : status === "Viewing scheduled"
      ? "inboxViewingScheduled"
      : status === "Closed"
        ? "inboxClosed"
        : "pending"

export function InboxView() {
  const { t } = useTranslation()
  const { user, token, authReady } = useMarketplace()
  const [apiThreads, setApiThreads] = useState<Thread[]>([])
  const [loaded, setLoaded] = useState(false)
  const [tab, setTab] = useState<Tab>("All")
  const [activeId, setActiveId] = useState(sampleThreads[0].id)
  const [replies, setReplies] = useState<Record<string, Array<{ from: "user" | "agent"; text: string; time: string }>>>(replySeed)
  const [draft, setDraft] = useState("")

  useEffect(() => {
    if (!authReady) return
    if (!user) {
      setLoaded(true)
      return
    }
    let alive = true
    apiGet<{ inquiries: Inquiry[] }>("/api/inquiries", token ?? undefined)
      .then(({ inquiries }) => {
        if (!alive) return
        const mapped = inquiries.map(fromApiInquiry)
        setApiThreads(mapped)
        if (mapped.length > 0) setActiveId(mapped[0].id)
      })
      .catch(() => {
        if (alive) setApiThreads([])
      })
      .finally(() => {
        if (alive) setLoaded(true)
      })
    return () => {
      alive = false
    }
  }, [authReady, token, user])

  const threads = useMemo(() => (apiThreads.length > 0 ? apiThreads : sampleThreads), [apiThreads])

  const counts = useMemo(
    () => ({
      All: threads.length,
      Pending: threads.filter((thread) => thread.status === "Pending").length,
      Replied: threads.filter((thread) => thread.status === "Replied" || thread.status === "Viewing scheduled").length,
    }),
    [threads]
  )

  const visible = threads.filter((thread) =>
    tab === "All" ? true : tab === "Pending" ? thread.status === "Pending" : thread.status !== "Pending"
  )

  const active = threads.find((thread) => thread.id === activeId) ?? threads[0]
  const conversation = replies[active.id] ?? [{ from: "user" as const, text: active.message, time: active.time }]
  const usingSample = apiThreads.length === 0
  const tabLabel = (value: Tab) => (value === "All" ? t("filterAll") : value === "Pending" ? t("pending") : t("inboxReplied"))
  const agentRoleLabel = (role: string) =>
    role === "Listing Agent · Verified"
      ? t("inboxListingAgentVerified")
      : role === "Property Consultant"
        ? t("inboxPropertyConsultant")
        : role === "Listing Agent"
          ? t("inboxListingAgent")
          : role === "Assigned by EthioEstate"
            ? t("inboxAssignedBy")
            : role

  const sendReply = () => {
    const text = draft.trim()
    if (!text) return
    setReplies((current) => ({
      ...current,
      [active.id]: [
        ...(current[active.id] ?? [{ from: "user" as const, text: active.message, time: active.time }]),
        { from: "user", text, time: t("inboxJustNow") },
      ],
    }))
    setDraft("")
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.16em] text-golddeep">{t("inboxEyebrow")}</p>
          <h1 className="mt-1 font-display text-[28px] font-extrabold leading-tight sm:text-[30px]">{t("inboxTitle")}</h1>
          <p className="mt-1 max-w-2xl text-[13px] text-muted">{t("inboxSubtitle")}</p>
        </div>
        <Link
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream shadow-pill transition hover:bg-deep"
          href="/search"
        >
          <Search className="h-4 w-4" /> {t("inboxNewInquiry")}
        </Link>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="ee-btn ee-btn-ghost h-9 px-3.5 text-[12px] font-bold">
          <Inbox className="h-3.5 w-3.5 text-primary" /> {t("inboxConversations", { count: threads.length })}
        </span>
        {usingSample ? (
          <span className="inline-flex h-9 items-center gap-2 rounded-xl bg-goldsoft px-3 text-[11.5px] font-semibold text-golddeep">
            <ShieldCheck className="h-3.5 w-3.5" />
            {authReady && user ? t("inboxLiveHint") : t("inboxDemoHint")}
          </span>
        ) : (
          <span className="inline-flex h-9 items-center gap-2 rounded-xl bg-oksoft px-3 text-[11.5px] font-semibold text-ok">
            <ShieldCheck className="h-3.5 w-3.5" /> {t("inboxSynced")}
          </span>
        )}
        {!loaded && <span className="text-[11.5px] text-muted">{t("inboxLoading")}</span>}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <section aria-label={t("inboxInbox")} className="rounded-3xl border border-line/80 bg-card shadow-card">
          <div className="border-b border-line/70 px-4 py-3">
            <h2 className="font-display text-[15px] font-bold">{t("inboxInbox")}</h2>
            <div className="no-scrollbar mt-2.5 flex gap-1.5 overflow-x-auto rounded-xl bg-surface p-1" role="tablist" aria-label={t("inboxStatusAria")}>
              {tabs.map((item) => (
                <button
                  aria-selected={tab === item}
                  className={cn(
                    "inline-flex h-8 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-bold transition",
                    tab === item ? "bg-primary text-cream shadow-pill" : "text-foreground/70 hover:bg-card"
                  )}
                  key={item}
                  onClick={() => setTab(item)}
                  role="tab"
                  type="button"
                >
                  {tabLabel(item)}
                  <span className={cn("rounded-full px-1.5 text-[10px] leading-4", tab === item ? "bg-cream/20" : "bg-card text-muted")}>
                    {counts[item]}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {visible.length > 0 ? (
            <ul className="divide-y divide-line/70">
              {visible.map((thread) => {
                const isActive = thread.id === active.id
                return (
                  <li key={thread.id}>
                    <button
                      aria-current={isActive ? "true" : undefined}
                      className={cn(
                        "flex w-full items-start gap-3 px-4 py-3 text-left transition",
                        isActive ? "bg-brandsoft/70" : "hover:bg-surface/70"
                      )}
                      onClick={() => setActiveId(thread.id)}
                      type="button"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img alt="" className="h-14 w-16 shrink-0 rounded-xl object-cover" src={thread.image} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="truncate text-[12.5px] font-bold text-foreground">{thread.title}</span>
                          <Pill tone={statusTone[thread.status]}>{t(statusKey(thread.status))}</Pill>
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                          <MapPin className="h-3 w-3 shrink-0" /> <span className="truncate">{thread.location}</span>
                        </span>
                        <span className="mt-1 block line-clamp-2 text-[11.5px] leading-4 text-foreground/75">{thread.message}</span>
                        <span className="mt-1 block text-right text-[10.5px] text-muted">{thread.time}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brandsoft text-primary">
                <Inbox className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-display text-[15px] font-bold">{t("inboxEmptyTitle", { tab: tabLabel(tab) })}</h3>
              <p className="mt-1 text-[12px] leading-5 text-muted">{t("inboxEmptyBody")}</p>
            </div>
          )}
        </section>

        <div className="space-y-5">
          <Panel
            action={<Pill tone={statusTone[active.status]}>{t(statusKey(active.status))}</Pill>}
            bodyClassName="p-0"
            icon={<Inbox className="h-4 w-4 text-primary" />}
            title={active.title}
          >
            <div className="flex flex-wrap items-center gap-3 border-b border-line/70 bg-surface/50 px-4 py-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img alt="" className="h-16 w-24 rounded-xl object-cover" src={active.image} />
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 text-[12.5px] font-bold text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-muted" /> {active.location}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Avatar alt={active.agent.name} size={28} src={active.agent.avatar} ring={false} />
                  <span>
                    <span className="block text-[12px] font-bold">{active.agent.name}</span>
                    <span className="block text-[10.5px] text-ok">{agentRoleLabel(active.agent.role)}</span>
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-card text-primary">
                  <Phone className="h-4 w-4" />
                </span>
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-card text-primary">
                  <Video className="h-4 w-4" />
                </span>
              </div>
            </div>

            <ol className="space-y-3 px-4 py-4">
              {conversation.map((message, index) => (
                <li className={cn("flex", message.from === "user" ? "justify-end" : "justify-start")} key={`${message.time}-${index}`}>
                  <div
                    className={cn(
                      "max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[12.5px] leading-5",
                      message.from === "user"
                        ? "rounded-br-md bg-primary text-cream"
                        : "rounded-bl-md border border-line bg-surface text-foreground"
                    )}
                  >
                    <p>{message.text}</p>
                    <p className={cn("mt-1 text-[10px]", message.from === "user" ? "text-cream/65" : "text-muted")}>{message.time}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="border-t border-line/70 p-4">
              <label className="sr-only" htmlFor="inbox-reply">{t("inboxReplyTo", { name: active.agent.name })}</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
                  id="inbox-reply"
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
                      event.preventDefault()
                      sendReply()
                    }
                  }}
                  placeholder={t("inboxReplyPlaceholder", { name: active.agent.name })}
                  value={draft}
                />
                <button
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep disabled:opacity-50"
                  disabled={!draft.trim()}
                  onClick={sendReply}
                  type="button"
                >
                  <Send className="h-4 w-4" /> {t("inboxSend")}
                </button>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[11px] leading-5 text-muted">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                {t("inboxReplyNote")}
              </p>
            </div>
          </Panel>

          <div className="grid gap-5 md:grid-cols-2">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <IconBox tone="green"><Phone className="h-4 w-4" /></IconBox>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold">{t("inboxMaskedCalling")}</p>
                  <p className="text-[11.5px] text-muted">{t("inboxMaskedCallingBody")}</p>
                </div>
              </div>
              <Link className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary" href="/customer/cotour">
                {t("inboxOpenCotour")} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <IconBox tone="gold"><Video className="h-4 w-4" /></IconBox>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold">{t("inboxLiveVideo")}</p>
                  <p className="text-[11.5px] text-muted">{t("inboxLiveVideoBody")}</p>
                </div>
              </div>
              <Link className="mt-3 inline-flex items-center gap-1.5 text-[12px] font-semibold text-primary" href="/customer/viewings">
                {t("inboxViewViewings")} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
