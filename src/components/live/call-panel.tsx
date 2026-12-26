"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Mic, MicOff, Phone, PhoneIncoming, PhoneOff, Video, VideoOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatCallDuration } from "@/lib/call-math"
import { Badge, Btn, apiAction, useApi } from "./core"

export type CallKind = "voice" | "video"
export type CallStatus = "ringing" | "active" | "declined" | "ended" | "missed"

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

const ICE_SERVERS: RTCIceServer[] = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }]

const isLiveStatus = (status: CallStatus) => status === "ringing" || status === "active"

/* Deferred end for calls whose overlay unmounts without an explicit "End call" (route change,
   disappearing inbox). The delay lets React strict-mode's immediate remount cancel it. */
const pendingEnds = new Map<string, ReturnType<typeof setTimeout>>()

function scheduleCallEnd(callId: string) {
  const existing = pendingEnds.get(callId)
  if (existing) clearTimeout(existing)
  pendingEnds.set(
    callId,
    setTimeout(() => {
      pendingEnds.delete(callId)
      void fetch(`/api/calls/${callId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end" }),
        keepalive: true,
      }).catch(() => undefined)
    }, 400),
  )
}

function cancelScheduledCallEnd(callId: string) {
  const existing = pendingEnds.get(callId)
  if (existing) {
    clearTimeout(existing)
    pendingEnds.delete(callId)
  }
}

/** Polls the caller's live calls, opens the overlay and exposes start/accept/decline actions. */
export function useCallCenter() {
  const { data, reload } = useApi<{ calls: CallView[] }>("/api/calls?active=1", { refreshMs: 2500 })
  const [openCallId, setOpenCallId] = useState<string | null>(null)
  const [starting, setStarting] = useState("")
  const [error, setError] = useState("")
  const calls = data?.calls ?? []
  const incoming = calls.find((call) => call.role === "callee" && call.status === "ringing" && call.offer) ?? null

  const startCall = useCallback(
    async (conversationId: string, kind: CallKind) => {
      setStarting(`${conversationId}:${kind}`)
      setError("")
      try {
        const res = await apiAction<{ call: CallView }>("/api/calls", "POST", { conversationId, kind })
        setOpenCallId(res.call.id)
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to start the call.")
      } finally {
        setStarting("")
        reload()
      }
    },
    [reload],
  )

  const acceptCall = useCallback((callId: string) => {
    setError("")
    setOpenCallId(callId)
  }, [])

  const declineCall = useCallback(
    async (callId: string) => {
      setError("")
      try {
        await apiAction(`/api/calls/${callId}`, "PATCH", { action: "decline" })
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to decline the call.")
      }
      reload()
    },
    [reload],
  )

  const closeCall = useCallback(() => {
    setOpenCallId(null)
    reload()
  }, [reload])

  return { calls, incoming, openCallId, starting, error, startCall, acceptCall, declineCall, openCall: setOpenCallId, closeCall }
}

export function IncomingCallBanner({
  call,
  busy,
  onAccept,
  onDecline,
}: {
  call: CallView
  busy?: boolean
  onAccept: () => void
  onDecline: () => void
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-brandsoft px-4 py-3" role="alert">
      <div className="flex min-w-0 items-center gap-3">
        <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-cream">
          <PhoneIncoming className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-bold text-foreground">
            {call.peerAlias} is inviting you to a live {call.kind === "video" ? "video co-tour" : "voice call"}
          </p>
          <p className="truncate text-[11.5px] text-muted">
            {call.propertyTitle ? `${call.propertyTitle} · ` : ""}Contact details stay hidden.
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <Btn disabled={busy} onClick={onDecline} tone="danger">
          Decline
        </Btn>
        <Btn disabled={busy} onClick={onAccept}>
          <Phone className="h-4 w-4" /> Accept
        </Btn>
      </div>
    </div>
  )
}

/** Renders the incoming banner, any call in progress and the call overlay for a panel. */
export function CallCenter({ center }: { center: ReturnType<typeof useCallCenter> }) {
  const { calls, incoming, openCallId, error, acceptCall, declineCall, openCall, closeCall } = center
  const ongoing = calls.filter(
    (call) =>
      call.id !== openCallId &&
      call.id !== incoming?.id &&
      (call.status === "active" || (call.role === "caller" && call.status === "ringing")),
  )
  return (
    <>
      {incoming && openCallId !== incoming.id && (
        <IncomingCallBanner call={incoming} onAccept={() => acceptCall(incoming.id)} onDecline={() => void declineCall(incoming.id)} />
      )}
      {ongoing.map((call) => (
        <div key={call.id} className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-line/80 bg-card px-4 py-3 shadow-soft">
          <p className="text-[12.5px] font-semibold text-foreground">
            {call.status === "active" ? "A call with" : "Calling"} {call.peerAlias} is in progress
          </p>
          <Btn onClick={() => openCall(call.id)} tone="outline">
            <Phone className="h-3.5 w-3.5" /> {call.status === "active" ? "Rejoin call" : "Return to call"}
          </Btn>
        </div>
      ))}
      {error && (
        <p className="mb-4 rounded-xl bg-dangersoft px-3 py-2 text-[12px] font-medium text-danger" role="alert">
          {error}
        </p>
      )}
      {openCallId && <CallOverlay callId={openCallId} onClose={closeCall} />}
    </>
  )
}

type Phase = "loading" | "ringing" | "connecting" | "live" | "ended" | "error"

/**
 * Full-screen call overlay. Signalling (offer/answer/ICE candidates) is polled from the API;
 * audio/video flows directly between the two browsers over WebRTC and is never recorded.
 */
export function CallOverlay({ callId, onClose }: { callId: string; onClose: () => void }) {
  const [call, setCall] = useState<CallView | null>(null)
  const [phase, setPhase] = useState<Phase>("loading")
  const [error, setError] = useState("")
  const [muted, setMuted] = useState(false)
  const [cameraOff, setCameraOff] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
  const [mediaReady, setMediaReady] = useState(false)

  const callRef = useRef<CallView | null>(null)
  const pcRef = useRef<RTCPeerConnection | null>(null)
  const localStreamRef = useRef<MediaStream | null>(null)
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null)
  const localVideoRef = useRef<HTMLVideoElement | null>(null)
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null)
  const queueRef = useRef<Promise<unknown>>(Promise.resolve())
  const appliedOfferRef = useRef("")
  const appliedAnswerRef = useRef("")
  const appliedCandidatesRef = useRef(0)
  const remoteReadyRef = useRef(false)
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([])
  const endingRef = useRef(false)

  useEffect(() => {
    callRef.current = call
  }, [call])

  const sendSignal = useCallback(
    (body: Record<string, unknown>) => {
      // Candidates must arrive in order, so signals are chained instead of fired in parallel.
      queueRef.current = queueRef.current.then(() => apiAction(`/api/calls/${callId}`, "PATCH", body)).catch(() => undefined)
      return queueRef.current
    },
    [callId],
  )

  useEffect(() => {
    let cancelled = false
    const poll = async () => {
      try {
        const res = await fetch(`/api/calls/${callId}`, { cache: "no-store" })
        const body = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error((body as { error?: string }).error || "This call is no longer available.")
        if (!cancelled) setCall(body.call as CallView)
      } catch (err) {
        if (cancelled) return
        setError(err instanceof Error ? err.message : "This call is no longer available.")
        setPhase((value) => (value === "loading" || value === "ringing" ? "error" : value))
      }
    }
    void poll()
    const timer = window.setInterval(() => void poll(), 1100)
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [callId])

  const flushPendingCandidates = useCallback((pc: RTCPeerConnection) => {
    const pending = pendingCandidatesRef.current
    pendingCandidatesRef.current = []
    for (const candidate of pending) void pc.addIceCandidate(candidate).catch(() => undefined)
  }, [])

  // Acquire local media and build the peer connection once per call session.
  useEffect(() => {
    if (!call) return
    const current = call
    let cancelled = false
    cancelScheduledCallEnd(callId)
    endingRef.current = false
    queueRef.current = Promise.resolve()
    appliedOfferRef.current = ""
    appliedAnswerRef.current = ""
    appliedCandidatesRef.current = 0
    pendingCandidatesRef.current = []
    remoteReadyRef.current = false
    setRemoteStream(null)
    setSeconds(0)
    setMuted(false)
    setCameraOff(false)
    setError("")
    setPhase(current.role === "caller" ? "ringing" : "connecting")

    const init = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Calls need a secure browser (HTTPS) with camera and microphone support.")
      }
      const stream = await navigator.mediaDevices.getUserMedia(current.kind === "video" ? { video: true, audio: true } : { audio: true })
      if (cancelled) {
        stream.getTracks().forEach((track) => track.stop())
        return
      }
      localStreamRef.current = stream
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
        void localVideoRef.current.play().catch(() => undefined)
      }

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS })
      pcRef.current = pc
      stream.getTracks().forEach((track) => pc.addTrack(track, stream))
      pc.ontrack = (event) => {
        if (event.streams[0]) setRemoteStream(event.streams[0])
      }
      pc.onicecandidate = (event) => {
        if (event.candidate) void sendSignal({ action: "candidate", candidate: event.candidate.toJSON() })
      }
      pc.onconnectionstatechange = () => {
        if (cancelled) return
        if (pc.connectionState === "connected") setPhase("live")
        else if (pc.connectionState === "failed") {
          setError("The call connection dropped. Check your network, then end the call and try again.")
          setPhase("error")
        } else if (pc.connectionState === "disconnected") {
          setPhase((value) => (value === "live" ? "connecting" : value))
        }
      }
      setMediaReady(true)

      if (current.role === "caller") {
        const offer = await pc.createOffer()
        await pc.setLocalDescription(offer)
        const description = pc.localDescription
        if (description) await sendSignal({ action: "offer", offer: { type: description.type, sdp: description.sdp } })
      }
    }

    init().catch((err: unknown) => {
      if (cancelled) return
      const message =
        err instanceof DOMException && (err.name === "NotAllowedError" || err.name === "SecurityError")
          ? "Camera and microphone access was blocked. Allow it in your browser settings, then start the call again."
          : err instanceof Error && err.message
            ? err.message
            : "Unable to access your camera or microphone."
      setError(message)
      setPhase("error")
      if (current.role === "caller") void apiAction(`/api/calls/${callId}`, "PATCH", { action: "end" }).catch(() => undefined)
    })

    return () => {
      cancelled = true
      setMediaReady(false)
      pcRef.current?.close()
      pcRef.current = null
      localStreamRef.current?.getTracks().forEach((track) => track.stop())
      localStreamRef.current = null
      const latest = callRef.current
      if (latest && isLiveStatus(latest.status) && !endingRef.current) scheduleCallEnd(callId)
    }
    // The session is rebuilt only when the call id changes; signalling changes arrive through `call`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call?.id, callId])

  // Apply remote signalling: offers/answers, ICE candidates and terminal states.
  useEffect(() => {
    if (!call || !mediaReady) return
    const pc = pcRef.current
    if (!pc) return

    if (call.status === "declined" || call.status === "ended" || call.status === "missed") {
      if (phase !== "ended" && phase !== "error") {
        pc.close()
        pcRef.current = null
        localStreamRef.current?.getTracks().forEach((track) => track.stop())
        localStreamRef.current = null
        setRemoteStream(null)
        setPhase("ended")
      }
      return
    }

    const applyRemote = async (description: RTCSessionDescriptionInit, answer: boolean) => {
      await pc.setRemoteDescription(description)
      remoteReadyRef.current = true
      flushPendingCandidates(pc)
      if (answer) {
        const reply = await pc.createAnswer()
        await pc.setLocalDescription(reply)
      }
      setPhase((value) => (value === "ended" || value === "error" ? value : "connecting"))
      if (answer) {
        const local = pc.localDescription
        if (local) await sendSignal({ action: "answer", answer: { type: local.type, sdp: local.sdp } })
      }
    }

    if (call.role === "callee") {
      const offer = call.offer as unknown as RTCSessionDescriptionInit | null
      const key = offer?.sdp ? `${offer.type}:${offer.sdp.length}:${offer.sdp.slice(-24)}` : ""
      if (offer?.type === "offer" && offer.sdp && key !== appliedOfferRef.current && pc.signalingState !== "have-local-offer") {
        appliedOfferRef.current = key
        void applyRemote(offer, true).catch(() => {
          setError("Could not negotiate the call. End the call and try again.")
          setPhase("error")
        })
      }
    } else {
      const answer = call.answer as unknown as RTCSessionDescriptionInit | null
      const key = answer?.sdp ? `${answer.type}:${answer.sdp.length}:${answer.sdp.slice(-24)}` : ""
      if (
        answer?.type === "answer" &&
        answer.sdp &&
        key !== appliedAnswerRef.current &&
        pc.signalingState === "have-local-offer"
      ) {
        appliedAnswerRef.current = key
        void applyRemote(answer, false).catch(() => {
          setError("Could not negotiate the call. End the call and try again.")
          setPhase("error")
        })
      }
    }

    const peerCandidates = call.peerCandidates ?? []
    if (peerCandidates.length > appliedCandidatesRef.current) {
      const fresh = peerCandidates.slice(appliedCandidatesRef.current)
      appliedCandidatesRef.current = peerCandidates.length
      for (const raw of fresh) {
        const candidate = raw as unknown as RTCIceCandidateInit
        if (!candidate?.candidate) continue
        if (remoteReadyRef.current) void pc.addIceCandidate(candidate).catch(() => undefined)
        else pendingCandidatesRef.current.push(candidate)
      }
    }
  }, [call, mediaReady, phase, sendSignal, flushPendingCandidates])

  useEffect(() => {
    if (!call?.acceptedAt || phase === "ended" || phase === "error") return
    const startedAt = new Date(call.acceptedAt).getTime()
    const tick = () => setSeconds(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)))
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [call?.acceptedAt, phase])

  useEffect(() => {
    const videoEl = remoteVideoRef.current
    if (videoEl && call?.kind === "video") {
      videoEl.srcObject = remoteStream
      if (remoteStream) void videoEl.play().catch(() => undefined)
    }
    const audioEl = remoteAudioRef.current
    if (audioEl && call?.kind === "voice") {
      audioEl.srcObject = remoteStream
      if (remoteStream) void audioEl.play().catch(() => undefined)
    }
  }, [remoteStream, call?.kind, phase])

  // Closing or reloading the tab ends the call so the other side is not left waiting.
  useEffect(() => {
    const handlePageHide = (event: PageTransitionEvent) => {
      if (event.persisted || endingRef.current) return
      const current = callRef.current
      if (!current || !isLiveStatus(current.status)) return
      endingRef.current = true
      cancelScheduledCallEnd(callId)
      void fetch(`/api/calls/${callId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "end" }),
        keepalive: true,
      }).catch(() => undefined)
    }
    window.addEventListener("pagehide", handlePageHide)
    return () => window.removeEventListener("pagehide", handlePageHide)
  }, [callId])

  const endCall = async () => {
    if (endingRef.current) return
    endingRef.current = true
    cancelScheduledCallEnd(callId)
    const current = callRef.current
    if (current && isLiveStatus(current.status)) {
      try {
        await apiAction(`/api/calls/${callId}`, "PATCH", { action: "end" })
      } catch {
        // Even if the server cannot be reached the local media is released below.
      }
    }
    onClose()
  }

  const toggleMute = () => {
    const next = !muted
    localStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !next
    })
    setMuted(next)
  }

  const toggleCamera = () => {
    const next = !cameraOff
    localStreamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = !next
    })
    setCameraOff(next)
  }

  const video = call?.kind === "video"
  const terminal = phase === "ended" || phase === "error"
  const selfViewVisible = video && mediaReady && !terminal
  const statusText =
    phase === "loading"
      ? "Loading call…"
      : phase === "ringing"
        ? "Ringing — waiting for an answer…"
        : phase === "connecting"
          ? call?.acceptedAt
            ? `Connecting media… ${formatCallDuration(seconds)}`
            : "Connecting…"
          : phase === "live"
            ? `Live · ${formatCallDuration(seconds)}`
            : phase === "ended"
              ? call?.endReason || "Call ended"
              : error
  const initials = (call?.peerAlias ?? "EE").replace(/[^A-Za-z0-9]/g, "").slice(0, 2).toUpperCase() || "EE"
  const controlCls = (active: boolean) =>
    cn(
      "grid h-11 w-11 place-items-center rounded-full border transition",
      active ? "border-danger/40 bg-dangersoft text-danger" : "border-line bg-card text-foreground hover:border-primary/40",
    )

  return (
    <div
      aria-label={`${video ? "Video" : "Voice"} call with ${call?.peerAlias ?? "participant"}`}
      aria-modal="true"
      className="fixed inset-0 z-[70] flex overflow-y-auto bg-black/80 p-3 sm:p-6"
      role="dialog"
    >
      <div className="m-auto flex max-h-full w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-line bg-card shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <div className="min-w-0">
            <p className="truncate font-display text-[14.5px] font-bold text-foreground">{call?.peerAlias ?? "Call"}</p>
            <p className="truncate text-[11.5px] text-muted">
              {call?.propertyTitle ? `${call.propertyTitle} · ` : ""}
              {statusText}
            </p>
          </div>
          <Badge className="shrink-0 whitespace-nowrap" tone="red">
            Masked {video ? "video" : "voice"}
          </Badge>
        </header>

        <div className="relative flex min-h-[180px] shrink grow basis-[300px] items-center justify-center overflow-hidden bg-deep sm:basis-[420px]">
          {video && remoteStream && (
            <video autoPlay className="h-full max-h-[62vh] w-full object-contain" playsInline ref={remoteVideoRef} />
          )}
          {(!video || !remoteStream) && (
            <div
              className={cn(
                "flex flex-col items-center gap-3 px-6 py-6 text-center sm:py-10",
                selfViewVisible && "pr-24 sm:pr-32",
              )}
            >
              <span
                aria-hidden="true"
                className="grid h-20 w-20 place-items-center rounded-full bg-primary/30 font-display text-[24px] font-extrabold text-cream ring-4 ring-cream/10"
              >
                {initials}
              </span>
              <p className="font-display text-[14px] font-bold text-cream" role={phase === "error" ? "alert" : undefined}>
                {statusText}
              </p>
              {!terminal && (
                <p className="max-w-sm text-[11.5px] leading-5 text-cream/70">
                  {video
                    ? "Video connects browser to browser. Nothing is recorded."
                    : "Voice connects browser to browser. Nothing is recorded."}
                </p>
              )}
            </div>
          )}
          {video && (
            <video
              autoPlay
              className={cn(
                "absolute bottom-3 right-3 h-20 w-16 rounded-xl border border-cream/20 bg-black object-cover shadow-lg sm:h-28 sm:w-20",
                !selfViewVisible && "hidden",
              )}
              muted
              playsInline
              ref={localVideoRef}
            />
          )}
          {!video && <audio autoPlay ref={remoteAudioRef} />}
        </div>

        <footer className="flex items-center justify-center gap-2 border-t border-line px-4 py-3">
          {!terminal && (
            <>
              <button
                aria-label={muted ? "Unmute microphone" : "Mute microphone"}
                aria-pressed={muted}
                className={controlCls(muted)}
                onClick={toggleMute}
                type="button"
              >
                {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              </button>
              {video && (
                <button
                  aria-label={cameraOff ? "Turn camera on" : "Turn camera off"}
                  aria-pressed={cameraOff}
                  className={controlCls(cameraOff)}
                  onClick={toggleCamera}
                  type="button"
                >
                  {cameraOff ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                </button>
              )}
            </>
          )}
          <button
            className="inline-flex h-11 items-center gap-2 rounded-full bg-danger px-6 text-[12.5px] font-bold text-white transition hover:opacity-90"
            onClick={() => void endCall()}
            type="button"
          >
            <PhoneOff className="h-4 w-4" /> {terminal ? "Close" : "End call"}
          </button>
        </footer>
      </div>
    </div>
  )
}
