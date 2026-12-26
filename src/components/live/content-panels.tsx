"use client"

import { useEffect, useRef, useState } from "react"
import { Check, MessageSquare, Phone, Send, Star, Video, X } from "lucide-react"
import { Badge, Btn, PanelFrame, StateRow, apiAction, dateLabel, inputCls, useApi } from "./core"
import { CallCenter, useCallCenter } from "./call-panel"

interface Review {
  id: string
  targetType: string
  targetId: string
  authorName: string
  rating: number
  title: string
  body: string
  status: string
  createdAt: string
}

function Stars({ rating }: { rating: number }) {
  return (
    <span aria-label={`${rating} out of 5 stars`} className="inline-flex gap-0.5 text-golddeep">
      {[1, 2, 3, 4, 5].map((value) => (
        <Star className={value <= rating ? "h-3.5 w-3.5 fill-current" : "h-3.5 w-3.5 text-line"} key={value} />
      ))}
    </span>
  )
}

export function ReviewsPanel({ mode }: { mode: "customer" | "admin" | "agency" }) {
  const url = mode === "admin" ? "/api/reviews?status=pending" : mode === "customer" ? "/api/reviews?mine=1" : "/api/reviews"
  const { data, loading, error, reload } = useApi<{ reviews: Review[] }>(url)
  const { data: props } = useApi<{ properties: Array<{ id: string; title: string }> }>(mode === "customer" ? "/api/properties?status=published" : null)
  const [targetId, setTargetId] = useState("")
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState("")
  const [body, setBody] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState("")
  const reviews = data?.reviews ?? []
  const properties = props?.properties ?? []

  const submit = async () => {
    setBusy("submit")
    setMessage("")
    try {
      await apiAction("/api/reviews", "POST", { targetType: "property", targetId, rating, title, body })
      setMessage("Thanks! Your review is queued for moderation.")
      setTitle("")
      setBody("")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to submit review")
    } finally {
      setBusy("")
    }
  }

  const moderate = async (id: string, decision: "published" | "rejected") => {
    setBusy(id)
    setMessage("")
    try {
      await apiAction(`/api/reviews/${id}`, "PATCH", { decision })
      setMessage(decision === "published" ? "Review published." : "Review rejected.")
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Moderation failed")
    } finally {
      setBusy("")
    }
  }

  return (
    <div className="space-y-4">
      {mode === "customer" && (
        <PanelFrame icon={<Star className="h-4 w-4" />} title="Write a review">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="review-target">
                Listing
              </label>
              <select className={inputCls} id="review-target" onChange={(e) => setTargetId(e.target.value)} value={targetId}>
                <option value="">Choose a listing…</option>
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold text-foreground" htmlFor="review-rating">
                Rating
              </label>
              <select className={inputCls} id="review-rating" onChange={(e) => setRating(Number(e.target.value))} value={rating}>
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>
                    {value} star{value > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <label className="mb-1 mt-3 block text-[12px] font-semibold" htmlFor="review-title">
            Headline
          </label>
          <input className={inputCls} id="review-title" onChange={(e) => setTitle(e.target.value)} placeholder="Great natural light and a fair price" value={title} />
          <label className="mb-1 mt-3 block text-[12px] font-semibold" htmlFor="review-body">
            Your review
          </label>
          <textarea
            className="min-h-[96px] w-full rounded-xl border border-line bg-card px-3.5 py-2.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10"
            id="review-body"
            onChange={(e) => setBody(e.target.value)}
            placeholder="Tell others what the viewing, agent and paperwork were like…"
            value={body}
          />
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-[11.5px] text-muted">Reviews are published after moderation.</p>
            <Btn disabled={busy === "submit" || !targetId || body.trim().length < 10} onClick={submit}>
              <Send className="h-4 w-4" /> Submit review
            </Btn>
          </div>
        </PanelFrame>
      )}
      {message && <p className="rounded-2xl border border-primary/15 bg-brandsoft/80 px-3.5 py-2.5 text-[12.5px] font-medium text-primary">{message}</p>}
      <PanelFrame
        icon={<Star className="h-4 w-4" />}
        title={mode === "admin" ? "Reviews awaiting moderation" : mode === "customer" ? "My reviews" : "Published reviews"}
      >
        <StateRow loading={loading && !data} error={error} empty={!loading && reviews.length === 0} onRetry={reload} />
        {reviews.length > 0 && (
          <ul className="divide-y divide-line">
            {reviews.map((review) => (
              <li className="py-3" key={review.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <Stars rating={review.rating} />
                    <span className="text-[12.5px] font-bold">{review.title || "Review"}</span>
                  </span>
                  <span className="flex items-center gap-2 text-[11px] text-muted">
                    {review.authorName} · {dateLabel(review.createdAt)}
                    <Badge tone={review.status === "published" ? "green" : review.status === "rejected" ? "red" : "gold"}>{review.status}</Badge>
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-6 text-foreground/80">{review.body}</p>
                {mode === "admin" && review.status === "pending" && (
                  <div className="mt-2 flex gap-2">
                    <Btn disabled={busy === review.id} onClick={() => moderate(review.id, "published")}>
                      <Check className="h-4 w-4" /> Publish
                    </Btn>
                    <Btn disabled={busy === review.id} onClick={() => moderate(review.id, "rejected")} tone="danger">
                      <X className="h-4 w-4" /> Reject
                    </Btn>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </PanelFrame>
    </div>
  )
}

interface Conversation {
  id: string
  propertyTitle?: string | null
  subject: string
  aliasA: string
  aliasB: string
  lastMessageAt: string
  participantA: string
  participantB: string
}

interface ChatMessage {
  id: string
  senderId: string
  body: string
  createdAt: string
}

export function InboxPanel() {
  const { data: listData, loading: listLoading, error: listError, reload } = useApi<{ conversations: Conversation[] }>("/api/conversations", { refreshMs: 5000 })
  const callCenter = useCallCenter()
  const [activeId, setActiveId] = useState("")
  const [draft, setDraft] = useState("")
  const [message, setMessage] = useState("")
  const [sending, setSending] = useState(false)
  const bottomRef = useRef<HTMLDivElement | null>(null)
  const conversations = listData?.conversations ?? []

  useEffect(() => {
    if (!activeId && conversations.length > 0) setActiveId(conversations[0].id)
  }, [activeId, conversations])

  const { data: thread, reload: reloadThread } = useApi<{ conversation: Conversation; messages: ChatMessage[] }>(
    activeId ? `/api/conversations/${activeId}` : null,
    { refreshMs: 4000 },
  )

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" })
  }, [thread?.messages.length])

  const send = async () => {
    if (!activeId || !draft.trim()) return
    setSending(true)
    setMessage("")
    try {
      await apiAction(`/api/conversations/${activeId}`, "POST", { body: draft })
      setDraft("")
      reloadThread()
      reload()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Unable to send")
    } finally {
      setSending(false)
    }
  }

  const active = conversations.find((item) => item.id === activeId)

  return (
    <>
    <CallCenter center={callCenter} />
    <div className="grid gap-4 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
      <PanelFrame icon={<MessageSquare className="h-4 w-4" />} title="Conversations">
        <StateRow loading={listLoading && !listData} error={listError} empty={!listLoading && conversations.length === 0} onRetry={reload} />
        <ul className="space-y-1">
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <button
                aria-current={conversation.id === activeId ? "true" : undefined}
                className={
                  conversation.id === activeId
                    ? "w-full rounded-2xl border border-primary/40 bg-brandsoft/70 px-3.5 py-2.5 text-left shadow-soft"
                    : "w-full rounded-2xl border border-transparent px-3.5 py-2.5 text-left transition hover:bg-surface"
                }
                onClick={() => setActiveId(conversation.id)}
                type="button"
              >
                <span className="block truncate text-[12.5px] font-bold">{(conversation.propertyTitle ?? conversation.subject) || "Conversation"}</span>
                <span className="block truncate text-[11px] text-muted">{dateLabel(conversation.lastMessageAt)}</span>
              </button>
            </li>
          ))}
        </ul>
      </PanelFrame>

      <PanelFrame
        icon={<MessageSquare className="h-4 w-4" />}
        title={active ? `${(active.propertyTitle ?? active.subject) || "Conversation"}` : "Select a conversation"}
        action={
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone="blue">Masked chat</Badge>
            {active && (
              <>
                <Btn
                  ariaLabel="Start a masked voice call"
                  disabled={Boolean(callCenter.starting)}
                  onClick={() => void callCenter.startCall(active.id, "voice")}
                  tone="outline"
                >
                  <Phone className="h-3.5 w-3.5" /> Voice
                </Btn>
                <Btn
                  ariaLabel="Start a live video co-tour"
                  disabled={Boolean(callCenter.starting)}
                  onClick={() => void callCenter.startCall(active.id, "video")}
                >
                  <Video className="h-3.5 w-3.5" /> {callCenter.starting === `${active.id}:video` ? "Starting…" : "Video co-tour"}
                </Btn>
              </>
            )}
          </div>
        }
      >
        {!active && (
          <p className="flex items-center gap-2 text-[12.5px] text-muted">
            <MessageSquare className="h-4 w-4" /> Choose a conversation to read and reply. Contact details stay masked until both sides agree to share them.
          </p>
        )}
        {active && (
          <>
            <p className="text-[11.5px] text-muted">
              You are chatting as {active.aliasA} with {active.aliasB}. Phone numbers and emails are hidden.
            </p>
            <div className="ee-scroll mt-3 max-h-[380px] space-y-2.5 overflow-y-auto rounded-2xl border border-line/70 bg-surface/50 p-3.5">
              {(thread?.messages ?? []).map((item) => (
                <div className="rounded-2xl rounded-tl-md border border-line/60 bg-card px-3.5 py-2.5 text-[12.5px] shadow-soft" key={item.id}>
                  <p className="text-[10.5px] uppercase tracking-wide text-muted">{dateLabel(item.createdAt)}</p>
                  <p className="mt-0.5 leading-5">{item.body}</p>
                </div>
              ))}
              {(thread?.messages.length ?? 0) === 0 && <p className="text-[12px] text-muted">No messages yet — say hello.</p>}
              <div ref={bottomRef} />
            </div>
            <div className="mt-3 flex gap-2">
              <input
                aria-label="Message"
                className={inputCls}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    if (event.nativeEvent.isComposing || event.keyCode === 229) return
                    event.preventDefault()
                    void send()
                  }
                }}
                placeholder="Write a masked message…"
                value={draft}
              />
              <Btn disabled={sending || !draft.trim()} onClick={send}>
                <Send className="h-4 w-4" /> Send
              </Btn>
            </div>
            {message && <p className="mt-2 rounded-2xl border border-danger/20 bg-dangersoft/80 px-3.5 py-2.5 text-[12px] font-medium text-danger">{message}</p>}
          </>
        )}
      </PanelFrame>
    </div>
    </>
  )
}
