/**
 * End-to-end API smoke for masked calls against a running server.
 * Usage: node scripts/smoke-calls.mjs [baseUrl]   (default http://localhost:3000)
 */
const BASE = process.argv[2] || "http://localhost:3000"
let failures = 0
const check = (name, condition, extra = "") => {
  if (condition) console.log(`PASS ${name}`)
  else {
    failures += 1
    console.log(`FAIL ${name} ${extra}`)
  }
}

async function login(email) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "demo123" }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`login ${email} failed: ${JSON.stringify(body)}`)
  return body
}

async function api(token, method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => ({})) }
}

const buyer = await login("buyer@demo.com")
const agent = await login("agent@demo.com")
const admin = await login("admin@demo.com")

const conv = await api(buyer.token, "POST", "/api/conversations", {
  participantId: agent.user.id,
  subject: "Call API smoke",
})
check("conversation created", conv.status === 201 && conv.body.conversation?.id, JSON.stringify(conv.body))
const conversationId = conv.body.conversation.id

const badKind = await api(buyer.token, "POST", "/api/calls", { conversationId, kind: "conference" })
check("invalid kind rejected 400", badKind.status === 400, JSON.stringify(badKind))

const start = await api(buyer.token, "POST", "/api/calls", { conversationId, kind: "video" })
check("start call 201 ringing", start.status === 201 && start.body.call?.status === "ringing", JSON.stringify(start.body))
const callId = start.body.call?.id
const maskedAlias = start.body.call?.peerAlias
check("caller sees masked peer alias", Boolean(maskedAlias) && !String(maskedAlias).includes("@"), String(maskedAlias))

const busy = await api(buyer.token, "POST", "/api/calls", { conversationId, kind: "voice" })
check("second call in same conversation 409", busy.status === 409, JSON.stringify(busy))

const incoming = await api(agent.token, "GET", "/api/calls?active=1")
const inList = incoming.body.calls?.find((call) => call.id === callId)
check("callee sees incoming ringing call", inList?.role === "callee" && inList?.status === "ringing", JSON.stringify(incoming.body))
check("incoming call exposes no personal contact details", !JSON.stringify(inList ?? {}).includes("buyer@demo.com"), JSON.stringify(inList))

const intruder = await api(admin.token, "GET", `/api/calls/${callId}`)
check("third user gets 404", intruder.status === 404, JSON.stringify(intruder))

const sdpOffer = "v=0\r\no=- 1 1 IN IP4 127.0.0.1\r\ns=-\r\nt=0 0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\na=ice-ufrag:abcd"
const calleeOffer = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "offer", offer: { type: "offer", sdp: sdpOffer } })
check("callee cannot send offer 403", calleeOffer.status === 403, JSON.stringify(calleeOffer))

const offer = await api(buyer.token, "PATCH", `/api/calls/${callId}`, {
  action: "offer",
  offer: { type: "offer", sdp: sdpOffer, injected: "x" },
})
check("caller offer accepted", offer.status === 200 && offer.body.call?.status === "ringing", JSON.stringify(offer.body))
const offered = offer.body.call?.offer
check(
  "offer sanitized to type+sdp",
  offered?.type === "offer" && offered?.sdp === `${sdpOffer}\r\n` && Object.keys(offered ?? {}).sort().join(",") === "sdp,type",
  JSON.stringify(offered),
)

const badOffer = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "offer", offer: { type: "answer", sdp: "v=0" } })
check("mismatched offer type rejected 400", badOffer.status === 400, JSON.stringify(badOffer))

const answerByCaller = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "answer", answer: { type: "answer", sdp: "v=0\r\nanswer" } })
check("caller cannot answer 403", answerByCaller.status === 403, JSON.stringify(answerByCaller))

const declineByCaller = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "decline" })
check("caller cannot decline 403", declineByCaller.status === 403, JSON.stringify(declineByCaller))

const candidate = { candidate: "candidate:1 1 udp 2122260223 192.0.2.1 54400 typ host", sdpMid: "0", sdpMLineIndex: 0 }
const badCandidate = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "candidate", candidate: { candidate: "" } })
check("empty candidate rejected 400", badCandidate.status === 400, JSON.stringify(badCandidate))

const answer = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "answer", answer: { type: "answer", sdp: "v=0\r\nanswer" } })
check("callee answer activates call", answer.status === 200 && answer.body.call?.status === "active" && Boolean(answer.body.call?.acceptedAt), JSON.stringify(answer.body))

const calleeCandidate = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "candidate", candidate })
const callerCandidate = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "candidate", candidate })
check("both sides can post candidates", calleeCandidate.status === 200 && callerCandidate.status === 200, JSON.stringify({ calleeCandidate, callerCandidate }))

const callerView = await api(buyer.token, "GET", `/api/calls/${callId}`)
const calleeView = await api(agent.token, "GET", `/api/calls/${callId}`)
check("caller sees callee candidate + answer", callerView.body.call?.peerCandidates?.length === 1 && callerView.body.call?.answer?.type === "answer", JSON.stringify(callerView.body))
check("callee sees caller candidate + offer", calleeView.body.call?.peerCandidates?.length === 1 && calleeView.body.call?.offer?.type === "offer", JSON.stringify(calleeView.body))
check("candidate sanitizer drops unknown fields", !JSON.stringify(calleeView.body.call?.peerCandidates).includes("injected"), JSON.stringify(calleeView.body.call?.peerCandidates))

const endActive = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "end" })
check("end active call", endActive.status === 200 && endActive.body.call?.status === "ended" && endActive.body.call?.endReason === "Ended", JSON.stringify(endActive.body))

// Declining during the ring on a fresh call
const start2 = await api(buyer.token, "POST", "/api/calls", { conversationId, kind: "voice" })
check("new call starts after ending", start2.status === 201 && start2.body.call?.kind === "voice", JSON.stringify(start2.body))
const call2 = start2.body.call?.id
const declineByCaller2 = await api(buyer.token, "PATCH", `/api/calls/${call2}`, { action: "decline" })
check("caller cannot decline new call 403", declineByCaller2.status === 403, JSON.stringify(declineByCaller2))
const declined = await api(agent.token, "PATCH", `/api/calls/${call2}`, { action: "decline" })
check("callee decline works", declined.status === 200 && declined.body.call?.status === "declined", JSON.stringify(declined.body))
const afterDecline = await api(buyer.token, "GET", `/api/calls/${call2}`)
check("caller sees declined status", afterDecline.body.call?.status === "declined", JSON.stringify(afterDecline.body))

// Caller cancels a ringing call
const start3 = await api(buyer.token, "POST", "/api/calls", { conversationId, kind: "video" })
const call3 = start3.body.call?.id
const cancel = await api(buyer.token, "PATCH", `/api/calls/${call3}`, { action: "end" })
check("caller cancel sets ended/Cancelled", cancel.status === 200 && cancel.body.call?.status === "ended" && cancel.body.call?.endReason === "Cancelled", JSON.stringify(cancel.body))
const calleeSeeCancel = await api(agent.token, "GET", `/api/calls/${call3}`)
check("callee sees cancelled call", calleeSeeCancel.body.call?.status === "ended" && calleeSeeCancel.body.call?.endReason === "Cancelled", JSON.stringify(calleeSeeCancel.body))

const endAgain = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "end" })
check("end is idempotent", endAgain.status === 200 && endAgain.body.call?.status === "ended", JSON.stringify(endAgain.body))

const afterEndCandidate = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "candidate", candidate })
check("candidate on ended call 409", afterEndCandidate.status === 409, JSON.stringify(afterEndCandidate))

const history = await api(buyer.token, "GET", "/api/calls")
check(
  "history lists calls with masked aliases",
  (history.body.calls?.length ?? 0) >= 3 && history.body.calls.every((call) => call.peerAlias && !call.peerAlias.includes("@")),
  JSON.stringify(history.body.calls?.map((call) => call.status)),
)

console.log(failures ? `\n${failures} FAILURES` : "\nALL PASS")
process.exit(failures ? 1 : 0)
