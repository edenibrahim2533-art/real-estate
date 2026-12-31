#!/usr/bin/env node
// Final proposal-completion audit. Runs against a live dev server and the local Postgres DB.
// Usage: node scripts/final-audit.mjs [baseUrl]
const BASE = process.argv[2] || "http://127.0.0.1:3000"

// --- env + DB ---------------------------------------------------------------
import { readFileSync } from "node:fs"
let envText = ""
try { envText = readFileSync(".env.development.local", "utf8") } catch {}
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "")
}
import { createHmac } from "node:crypto"
const { Client } = await import("pg")
const db = new Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
const q = async (sql, params = []) => (await db.query(sql, params)).rows

// --- helpers ----------------------------------------------------------------
let PASS = 0, FAIL = 0
const results = []
function step(name, cond, extra = "") {
  if (cond) { PASS++; console.log(`PASS ${name}`) }
  else { FAIL++; console.log(`FAIL ${name} ${extra}`) }
  results.push({ name, pass: Boolean(cond), extra })
}
function eq(a, b) { return String(a) === String(b) }

async function login(email, password = "demo123") {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.token) throw new Error(`login ${email} failed ${res.status}: ${JSON.stringify(body)}`)
  return { token: body.token, user: body.user }
}
async function api(token, method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => ({})) }
}
async function pub(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method, headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => ({})) }
}

const TS = Date.now().toString(36)
const unique = (p) => `${p}-${TS}`
const log = (...a) => console.log(...a)

try {
  // --- 1. security & auth ---------------------------------------------------
  const admin = await login("admin@demo.com")
  const owner = await login("owner@demo.com")
  const agent = await login("agent@demo.com")
  const buyer = await login("buyer@demo.com")
  const developer = await login("developer@demo.com")

  // RBAC
  step("unauth /api/leases -> 401", (await fetch(`${BASE}/api/leases`)).status === 401)
  step("buyer /api/admin/users -> 403", (await api(buyer.token, "GET", "/api/admin/users")).status === 403)
  step("buyer /api/reports -> 403", (await api(buyer.token, "GET", "/api/reports")).status === 403)
  step("buyer /api/admin/messaging -> 403", (await api(buyer.token, "GET", "/api/admin/messaging")).status === 403)
  step("agent /api/admin/users -> 403", (await api(agent.token, "GET", "/api/admin/users")).status === 403)

  // payments blocked + no secrets leaked
  const payments = await api(buyer.token, "GET", "/api/payments")
  step("/api/payments returns providers", Array.isArray(payments.body.providers) && payments.body.providers.length === 4)
  const chapaStatus = payments.body.providers.find((p) => p.id === "chapa")
  step("chapa checkout not ready without key", chapaStatus && chapaStatus.checkoutReady === false)
  step("/api/payments no secret values", !JSON.stringify(payments.body).includes("CHASECK-") && !JSON.stringify(payments.body).includes("secret"))
  const payBlocked = await api(buyer.token, "POST", "/api/payments", { provider: "chapa", reference: `AUDIT-${TS}`, amountEtb: 1000 })
  step("chapa payment intent blocked 503", payBlocked.status === 503 || payBlocked.status === 409)
  const webhookBad = await pub("POST", "/api/payments/webhook/chapa", { event: "charge.success" })
  step("chapa webhook bad signature rejected", webhookBad.status === 401 || webhookBad.status === 503)

  // audit chain
  const audit = await api(admin.token, "GET", "/api/audit")
  step("audit chain valid", audit.body?.chain?.valid === true)

  // MFA round trip
  const enroll = await api(buyer.token, "POST", "/api/auth/mfa")
  step("MFA enroll returns secret", typeof enroll.body.secret === "string" && enroll.body.secret.length > 20)
  // compute TOTP in node using mfa helper via dynamic import of compiled? import src via ts? Use inline base32+HMAC
  function totpAt(secret, counter) {
    const clean = secret.toUpperCase().replace(/[^A-Z2-7]/g, "")
    let bits = 0, value = 0, bytes = []
    for (const c of clean) {
      const idx = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(c)
      if (idx < 0) continue
      value = (value << 5) | idx; bits += 5
      if (bits >= 8) { bytes.push((value >>> (bits - 8)) & 255); bits -= 8 }
    }
    const key = Buffer.from(bytes)
    const msg = Buffer.alloc(8)
    msg.writeUInt32BE(Math.floor(counter / 2 ** 32), 0)
    msg.writeUInt32BE(counter % 2 ** 32, 4)
    const digest = createHmac("sha1", key).update(msg).digest()
    const off = digest[digest.length - 1] & 0x0f
    const bin = ((digest[off] & 0x7f) << 24) | ((digest[off + 1] & 0xff) << 16) | ((digest[off + 2] & 0xff) << 8) | (digest[off + 3] & 0xff)
    return String(bin % 10 ** 6).padStart(6, "0")
  }
  const code = totpAt(enroll.body.secret, Math.floor(Date.now() / 1000 / 30))
  const confirm = await api(buyer.token, "PUT", "/api/auth/mfa", { code })
  step("MFA confirm returns 8 recovery codes", Array.isArray(confirm.body.recoveryCodes) && confirm.body.recoveryCodes.length === 8)
  // login with MFA
  const mfaChallenge = await pub("POST", "/api/auth/login", { email: "buyer@demo.com", password: "demo123" })
  step("MFA login challenge", mfaChallenge.body.mfaRequired === true)
  const mfaLogin = await pub("POST", "/api/auth/login", { email: "buyer@demo.com", password: "demo123", mfaCode: code })
  step("MFA login with code succeeds", mfaLogin.body.success === true && !!mfaLogin.body.token)
  // disable MFA
  if (mfaLogin.body.token) {
    const disable = await api(mfaLogin.body.token, "DELETE", "/api/auth/mfa", { code: totpAt(enroll.body.secret, Math.floor(Date.now() / 1000 / 30)) })
    step("MFA disable succeeds", disable.body.success === true)
  }

  // --- 2. property registration + verification ------------------------------
  const propTitle = unique("Audit Villa")
  const createProp = await api(owner.token, "POST", "/api/properties", {
    title: propTitle,
    description: "Audit property created for final verification.",
    purpose: "sale",
    propertyType: "villa",
    priceEtb: 8500000,
    areaSqm: 200,
    bedrooms: 4,
    bathrooms: 3,
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Audit Park", region: "Addis Ababa", woreda: "03", kebele: "05", houseNumber: "12" },
    images: ["/images/audit-photo.jpg"],
    media: { panoramas: [{ image: "/images/audit-pano.jpg", label: "Living room" }], video: { poster: "/images/audit-poster.jpg", durationSeconds: 45, qualities: [{ label: "720p", src: "/uploads/audit-tour.mp4" }] } },
    amenities: ["Garden"],
  })
  step("owner creates property -> 201", createProp.status === 201)
  const prop = createProp.body.property
  const propId = prop?.id
  const propSlug = prop?.slug
  step("property has Ethiopian address + media", !!prop?.location?.region && Array.isArray(prop?.media?.panoramas) && prop.media.panoramas.length === 1)

  // DB check
  const dbProp = await q("SELECT status, media::text FROM properties WHERE id=$1", [propId])
  step("DB property status pending_review", dbProp[0]?.status === "pending_review")
  step("DB property panorama stored", (dbProp[0]?.media || "").includes("audit-pano.jpg"))

  // authorization: buyer cannot create; buyer cannot moderate
  const buyerCreate = await api(buyer.token, "POST", "/api/properties", { title: "X", description: "x", purpose: "sale", propertyType: "house", priceEtb: 100, areaSqm: 10, location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "X", region: "Addis Ababa" }, images: ["/i.jpg"] })
  step("buyer create property -> 403", buyerCreate.status === 403)
  const buyerMod = await api(buyer.token, "PATCH", `/api/properties/${propId}`, { status: "published" })
  step("buyer moderate property -> 403", buyerMod.status === 403)
  const ownerMod = await api(owner.token, "PATCH", `/api/properties/${propId}`, { status: "published" })
  step("owner (non-admin) moderate -> 403", ownerMod.status === 403)

  // admin verifies + publishes
  const adminMod = await api(admin.token, "PATCH", `/api/properties/${propId}`, { status: "published", cartaVerified: true })
  step("admin publishes + Carta verifies", adminMod.status === 200 && adminMod.body.property?.status === "published" && adminMod.body.property?.cartaVerified === true)
  const dbProp2 = await q("SELECT status, carta_verified FROM properties WHERE id=$1", [propId])
  step("DB property published & carta verified", dbProp2[0]?.status === "published" && dbProp2[0]?.carta_verified === true)
  const pubGet = await pub("GET", `/api/properties/${propSlug || propId}`)
  step("public can read published property", pubGet.status === 200)

  // --- 3. hybrid agents, multi-agent, cross-company -------------------------
  const reg2 = await pub("POST", "/api/auth/register", { firstName: "Audit", lastName: "Agent", email: `auditagent${TS}@demo.com`, phone: "+251911000000", password: "demo123", role: "agent" })
  step("register second agent", reg2.status === 201 || reg2.status === 200)
  const agent2Login = await login(`auditagent${TS}@demo.com`)
  const agent2 = agent2Login.user
  step("agent2 login ok", !!agent2Login.token)

  // agent applies to represent owner's property
  const apply = await api(agent2Login.token, "POST", "/api/agents/applications", { targetType: "property", targetId: propId, message: "Audit apply" })
  step("agent applies to represent property", apply.status === 201, JSON.stringify(apply.body).slice(0,120))
  const appId = apply.body.application?.id
  const decide = await api(owner.token, "PATCH", `/api/agents/applications/${appId}`, { decision: "approved" })
  step("owner approves agent application", decide.status === 200)
  const dbAssign = await q("SELECT status FROM agent_assignments WHERE property_id=$1 AND agent_user_id=$2", [propId, agent2.id])
  step("DB active assignment created", dbAssign.length > 0 && dbAssign[0].status === "active")

  // assigned agent can edit listing (authorization)
  const agentEdit = await api(agent2Login.token, "PATCH", `/api/properties/${propId}`, { description: "Audit property edited by assigned agent." })
  step("assigned agent edits listing -> 200", agentEdit.status === 200)
  // non-assigned demo agent cannot edit
  const demoAgentEdit = await api(agent.token, "PATCH", `/api/properties/${propId}`, { description: "should fail" })
  step("non-assigned agent edit -> 403", demoAgentEdit.status === 403)

  // cross-company collaboration
  const collab = await api(agent.token, "POST", "/api/collaborations", { toAgentId: agent2.id, propertyId: propId, splitPercent: 40, message: "Audit collab" })
  step("cross-company collaboration created", collab.status === 201)
  const dbCollab = await q("SELECT id FROM collaborations WHERE from_agent_id=$1 AND to_agent_id=$2", [agent.user.id, agent2.id])
  step("DB collaboration row exists", dbCollab.length > 0)

  // --- 4. KYC verification -----------------------------------------------
  const kyc = await api(agent2Login.token, "POST", "/api/kyc", { idType: "national_id", idNumber: `AUD${TS}`, documentUrl: "/uploads/audit-id.pdf" })
  step("agent2 submits KYC", kyc.status === 201, JSON.stringify(kyc.body).slice(0,120))
  const kycId = kyc.body.submission?.id
  const kycReview = await api(admin.token, "PATCH", `/api/kyc/${kycId}`, { status: "verified", notes: "Audit verified" })
  step("admin verifies KYC", kycReview.status === 200)
  const dbKyc = await q("SELECT kyc_status FROM users WHERE id=$1", [agent2.id])
  step("DB user kyc_status verified", dbKyc[0]?.kyc_status === "verified")

  // --- 5. referral attribution -------------------------------------------
  const ref = await api(agent.token, "POST", "/api/referrals", { label: "Audit referral" })
  step("agent creates referral code", ref.status === 201)
  const refCode = ref.body.referral?.code
  const click = await pub("POST", "/api/referrals/event", { code: refCode })
  step("referral click tracked", click.status === 200 || click.status === 204 || click.status === 201)
  const regBuyer2 = await pub("POST", "/api/auth/register", { firstName: "Audit", lastName: "Buyer", email: `auditbuyer${TS}@demo.com`, password: "demo123", role: "buyer", referralCode: refCode })
  step("register buyer with referral code", regBuyer2.status === 201 || regBuyer2.status === 200)
  const dbRef = await q("SELECT referred_by_code FROM users WHERE email=$1", [`auditbuyer${TS}@demo.com`])
  step("DB user referred_by_code set", dbRef[0]?.referred_by_code === refCode)
  const dbRefEvent = await q("SELECT id FROM referral_events WHERE referral_code=$1 AND kind='signup'", [refCode])
  step("DB referral signup event recorded", dbRefEvent.length > 0)

  // --- 6. off-plan project + unit + milestone -----------------------------
  const devProj = await api(developer.token, "POST", "/api/projects", {
    name: unique("Audit Project"),
    description: "Audit off-plan project.",
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Rwanda" },
    totalUnits: 10,
    priceFromEtb: 9000000,
    completionDate: "2028-12-31",
    status: "pre-construction",
    images: ["/images/audit-project.jpg"],
  })
  step("developer creates project -> 201", devProj.status === 201)
  const projectId = devProj.body.project?.id
  const projectSlug = devProj.body.project?.slug
  const unit = await api(developer.token, "POST", `/api/projects/${projectId}/units`, { unitNumber: "AUD-101", block: "A", floor: 1, unitType: "2BR", bedrooms: 2, bathrooms: 2, areaSqm: 95, priceEtb: 9500000 })
  step("developer adds unit -> 201", unit.status === 201)
  const unitId = unit.body.unit?.id
  const ms = await api(developer.token, "POST", `/api/projects/${projectId}/milestones`, { title: "Audit milestone", description: "Foundation", status: "in_progress", progressPercent: 30, plannedDate: "2027-06-30" })
  step("developer adds milestone -> 201", ms.status === 201)
  const milestoneId = ms.body.milestone?.id
  const dbProj = await q("SELECT slug FROM projects WHERE id=$1", [projectId])
  step("DB project slug stored", !!dbProj[0]?.slug)
  const pubProj = await pub("GET", `/projects/${projectSlug}`)
  step("public project page 200", pubProj.status === 200)
  const pubUnits = await pub("GET", `/api/projects/${projectId}/units`)
  step("public units list 200", pubUnits.status === 200 && Array.isArray(pubUnits.body.units))

  // --- 7. reservation + unit hold ---------------------------------------
  const resv = await api(buyer.token, "POST", "/api/reservations", { unitId, amountEtb: 50000, holdHours: 72 })
  step("buyer reserves unit -> 201", resv.status === 201)
  const reservationId = resv.body.reservation?.id
  const dbResv = await q("SELECT status FROM reservations WHERE id=$1", [reservationId])
  step("DB reservation held", dbResv[0]?.status === "held")
  const dbUnit = await q("SELECT status FROM units WHERE id=$1", [unitId])
  step("DB unit status held", dbUnit[0]?.status === "held")

  // --- 8. e-contract sale + OTP + payment + commission ---------------------
  const convert = await api(buyer.token, "PATCH", `/api/reservations/${reservationId}`, { action: "convert" })
  step("reservation convert -> contract", convert.status === 200 && !!convert.body.contract?.id)
  const contractId = convert.body.contract?.id
  const review = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "review" })
  step("buyer reviews contract", review.status === 200 && review.body.contract?.status === "signature")
  const otp = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "otp" })
  step("contract OTP issued (demo)", otp.status === 200 && otp.body.delivery === "demo" && typeof otp.body.demoCode === "string")
  const wrongSign = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "sign", method: "otp", signerName: "Abebe Kebede", consent: true, code: "000000" })
  step("wrong OTP rejected 400", wrongSign.status === 400)
  const sign = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "sign", method: "otp", signerName: "Abebe Kebede", consent: true, code: otp.body.demoCode })
  step("buyer signs contract with OTP", sign.status === 200 && sign.body.contract?.status === "payment")
  const dbContract = await q("SELECT status, signature_method FROM contracts WHERE id=$1", [contractId])
  step("DB contract status payment + otp signature", dbContract[0]?.status === "payment" && dbContract[0]?.signature_method === "otp")
  const pay = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "pay", method: "Bank Transfer" })
  step("buyer pays contract -> completed", pay.status === 200 && pay.body.contract?.status === "completed")
  const dbContract2 = await q("SELECT status, payment_reference FROM contracts WHERE id=$1", [contractId])
  step("DB contract completed with reference", dbContract2[0]?.status === "completed" && !!dbContract2[0]?.payment_reference)
  const dbSplit = await q("SELECT id, status FROM commission_splits WHERE deal_id=$1", [contractId])
  step("commission split created", dbSplit.length === 1)
  step("project split waits for milestones (pending at 0 completed)", dbSplit[0]?.status === "pending")
  const dbEntriesBefore = await q("SELECT paid_etb FROM commission_entries WHERE split_id=$1", [dbSplit[0]?.id])
  step("no commission paid before a milestone completes", dbEntriesBefore.every((e) => Number(e.paid_etb) === 0))
  const completeMs = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneId}`, { status: "completed", progressPercent: 100 })
  step("developer completes the project milestone", completeMs.status === 200)
  const dbSplitAfter = await q("SELECT id, status FROM commission_splits WHERE deal_id=$1", [contractId])
  step("commission split settled after final milestone", dbSplitAfter[0]?.status === "settled")
  const dbEntries = await q("SELECT role, party_user_id, status FROM commission_entries WHERE split_id=$1", [dbSplit[0]?.id])
  step("commission entries all have wallets", dbEntries.length >= 2 && dbEntries.every((e) => Boolean(e.party_user_id)))
  step("commission entries settled", dbEntries.every((e) => e.status === "settled"))
  const dbWalletTx = await q("SELECT COUNT(*)::int AS c FROM wallet_transactions WHERE reference LIKE $1", [`split:${dbSplit[0]?.id}:%`])
  step("wallet transactions recorded for split", dbWalletTx[0]?.c > 0)

  // --- 9. offer agreement contract ---------------------------------------
  const offer = await api(buyer.token, "POST", "/api/offers", { propertyId: propId, amountEtb: 8000000, financing: "cash", message: "Audit offer" })
  step("buyer submits offer -> 201", offer.status === 201)
  const offerId = offer.body.offer?.id
  const acceptOffer = await api(owner.token, "PATCH", `/api/offers/${offerId}`, { action: "accept" })
  step("owner accepts offer", acceptOffer.status === 200 && acceptOffer.body.offer?.status === "accepted")
  const offerContract = await api(owner.token, "POST", "/api/contracts", { kind: "offer", offerId })
  step("offer agreement contract created", offerContract.status === 201)
  const ocId = offerContract.body.contract?.id
  await api(buyer.token, "POST", `/api/contracts/${ocId}`, { action: "review" })
  const drawnSign = await api(buyer.token, "POST", `/api/contracts/${ocId}`, { action: "sign", method: "drawn", signerName: "Abebe Kebede", consent: true, image: "data:image/png;base64,iVBORw0KGgo=" })
  step("buyer signs offer agreement (drawn)", drawnSign.status === 200 && drawnSign.body.contract?.status === "completed")
  const dbOc = await q("SELECT kind, status FROM contracts WHERE id=$1", [ocId])
  step("DB offer contract completed", dbOc[0]?.kind === "offer" && dbOc[0]?.status === "completed")
  const docHtml = await fetch(`${BASE}/api/contracts/${ocId}/document?format=html&doc=offer-agreement`, { headers: { Authorization: `Bearer ${buyer.token}` } })
  step("contract document HTML 200", docHtml.status === 200)
  const docText = await docHtml.text()
  step("contract document contains Amharic", /[አ-፿]/.test(docText))

  // --- 10. agency mandate contract ---------------------------------------
  const mandate = await api(owner.token, "POST", "/api/contracts", { kind: "mandate", propertyId: propId, agentUserId: agent2.id, commissionPct: 2.5, durationMonths: 12 })
  step("mandate contract created", mandate.status === 201)
  const mId = mandate.body.contract?.id
  await api(agent2Login.token, "POST", `/api/contracts/${mId}`, { action: "review" })
  const mSign = await api(agent2Login.token, "POST", `/api/contracts/${mId}`, { action: "sign", method: "drawn", signerName: agent2.name, consent: true, image: "data:image/png;base64,iVBORw0KGgo=" })
  step("agent signs mandate (drawn)", mSign.status === 200 && mSign.body.contract?.status === "completed", JSON.stringify(mSign.body).slice(0,120))
  const dbMandate = await q("SELECT kind, status FROM contracts WHERE id=$1", [mId])
  step("DB mandate completed", dbMandate[0]?.kind === "mandate" && dbMandate[0]?.status === "completed")
  const dbAssign2 = await q("SELECT status FROM agent_assignments WHERE property_id=$1 AND agent_user_id=$2", [propId, agent2.id])
  step("mandate activated assignment", dbAssign2.some((r) => r.status === "active"))

  // --- 11. rental management ---------------------------------------------
  const lease = await api(owner.token, "POST", "/api/leases", { propertyId: propId, propertyTitle: propTitle, unitLabel: "AUD-101", tenantEmail: "buyer@demo.com", rentEtb: 25000, depositEtb: 50000, startDate: "2027-01-01", endDate: "2027-12-31", noticeDays: 60 })
  step("owner creates lease -> 201", lease.status === 201)
  const leaseId = lease.body.lease?.id
  const dbLease = await q("SELECT status FROM leases WHERE id=$1", [leaseId])
  step("DB lease active", dbLease[0]?.status === "active")
  const dbPayments = await q("SELECT COUNT(*)::int AS c FROM lease_payments WHERE lease_id=$1", [leaseId])
  step("lease generates rent schedule", dbPayments[0]?.c >= 12)
  const payRent = await api(buyer.token, "PATCH", `/api/leases/${leaseId}`, { action: "pay", method: "Bank Transfer" })
  step("tenant pays rent instalment", payRent.status === 200)
  const dbPaid = await q("SELECT COUNT(*)::int AS c FROM lease_payments WHERE lease_id=$1 AND status='paid'", [leaseId])
  step("DB rent payment recorded paid", dbPaid[0]?.c >= 1)
  const reqRenew = await api(buyer.token, "PATCH", `/api/leases/${leaseId}`, { action: "request_renewal" })
  step("tenant requests renewal", reqRenew.status === 200)
  const renew = await api(owner.token, "PATCH", `/api/leases/${leaseId}`, { action: "renew", months: 12 })
  step("owner renews lease", renew.status === 200)
  const dbLease2 = await q("SELECT status FROM leases WHERE id=$1", [leaseId])
  step("DB lease renewed", dbLease2[0]?.status === "renewed")
  // lease e-contract
  const leaseContract = await api(owner.token, "POST", "/api/contracts", { kind: "lease", leaseId })
  step("lease e-contract created", leaseContract.status === 201)
  const lcId = leaseContract.body.contract?.id
  await api(buyer.token, "POST", `/api/contracts/${lcId}`, { action: "review" })
  const lcSign = await api(buyer.token, "POST", `/api/contracts/${lcId}`, { action: "sign", method: "drawn", signerName: "Abebe Kebede", consent: true, image: "data:image/png;base64,iVBORw0KGgo=" })
  step("tenant signs lease contract", lcSign.status === 200 && lcSign.body.contract?.status === "completed")
  const dbLc = await q("SELECT kind, status FROM contracts WHERE id=$1", [lcId])
  step("DB lease contract completed", dbLc[0]?.kind === "lease" && dbLc[0]?.status === "completed")
  const tenantLeases = await api(buyer.token, "GET", "/api/leases")
  step("tenant portal lists leases", Array.isArray(tenantLeases.body.leases) && tenantLeases.body.leases.length > 0)

  // --- 12. subscriptions & monetization ----------------------------------
  const sub = await api(agent.token, "POST", "/api/subscriptions", { plan: "pro" })
  step("agent subscribes (pro)", sub.status === 201)
  const dbSub = await q("SELECT plan, status FROM subscriptions WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1", [agent.user.id])
  step("DB subscription active", dbSub[0]?.plan === "pro" && dbSub[0]?.status === "active", JSON.stringify(dbSub))
  const boost = await api(owner.token, "POST", "/api/boosts", { propertyId: propId, tier: "basic", days: 7 })
  step("owner boosts listing", boost.status === 201)
  const dbBoost = await q("SELECT tier FROM boosts WHERE property_id=$1", [propId])
  step("DB boost row exists", dbBoost.length > 0)
  const credit = await api(agent.token, "POST", "/api/credits", { packId: "pack_25" })
  step("agent buys credit pack", credit.status === 201)
  const dbCredit = await q("SELECT delta FROM credit_ledger WHERE user_id=$1 ORDER BY created_at DESC LIMIT 1", [agent.user.id])
  step("DB credit ledger entry exists", dbCredit.length > 0)
  const adminBadge = await api(admin.token, "POST", "/api/badges", { userId: agent.user.id, badge: "verified_agent" })
  step("admin grants badge", adminBadge.status === 201 || adminBadge.status === 200)
  const dbBadge = await q("SELECT badge FROM user_badges WHERE user_id=$1", [agent.user.id])
  step("DB badge stored", dbBadge.length > 0)

  // --- 13. dispatch + timed fallback -------------------------------------
  await api(agent.token, "PUT", "/api/agents/availability", { status: "available", areas: ["Bole", "Audit Park"], lat: 9.01, lng: 38.76 })
  await api(agent2Login.token, "PUT", "/api/agents/availability", { status: "available", areas: ["Bole", "Audit Park"], lat: 9.02, lng: 38.77 })
  const disp = await api(owner.token, "POST", "/api/agents/dispatch", { action: "create", propertyId: propId, fallbackMinutes: 1 })
  step("owner creates dispatch", disp.status === 201)
  const taskId = disp.body.task?.id
  const dbTask = await q("SELECT status, candidate_ids, current_index FROM dispatch_tasks WHERE id=$1", [taskId])
  step("DB dispatch task offered", dbTask[0]?.status === "offered")
  step("dispatch has >=1 candidate", Array.isArray(dbTask[0]?.candidate_ids) && dbTask[0].candidate_ids.length >= 1)
  // accept by the currently offered agent (map candidate id to token)
  const offeredAgentId = dbTask[0].candidate_ids[dbTask[0].current_index]
  const offeredToken = offeredAgentId === agent.user.id ? agent.token : offeredAgentId === agent2.id ? agent2Login.token : null
  if (offeredToken) {
    const accept = await api(offeredToken, "POST", `/api/agents/dispatch/${taskId}`, { action: "accept" })
    step("offered agent accepts dispatch", accept.status === 200 && accept.body.task?.status === "accepted")
  }
  // timed fallback: create a second task then decline to escalate
  const disp2 = await api(owner.token, "POST", "/api/agents/dispatch", { action: "create", propertyId: propId, fallbackMinutes: 1 })
  // if property already has an open task, disp2 returns the same task; cancel first
  if (disp2.body.task?.status === "offered" && disp2.body.task?.id === taskId) {
    await api(owner.token, "POST", "/api/agents/dispatch", { action: "cancel", taskId })
  }
  const disp3 = await api(owner.token, "POST", "/api/agents/dispatch", { action: "create", propertyId: propId, fallbackMinutes: 1 })
  step("second dispatch created", disp3.status === 201 || disp3.status === 200)
  const task2 = disp3.body.task?.id
  const dbTask2 = await q("SELECT candidate_ids, current_index FROM dispatch_tasks WHERE id=$1", [task2])
  if (dbTask2[0]?.candidate_ids?.length >= 2) {
    const firstId = dbTask2[0].candidate_ids[0]
    const firstToken = firstId === agent.user.id ? agent.token : firstId === agent2.id ? agent2Login.token : null
    if (firstToken) {
      const decl = await api(firstToken, "POST", `/api/agents/dispatch/${task2}`, { action: "decline" })
      step("decline escalates to next agent", decl.status === 200 && (decl.body.task?.status === "offered" || decl.body.task?.status === "exhausted"))
    }
  }
  // timed escalation via DB backdate + cron
  const openTask = await q("SELECT id FROM dispatch_tasks WHERE property_id=$1 AND status='offered' LIMIT 1", [propId])
  if (openTask[0]) {
    await db.query("UPDATE dispatch_tasks SET next_escalation_at=$1 WHERE id=$2", [new Date(Date.now() - 60000).toISOString(), openTask[0].id])
    const cron = await pub("GET", "/api/cron/maintenance")
    step("cron maintenance runs", cron.status === 200 && cron.body.ok === true)
  }

  // --- 14. virtual tours & valuation -------------------------------------
  const val = await pub("GET", `/api/valuation?propertyId=${propId}`)
  step("valuation API returns data", val.status === 200)
  const val2 = await pub("GET", `/api/valuation?price=8500000&annualRent=600000`)
  step("rental yield API returns data", val2.status === 200)

  // --- 15. calls + masked chat -------------------------------------------
  const conv = await api(buyer.token, "POST", "/api/conversations", { participantId: agent.user.id, subject: "Audit chat" })
  step("conversation created", conv.status === 201)
  const convId = conv.body.conversation?.id
  const msg = await api(buyer.token, "POST", `/api/conversations/${convId}`, { body: "Audit hello" })
  step("masked message sent", msg.status === 201)
  const startCall = await api(buyer.token, "POST", "/api/calls", { conversationId: convId, kind: "video" })
  step("call starts ringing", startCall.status === 201 && startCall.body.call?.status === "ringing")
  const callId = startCall.body.call?.id
  const answer = await api(agent.token, "PATCH", `/api/calls/${callId}`, { action: "answer", answer: { type: "answer", sdp: "v=0\r\nanswer" } })
  step("callee answers call", answer.status === 200 && answer.body.call?.status === "active")
  const end = await api(buyer.token, "PATCH", `/api/calls/${callId}`, { action: "end" })
  step("call ends", end.status === 200 && end.body.call?.status === "ended")
  const dbCall = await q("SELECT status FROM call_sessions WHERE id=$1", [callId])
  step("DB call session ended", dbCall[0]?.status === "ended")

  // --- 16. security: audit + OTP production fail-closed check ---------------
  const health = await pub("GET", "/api/health")
  step("health endpoint ok", health.status === 200 && health.body.status === "ok")

  // --- 17. pages smoke ------------------------------------------------------
  const buyerPages = ["/customer", "/customer/offers", "/customer/reservations", "/customer/contracts", "/customer/favorites", "/customer/notifications", "/customer/viewings", "/customer/transactions", "/customer/leads", "/tenant", "/tenant/payments", "/tenant/lease", "/tenant/market-intelligence"]
  const ownerPages = ["/owner", "/owner/properties", "/owner/add-property", "/owner/agents", "/owner/approvals", "/owner/verification", "/owner/finance", "/owner/finance/offers", "/owner/finance/reservations", "/owner/finance/payments", "/owner/finance/payouts", "/owner/finance/leases", "/owner/finance/transactions", "/owner/security", "/owner/settings", "/owner/dispatch", "/owner/intelligence"]
  const agentPages = ["/agent", "/agent/properties", "/agent/availability", "/agent/dispatch", "/agent/leads", "/agent/offers", "/agent/viewings", "/agent/finance", "/agent/finance/commissions", "/agent/finance/leases", "/agent/finance/payments", "/agent/finance/referrals", "/agent/finance/reservations", "/agent/reports", "/agent/subscription", "/agent/credits", "/agent/settings", "/agent/applications", "/agent/approvals", "/agent/collaborations"]
  const adminPages = ["/admin", "/admin/listings", "/admin/moderation", "/admin/approvals", "/admin/offers", "/admin/appointments", "/admin/leads", "/admin/notifications", "/admin/security", "/admin/owners", "/admin/agents", "/admin/agencies", "/admin/developers", "/admin/customers", "/admin/commissions", "/admin/contracts", "/admin/messages", "/admin/messaging", "/admin/payments", "/admin/rentals", "/admin/reports", "/admin/reviews", "/admin/settings", "/admin/subscriptions"]
  const publicPages = ["/", "/search", "/map", "/agents", "/agencies", "/developers", "/projects", `/projects/${projectSlug}`, `/projects/${projectSlug}/units`, `/projects/${projectSlug}/progress`, `/projects/${projectSlug}/floor-plans`, `/projects/${projectSlug}/location`, `/projects/${projectSlug}/developer`, "/saved", "/mobile"]
  async function checkPages(token, pages, label) {
    let bad = 0
    for (const p of pages) {
      const r = await fetch(`${BASE}${p}`, { headers: { Cookie: `ee_session=${token}` } })
      const t = await r.text()
      const ok = r.status === 200 && !t.includes("Application error") && !t.includes("__next_error__")
      if (!ok) { bad++; console.log(`PAGE FAIL ${label} ${p} -> ${r.status}`) }
    }
    step(`${label} pages all 200 (${pages.length})`, bad === 0)
  }
  await checkPages(buyer.token, buyerPages, "buyer")
  await checkPages(owner.token, ownerPages, "owner")
  await checkPages(agent.token, agentPages, "agent")
  await checkPages(admin.token, adminPages, "admin")
  // public pages with EN then AM
  let pubBad = 0
  for (const p of publicPages) {
    const r = await fetch(`${BASE}${p}`)
    if (r.status !== 200) { pubBad++; console.log(`PUB PAGE FAIL ${p} -> ${r.status}`) }
  }
  step(`public pages all 200 (${publicPages.length})`, pubBad === 0)
  // Amharic rendering check
  const am = await fetch(`${BASE}/`, { headers: { Cookie: "ee_lang=am" } })
  const amText = await am.text()
  step("Amharic home renders Ge'ez", /[አ-፿]/.test(amText))

  console.log(`\nRESULT PASS=${PASS} FAIL=${FAIL}`)
  await db.end()
  process.exit(FAIL > 0 ? 1 : 0)
} catch (e) {
  console.error("FATAL", e)
  try { await db.end() } catch {}
  process.exit(2)
}
