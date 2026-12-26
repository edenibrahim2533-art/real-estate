import { and, desc, eq, inArray, or } from "drizzle-orm"
import { db } from "@/lib/db"
import * as tables from "@/lib/db/schema"
import {
  MAX_CANDIDATES,
  callDurationSec,
  isActiveCallStatus,
  isCallKind,
  sanitizeCandidate,
  sanitizeSessionDescription,
  settleStaleCall,
  type CallKind,
  type CallStatus,
} from "@/lib/call-math"
import { getConversation, type Conversation } from "@/lib/chat-store"
import { createAudit, nextId, notify, nowIso, type UserRecord } from "@/lib/data-store"

type CallRow = typeof tables.callSessions.$inferSelect

export interface CallView {
  id: string
  conversationId: string
  kind: CallKind
  status: CallStatus
  role: "caller" | "callee"
  peerAlias: string
  viewerAlias: string
  propertyTitle: string | null
  offer: Record<string, unknown> | null
  answer: Record<string, unknown> | null
  peerCandidates: Array<Record<string, unknown>>
  createdAt: string
  acceptedAt: string | null
  endedAt: string | null
  endReason: string | null
}

export interface CallResult {
  ok: boolean
  call?: CallView
  status?: number
  error?: string
}

export interface CallUpdateInput {
  action: string
  offer?: unknown
  answer?: unknown
  candidate?: unknown
}

const fail = (status: number, error: string): CallResult => ({ ok: false, status, error })
const LIVE: CallStatus[] = ["ringing", "active"]

/** Masked alias of one participant, as shown to the other side of the conversation. */
function aliasFor(conversation: Conversation | undefined, userId: string): string {
  if (!conversation) return "Member"
  if (conversation.participantA === userId) return conversation.aliasA
  if (conversation.participantB === userId) return conversation.aliasB
  return "Member"
}

function toView(row: CallRow, viewerId: string, conversation: Conversation | undefined): CallView {
  const isCaller = row.callerId === viewerId
  const peerId = isCaller ? row.calleeId : row.callerId
  return {
    id: row.id,
    conversationId: row.conversationId,
    kind: row.kind as CallKind,
    status: row.status as CallStatus,
    role: isCaller ? "caller" : "callee",
    peerAlias: aliasFor(conversation, peerId),
    viewerAlias: aliasFor(conversation, viewerId),
    propertyTitle: conversation?.propertyTitle ?? null,
    offer: row.offer ?? null,
    answer: row.answer ?? null,
    peerCandidates: (isCaller ? row.calleeCandidates : row.callerCandidates) ?? [],
    createdAt: row.createdAt,
    acceptedAt: row.acceptedAt,
    endedAt: row.endedAt,
    endReason: row.endReason,
  }
}

/** Persists the lazy expiry (unanswered ring or dead connection) before the row is used. */
async function touch(row: CallRow): Promise<CallRow> {
  const outcome = settleStaleCall(row)
  if (outcome.status === (row.status as CallStatus)) return row
  const [updated] = await db
    .update(tables.callSessions)
    .set({ status: outcome.status, endedAt: outcome.endedAt, endReason: outcome.endReason })
    .where(and(eq(tables.callSessions.id, row.id), eq(tables.callSessions.status, row.status)))
    .returning()
  if (updated && row.status === "ringing" && outcome.status === "missed") {
    const conversation = await getConversation(row.conversationId)
    await notify(row.callerId, "Missed call", `${aliasFor(conversation, row.calleeId)} did not answer your ${row.kind} call.`, "chat").catch(
      () => undefined,
    )
  }
  return updated ?? row
}

/** Starts a masked call inside an existing conversation. One live call per conversation. */
export async function startCall(conversationId: string, caller: UserRecord, kindInput: string): Promise<CallResult> {
  if (!isCallKind(kindInput)) return fail(400, "Choose a voice or video call.")
  const conversation = conversationId ? await getConversation(conversationId) : undefined
  if (!conversation || (conversation.participantA !== caller.id && conversation.participantB !== caller.id)) {
    return fail(404, "Conversation not found.")
  }
  const calleeId = conversation.participantA === caller.id ? conversation.participantB : conversation.participantA
  const busyFilter = and(
    inArray(tables.callSessions.status, LIVE),
    or(eq(tables.callSessions.callerId, caller.id), eq(tables.callSessions.conversationId, conversationId)),
  )

  const busyRows = await db.select().from(tables.callSessions).where(busyFilter)
  for (const row of busyRows) await touch(row)
  const stillBusy = await db
    .select({ conversationId: tables.callSessions.conversationId })
    .from(tables.callSessions)
    .where(busyFilter)
    .limit(1)
  if (stillBusy.length) {
    return fail(
      409,
      stillBusy[0].conversationId === conversationId
        ? "There is already a call in progress in this conversation."
        : "Finish your current call before starting another.",
    )
  }

  const [row] = await db
    .insert(tables.callSessions)
    .values({
      id: nextId("call"),
      conversationId,
      callerId: caller.id,
      calleeId,
      kind: kindInput,
      status: "ringing",
      createdAt: nowIso(),
    })
    .returning()

  const label = kindInput === "video" ? "video" : "voice"
  const about = (conversation.propertyTitle ?? conversation.subject) || "a listing"
  await notify(
    calleeId,
    `Incoming ${label} call`,
    `${aliasFor(conversation, caller.id)} is inviting you to a live ${label} call about ${about}. Open Messages to answer — contact details stay hidden.`,
    "chat",
  )
  await createAudit(caller, "call.started", row.id, { conversationId, kind: kindInput })
  return { ok: true, call: toView(row, caller.id, conversation) }
}

export async function getCall(callId: string, userId: string): Promise<CallView | undefined> {
  const [row] = await db.select().from(tables.callSessions).where(eq(tables.callSessions.id, callId)).limit(1)
  if (!row || (row.callerId !== userId && row.calleeId !== userId)) return undefined
  const settled = await touch(row)
  return toView(settled, userId, await getConversation(settled.conversationId))
}

export async function listCalls(userId: string, options: { activeOnly?: boolean } = {}): Promise<CallView[]> {
  const rows = await db
    .select()
    .from(tables.callSessions)
    .where(or(eq(tables.callSessions.callerId, userId), eq(tables.callSessions.calleeId, userId)))
    .orderBy(desc(tables.callSessions.createdAt))
    .limit(options.activeOnly ? 12 : 40)

  const settled: CallRow[] = []
  for (const row of rows) settled.push(await touch(row))
  const visible = (options.activeOnly ? settled.filter((row) => isActiveCallStatus(row.status)) : settled).slice(0, options.activeOnly ? 8 : 25)

  const conversations = new Map<string, Conversation>()
  for (const id of new Set(visible.map((row) => row.conversationId))) {
    const conversation = await getConversation(id)
    if (conversation) conversations.set(id, conversation)
  }
  return visible.map((row) => toView(row, userId, conversations.get(row.conversationId)))
}

interface TxOutcome {
  ok: boolean
  row?: CallRow
  status?: number
  error?: string
  event?: "answered" | "declined" | "ended" | "cancelled"
  previousStatus?: CallStatus
}

/**
 * Handles one signalling step. The row is locked for the duration of the write so two
 * candidates arriving at once cannot overwrite each other.
 */
export async function updateCall(callId: string, user: UserRecord, input: CallUpdateInput): Promise<CallResult> {
  const outcome = await db.transaction(async (tx): Promise<TxOutcome> => {
    const [row] = await tx
      .select()
      .from(tables.callSessions)
      .where(eq(tables.callSessions.id, callId))
      .limit(1)
      .for("update")
    if (!row || (row.callerId !== user.id && row.calleeId !== user.id)) {
      return { ok: false, status: 404, error: "Call not found." }
    }
    const isCaller = row.callerId === user.id
    const isCallee = row.calleeId === user.id

    let current = row
    const settled = settleStaleCall(row)
    if (settled.status !== (row.status as CallStatus)) {
      const [next] = await tx
        .update(tables.callSessions)
        .set({ status: settled.status, endedAt: settled.endedAt, endReason: settled.endReason })
        .where(eq(tables.callSessions.id, row.id))
        .returning()
      current = next ?? row
    }

    switch (input.action) {
      case "offer": {
        if (!isCaller) return { ok: false, status: 403, error: "Only the caller can send the call offer." }
        if (!isActiveCallStatus(current.status)) return { ok: false, status: 409, error: "This call has already ended." }
        const offer = sanitizeSessionDescription(input.offer, "offer")
        if (!offer) return { ok: false, status: 400, error: "Invalid call offer." }
        const [updated] = await tx
          .update(tables.callSessions)
          .set({ offer, answer: null })
          .where(eq(tables.callSessions.id, callId))
          .returning()
        return { ok: true, row: updated }
      }
      case "answer": {
        if (!isCallee) return { ok: false, status: 403, error: "Only the recipient can answer the call." }
        if (!isActiveCallStatus(current.status)) return { ok: false, status: 409, error: "This call has already ended." }
        const answer = sanitizeSessionDescription(input.answer, "answer")
        if (!answer) return { ok: false, status: 400, error: "Invalid call answer." }
        const acceptedNow = !current.acceptedAt
        const [updated] = await tx
          .update(tables.callSessions)
          .set({ answer, status: "active", acceptedAt: current.acceptedAt ?? nowIso(), endedAt: null, endReason: null })
          .where(eq(tables.callSessions.id, callId))
          .returning()
        return { ok: true, row: updated, event: acceptedNow ? "answered" : undefined }
      }
      case "candidate": {
        if (!isActiveCallStatus(current.status)) return { ok: false, status: 409, error: "This call has already ended." }
        const candidate = sanitizeCandidate(input.candidate)
        if (!candidate) return { ok: false, status: 400, error: "Invalid network candidate." }
        const existing = (isCaller ? current.callerCandidates : current.calleeCandidates) ?? []
        const next = [...existing, candidate].slice(-MAX_CANDIDATES)
        const [updated] = await tx
          .update(tables.callSessions)
          .set(isCaller ? { callerCandidates: next } : { calleeCandidates: next })
          .where(eq(tables.callSessions.id, callId))
          .returning()
        return { ok: true, row: updated }
      }
      case "decline": {
        if (!isCallee) return { ok: false, status: 403, error: "Only the recipient can decline the call." }
        if (current.status !== "ringing") return { ok: false, status: 409, error: "This call can no longer be declined." }
        const [updated] = await tx
          .update(tables.callSessions)
          .set({ status: "declined", endedAt: nowIso(), endReason: "Declined" })
          .where(eq(tables.callSessions.id, callId))
          .returning()
        return { ok: true, row: updated, event: "declined", previousStatus: "ringing" }
      }
      case "end": {
        if (!isActiveCallStatus(current.status)) return { ok: true, row: current }
        const wasRinging = current.status === "ringing"
        const [updated] = await tx
          .update(tables.callSessions)
          .set({
            status: "ended",
            endedAt: nowIso(),
            endReason: wasRinging ? (isCaller ? "Cancelled" : "Declined") : "Ended",
          })
          .where(eq(tables.callSessions.id, callId))
          .returning()
        return { ok: true, row: updated, event: wasRinging && isCaller ? "cancelled" : "ended", previousStatus: current.status as CallStatus }
      }
      default:
        return { ok: false, status: 400, error: "Unsupported call action." }
    }
  })
  if (!outcome.ok || !outcome.row) return fail(outcome.status ?? 400, outcome.error ?? "The call could not be updated.")

  const row = outcome.row
  const conversation = await getConversation(row.conversationId)
  const kindLabel = row.kind === "video" ? "video call" : "voice call"
  try {
    if (outcome.event === "declined") {
      await notify(row.callerId, "Call declined", `${aliasFor(conversation, row.calleeId)} declined your ${kindLabel}.`, "chat")
      await createAudit(user, "call.declined", row.id, { conversationId: row.conversationId, kind: row.kind })
    } else if (outcome.event === "cancelled") {
      await notify(row.calleeId, "Missed call", `${aliasFor(conversation, row.callerId)} cancelled the ${kindLabel} before you answered.`, "chat")
      await createAudit(user, "call.cancelled", row.id, { conversationId: row.conversationId, kind: row.kind })
    } else if (outcome.event === "ended") {
      if (outcome.previousStatus === "ringing") {
        const other = user.id === row.callerId ? row.calleeId : row.callerId
        await notify(other, "Call ended", `${aliasFor(conversation, user.id)} ended the ${kindLabel} before it was answered.`, "chat")
      }
      await createAudit(user, "call.ended", row.id, {
        conversationId: row.conversationId,
        kind: row.kind,
        durationSec: callDurationSec(row),
      })
    } else if (outcome.event === "answered") {
      await createAudit(user, "call.answered", row.id, { conversationId: row.conversationId, kind: row.kind })
    }
  } catch {
    // A failed notification or audit entry must not break call signalling.
  }
  return { ok: true, call: toView(row, user.id, conversation) }
}
