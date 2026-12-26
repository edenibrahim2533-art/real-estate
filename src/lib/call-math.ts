/** Pure helpers for masked in-app calling — no Node/DB imports so they can be unit-tested. */

export const CALL_KINDS = ["voice", "video"] as const
export type CallKind = (typeof CALL_KINDS)[number]
export type CallStatus = "ringing" | "active" | "declined" | "ended" | "missed"

export const RING_TIMEOUT_MS = 45_000
/** An accepted call with no end signal for this long is closed on the next read. */
export const STALE_ACTIVE_MS = 6 * 60 * 60 * 1000
export const MAX_CANDIDATES = 80
const MAX_SDP_LENGTH = 20_000
const MAX_CANDIDATE_LENGTH = 4096

export function isCallKind(value: unknown): value is CallKind {
  return typeof value === "string" && (CALL_KINDS as readonly string[]).includes(value)
}

export function isActiveCallStatus(value: string): boolean {
  return value === "ringing" || value === "active"
}

export interface CallTiming {
  status: string
  createdAt: string
  acceptedAt: string | null
  endedAt: string | null
  endReason: string | null
}

export interface CallOutcome {
  status: CallStatus
  endedAt: string | null
  endReason: string | null
}

/** Lazily expires ringing calls nobody answered and calls left active after a dead connection. */
export function settleStaleCall(input: CallTiming, now = Date.now()): CallOutcome {
  const created = new Date(input.createdAt).getTime()
  if (input.status === "ringing" && Number.isFinite(created) && now - created > RING_TIMEOUT_MS) {
    return {
      status: "missed",
      endedAt: new Date(created + RING_TIMEOUT_MS).toISOString(),
      endReason: "No answer",
    }
  }
  const accepted = input.acceptedAt ? new Date(input.acceptedAt).getTime() : NaN
  if (input.status === "active" && Number.isFinite(accepted) && now - accepted > STALE_ACTIVE_MS) {
    return { status: "ended", endedAt: new Date(now).toISOString(), endReason: "Connection timed out" }
  }
  return { status: input.status as CallStatus, endedAt: input.endedAt, endReason: input.endReason }
}

export type SanitizedDescription = {
  type: "offer" | "answer"
  sdp: string
}

/**
 * Accepts only the SDP fields the browser needs; everything else from the client is dropped.
 * The trailing CRLF is kept because Chromium's SDP parser rejects a description whose last
 * line is not terminated.
 */
export function sanitizeSessionDescription(value: unknown, expectedType: "offer" | "answer"): SanitizedDescription | null {
  if (!value || typeof value !== "object") return null
  const { type, sdp } = value as { type?: unknown; sdp?: unknown }
  if (type !== expectedType || typeof sdp !== "string") return null
  const trimmed = sdp.trim()
  if (!trimmed || trimmed.length > MAX_SDP_LENGTH) return null
  return { type: expectedType, sdp: sdp.endsWith("\r\n") ? sdp : `${trimmed}\r\n` }
}

/** Keeps only the ICE candidate fields; returns null for the end-of-candidates marker or junk. */
export function sanitizeCandidate(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object") return null
  const { candidate, sdpMid, sdpMLineIndex, usernameFragment } = value as Record<string, unknown>
  if (typeof candidate !== "string") return null
  const trimmed = candidate.trim()
  if (!trimmed || trimmed.length > MAX_CANDIDATE_LENGTH) return null
  const clean: Record<string, unknown> = { candidate: trimmed }
  if (typeof sdpMid === "string" && sdpMid.length <= 64) clean.sdpMid = sdpMid
  if (typeof sdpMLineIndex === "number" && Number.isInteger(sdpMLineIndex) && sdpMLineIndex >= 0 && sdpMLineIndex < 64) {
    clean.sdpMLineIndex = sdpMLineIndex
  }
  if (typeof usernameFragment === "string" && usernameFragment.length <= 64) clean.usernameFragment = usernameFragment
  return clean
}

export function callDurationSec(call: { acceptedAt: string | null; endedAt: string | null }, now = Date.now()): number {
  if (!call.acceptedAt) return 0
  const start = new Date(call.acceptedAt).getTime()
  if (!Number.isFinite(start)) return 0
  const end = call.endedAt ? new Date(call.endedAt).getTime() : now
  return Math.max(0, Math.round((end - start) / 1000))
}

export function formatCallDuration(totalSeconds: number): string {
  const secs = Math.max(0, Math.round(totalSeconds))
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`
}
