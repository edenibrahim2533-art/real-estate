"use client"

import Link from "next/link"
import { MessageSquare, Phone, Video } from "lucide-react"
import { callDurationSec, formatCallDuration } from "@/lib/call-math"
import { Badge, Btn, PanelFrame, StateRow, dateLabel, useApi } from "./core"
import { CallCenter, useCallCenter, type CallStatus, type CallView } from "./call-panel"

interface ConversationItem {
  id: string
  propertyTitle?: string | null
  subject: string
  lastMessageAt: string
}

const STATUS_META: Record<CallStatus, { label: string; tone: "green" | "gold" | "red" | "grey" }> = {
  active: { label: "Live", tone: "green" },
  ringing: { label: "Ringing", tone: "gold" },
  ended: { label: "Ended", tone: "grey" },
  declined: { label: "Declined", tone: "red" },
  missed: { label: "Missed", tone: "red" },
}

export function CotourPanel({ audience }: { audience: "customer" | "agency" }) {
  const { data: listData, loading, error, reload } = useApi<{ conversations: ConversationItem[] }>("/api/conversations", {
    refreshMs: 8000,
  })
  const {
    data: historyData,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useApi<{ calls: CallView[] }>("/api/calls", { refreshMs: 5000 })
  const center = useCallCenter()
  const conversations = listData?.conversations ?? []
  const history = (historyData?.calls ?? []).filter((call) => call.status !== "ringing" || call.role === "caller").slice(0, 8)
  const messagesHref = audience === "customer" ? "/messages" : "/agency/messages"

  const start = async (conversationId: string, kind: "voice" | "video") => {
    await center.startCall(conversationId, kind)
    reloadHistory()
  }

  return (
    <>
      <CallCenter center={center} />
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <PanelFrame icon={<Video className="h-4 w-4" />} title="Start a live co-tour" action={<Badge tone="blue">Browser-to-browser</Badge>}>
          <StateRow
            loading={loading && !listData}
            error={error}
            empty={!loading && conversations.length === 0}
            onRetry={reload}
          />
          {!loading && conversations.length === 0 && (
            <p className="mt-2 text-[12px] text-muted">
              No conversations yet. Message an agent from a listing page and your masked chat will appear here.
            </p>
          )}
          <ul className="space-y-2">
            {conversations.map((conversation) => {
              const label = (conversation.propertyTitle ?? conversation.subject) || "Conversation"
              return (
                <li
                  key={conversation.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line/80 bg-card px-3.5 py-2.5 shadow-soft"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[12.5px] font-bold text-foreground">{label}</p>
                    <p className="truncate text-[11px] text-muted">Last activity {dateLabel(conversation.lastMessageAt)}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Btn
                      ariaLabel={`Start a video co-tour about ${label}`}
                      disabled={Boolean(center.starting)}
                      onClick={() => void start(conversation.id, "video")}
                    >
                      <Video className="h-3.5 w-3.5" /> Co-tour
                    </Btn>
                    <Btn
                      ariaLabel={`Start a voice call about ${label}`}
                      disabled={Boolean(center.starting)}
                      onClick={() => void start(conversation.id, "voice")}
                      tone="outline"
                    >
                      <Phone className="h-3.5 w-3.5" /> Voice
                    </Btn>
                  </div>
                </li>
              )
            })}
          </ul>
        </PanelFrame>

        <div className="space-y-4">
          <PanelFrame icon={<Phone className="h-4 w-4" />} title="Recent calls">
            <StateRow
              loading={historyLoading && !historyData}
              error={historyError}
              empty={Boolean(historyData) && history.length === 0}
              onRetry={reloadHistory}
            />
            <ul className="space-y-2">
              {history.map((call) => {
                const meta = STATUS_META[call.status]
                return (
                  <li key={call.id} className="flex items-center justify-between gap-2 rounded-2xl border border-line/80 bg-card px-3.5 py-2 shadow-soft">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface text-muted">
                        {call.kind === "video" ? <Video className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold text-foreground">
                          {call.kind === "video" ? "Video co-tour" : "Voice call"} · {call.peerAlias}
                        </p>
                        <p className="text-pretty text-[11px] leading-4 text-muted">
                          {call.role === "caller" ? "Outgoing" : "Incoming"} · {dateLabel(call.createdAt)}
                          {call.acceptedAt ? ` · ${formatCallDuration(callDurationSec(call))}` : ""}
                        </p>
                      </div>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </li>
                )
              })}
            </ul>
          </PanelFrame>

          <PanelFrame icon={<MessageSquare className="h-4 w-4" />} title="How live co-touring works">
            <ul className="list-disc space-y-2 pl-4 text-[12.5px] leading-5 text-muted">
              <li>Start a co-tour from any conversation — both sides stay behind their masked aliases.</li>
              <li>Audio and video travel directly between the two browsers (WebRTC) and are never recorded or stored.</li>
              <li>Whoever is in the property can walk room to room with their phone while the other side watches live.</li>
              <li>Calls ring for 45 seconds; anything unanswered is marked missed.</li>
            </ul>
            <Link className="ee-btn ee-btn-ghost mt-4 px-4 text-[12px]" href={messagesHref}>
              <MessageSquare className="h-3.5 w-3.5" /> Open masked messages
            </Link>
          </PanelFrame>
        </div>
      </div>
    </>
  )
}
