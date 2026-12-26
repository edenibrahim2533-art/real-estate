import { describe, expect, it } from "vitest"
import {
  RING_TIMEOUT_MS,
  STALE_ACTIVE_MS,
  callDurationSec,
  formatCallDuration,
  isActiveCallStatus,
  isCallKind,
  sanitizeCandidate,
  sanitizeSessionDescription,
  settleStaleCall,
} from "@/lib/call-math"

const now = Date.parse("2026-12-26T12:00:00.000Z")
const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString()

const baseCall = {
  status: "ringing",
  createdAt: iso(-5_000),
  acceptedAt: null,
  endedAt: null,
  endReason: null,
}

describe("call kinds and live statuses", () => {
  it("accepts only voice and video", () => {
    expect(isCallKind("voice")).toBe(true)
    expect(isCallKind("video")).toBe(true)
    expect(isCallKind("conference")).toBe(false)
    expect(isCallKind(undefined)).toBe(false)
  })

  it("treats ringing and active as live", () => {
    expect(isActiveCallStatus("ringing")).toBe(true)
    expect(isActiveCallStatus("active")).toBe(true)
    expect(isActiveCallStatus("declined")).toBe(false)
    expect(isActiveCallStatus("ended")).toBe(false)
    expect(isActiveCallStatus("missed")).toBe(false)
  })
})

describe("settleStaleCall", () => {
  it("keeps a fresh ring alive", () => {
    expect(settleStaleCall(baseCall, now)).toEqual({ status: "ringing", endedAt: null, endReason: null })
  })

  it("marks an unanswered ring as missed after the timeout", () => {
    const createdAt = iso(-RING_TIMEOUT_MS - 1_000)
    const outcome = settleStaleCall({ ...baseCall, createdAt }, now)
    expect(outcome.status).toBe("missed")
    expect(outcome.endReason).toBe("No answer")
    expect(outcome.endedAt).toBe(new Date(Date.parse(createdAt) + RING_TIMEOUT_MS).toISOString())
  })

  it("keeps a recently accepted call active", () => {
    const call = { ...baseCall, status: "active", acceptedAt: iso(-60_000) }
    expect(settleStaleCall(call, now).status).toBe("active")
  })

  it("closes a call left active long after acceptance", () => {
    const call = { ...baseCall, status: "active", acceptedAt: iso(-STALE_ACTIVE_MS - 1_000) }
    const outcome = settleStaleCall(call, now)
    expect(outcome.status).toBe("ended")
    expect(outcome.endReason).toBe("Connection timed out")
  })

  it("does not rewrite terminal states", () => {
    const declined = { ...baseCall, status: "declined", endedAt: iso(-1_000), endReason: "Declined" }
    expect(settleStaleCall(declined, now)).toEqual({ status: "declined", endedAt: declined.endedAt, endReason: "Declined" })
  })
})

describe("signalling sanitizers", () => {
  it("keeps a matching offer and terminates the last SDP line", () => {
    expect(sanitizeSessionDescription({ type: "offer", sdp: "  v=0\r\n...  ", extra: "drop" }, "offer")).toEqual({
      type: "offer",
      sdp: "v=0\r\n...\r\n",
    })
    expect(sanitizeSessionDescription({ type: "offer", sdp: "v=0\r\n...\r\n" }, "offer")?.sdp).toBe("v=0\r\n...\r\n")
  })

  it("rejects the wrong description type, empty or oversized SDP", () => {
    expect(sanitizeSessionDescription({ type: "answer", sdp: "v=0" }, "offer")).toBeNull()
    expect(sanitizeSessionDescription({ type: "offer", sdp: "   " }, "offer")).toBeNull()
    expect(sanitizeSessionDescription({ type: "offer", sdp: "v".repeat(20_001) }, "offer")).toBeNull()
    expect(sanitizeSessionDescription(null, "answer")).toBeNull()
  })

  it("keeps only known candidate fields", () => {
    const clean = sanitizeCandidate({
      candidate: " candidate:1 1 udp 2122260223 192.0.2.1 54400 typ host ",
      sdpMid: "0",
      sdpMLineIndex: 0,
      usernameFragment: "abcd",
      injected: "nope",
    })
    expect(clean).toEqual({
      candidate: "candidate:1 1 udp 2122260223 192.0.2.1 54400 typ host",
      sdpMid: "0",
      sdpMLineIndex: 0,
      usernameFragment: "abcd",
    })
  })

  it("rejects empty markers and malformed candidates", () => {
    expect(sanitizeCandidate({ candidate: "" })).toBeNull()
    expect(sanitizeCandidate({ candidate: 42 })).toBeNull()
    expect(sanitizeCandidate("candidate")).toBeNull()
    expect(sanitizeCandidate({ candidate: "candidate:1", sdpMid: "x".repeat(65), sdpMLineIndex: -1 })).toEqual({ candidate: "candidate:1" })
  })
})

describe("call duration helpers", () => {
  it("measures ended and still-running calls", () => {
    expect(callDurationSec({ acceptedAt: iso(-90_000), endedAt: iso(-30_000) }, now)).toBe(60)
    expect(callDurationSec({ acceptedAt: iso(-45_000), endedAt: null }, now)).toBe(45)
    expect(callDurationSec({ acceptedAt: null, endedAt: null }, now)).toBe(0)
  })

  it("formats durations as m:ss", () => {
    expect(formatCallDuration(0)).toBe("0:00")
    expect(formatCallDuration(65)).toBe("1:05")
    expect(formatCallDuration(3_600)).toBe("60:00")
    expect(formatCallDuration(-4)).toBe("0:00")
  })
})
