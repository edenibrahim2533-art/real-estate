#!/usr/bin/env node
// Commission engine functional audit against a live server and Postgres.
// Covers percentages, milestone releases, concurrency, reversals, received-funds cap,
// authorization, transaction rollback and wallet payout separation.
// Usage: node scripts/commission-audit.mjs [baseUrl]
const BASE = process.argv[2] || "http://127.0.0.1:3000"

import { readFileSync } from "node:fs"
let envText = ""
try { envText = readFileSync(".env.development.local", "utf8") } catch {}
for (const line of envText.split(/\r?\n/)) {
  const m = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"|"$/g, "")
}
const { Client } = await import("pg")
const db = new Client({ connectionString: process.env.DATABASE_URL })
await db.connect()
const q = async (sql, params = []) => (await db.query(sql, params)).rows

let PASS = 0, FAIL = 0
function step(name, cond, extra = "") {
  if (cond) { PASS++; console.log(`PASS ${name}`) }
  else { FAIL++; console.log(`FAIL ${name} ${extra}`) }
}

async function login(email, password = "demo123") {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.token) throw new Error(`login ${email} failed ${res.status}`)
  return { token: body.token, user: body.user }
}
async function api(token, method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method, headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => ({})) }
}

const TS = Date.now().toString(36)
const startIso = new Date().toISOString()
const projectId = `pr-audit-${TS}`
const unitId = `unit-audit-${TS}`
let reservationId = null
let realUnitId = null
let contractId = null
let splitId = null
const manualSplitIds = []
const payoutTxIds = []
const walletSnapshots = new Map()

async function snapshotWallets(userIds) {
  for (const id of userIds) {
    if (walletSnapshots.has(id)) continue
    const rows = await q("SELECT balance_etb, pending_etb FROM wallets WHERE user_id=$1", [id])
    walletSnapshots.set(id, rows[0] ? { balance: Number(rows[0].balance_etb), pending: Number(rows[0].pending_etb) } : null)
  }
}
async function walletOf(userId) {
  const rows = await q("SELECT balance_etb, pending_etb FROM wallets WHERE user_id=$1", [userId])
  return rows[0] ? { balance: Number(rows[0].balance_etb), pending: Number(rows[0].pending_etb) } : { balance: 0, pending: 0 }
}
async function cleanup() {
  try {
    const contractIds = contractId ? [contractId] : []
    const splitIds = [...new Set([splitId, ...manualSplitIds].filter(Boolean))]
    const userIds = [...walletSnapshots.keys()]
    await q("DELETE FROM wallet_transactions WHERE created_at >= $1 AND user_id = ANY($2)", [startIso, userIds])
    if (splitIds.length) {
      await q("DELETE FROM commission_entries WHERE split_id = ANY($1)", [splitIds])
      await q("DELETE FROM commission_splits WHERE id = ANY($1)", [splitIds])
    }
    if (contractIds.length) {
      await q("DELETE FROM contract_events WHERE contract_id = ANY($1)", [contractIds])
      await q("DELETE FROM contracts WHERE id = ANY($1)", [contractIds])
    }
    if (reservationId) await q("DELETE FROM reservations WHERE id=$1", [reservationId])
    if (realUnitId) await q("DELETE FROM units WHERE id=$1", [realUnitId])
    await q("DELETE FROM project_milestones WHERE project_id=$1", [projectId])
    await q("DELETE FROM projects WHERE id=$1", [projectId])
    for (const [userId, snapshot] of walletSnapshots) {
      if (snapshot === null) await q("DELETE FROM wallets WHERE user_id=$1", [userId])
      else await q("UPDATE wallets SET balance_etb=$2, pending_etb=$3 WHERE user_id=$1", [userId, snapshot.balance, snapshot.pending])
    }
  } catch (error) {
    console.error("cleanup warning", error)
  }
}

try {
  const admin = await login("admin@demo.com")
  const developer = await login("developer@demo.com")
  const owner = await login("owner@demo.com")
  const agent = await login("agent@demo.com")
  const buyer = await login("buyer@demo.com")
  const walletUsers = [admin.user.id, developer.user.id, owner.user.id, agent.user.id, buyer.user.id]
  await snapshotWallets(walletUsers)

  // --- project, unit, 4 milestones ---
  const project = await api(developer.token, "POST", "/api/projects", {
    name: `Commission Audit ${TS}`,
    description: "Commission audit project.",
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Audit" },
    totalUnits: 2,
    priceFromEtb: 4000000,
    completionDate: "2028-12-31",
    status: "pre-construction",
    images: ["/images/audit-project.jpg"],
  })
  step("developer creates audit project", project.status === 201)
  await q("UPDATE projects SET id=$2 WHERE id=$1", [project.body.project.id, projectId])
  step("project id pinned for audit", (await q("SELECT id FROM projects WHERE id=$1", [projectId])).length === 1)
  const unit = await api(developer.token, "POST", `/api/projects/${projectId}/units`, {
    unitNumber: `C-${TS}`, block: "C", floor: 2, unitType: "2BR", bedrooms: 2, bathrooms: 2, areaSqm: 90, priceEtb: 4000000,
  })
  step("developer adds audit unit", unit.status === 201)
  realUnitId = unit.body.unit?.id
  step("audit unit created", Boolean(realUnitId))
  const milestoneIds = []
  for (let index = 1; index <= 4; index++) {
    const ms = await api(developer.token, "POST", `/api/projects/${projectId}/milestones`, {
      title: `Milestone ${index}`, description: "Audit", status: "planned", progressPercent: 0, sortOrder: index,
    })
    milestoneIds.push(ms.body.milestone?.id)
  }
  step("four milestones created", milestoneIds.every(Boolean))

  // authorization for milestone updates
  step("buyer cannot update milestone (403)", (await api(buyer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed" })).status === 403)
  step("owner cannot update milestone (403)", (await api(owner.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed" })).status === 403)
  step("agent cannot update milestone (403)", (await api(agent.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed" })).status === 403)

  // --- reserve, contract, sign, pay ---
  const reservation = await api(buyer.token, "POST", "/api/reservations", { unitId: realUnitId, amountEtb: 400000, holdHours: 72 })
  step("buyer reserves audit unit", reservation.status === 201)
  reservationId = reservation.body.reservation?.id
  const convert = await api(buyer.token, "PATCH", `/api/reservations/${reservationId}`, { action: "convert" })
  contractId = convert.body.contract?.id
  step("reservation converts to contract", convert.status === 200 && Boolean(contractId))
  const contractRow = (await q("SELECT price_etb, reservation_etb, amount_due_etb, commission, status FROM contracts WHERE id=$1", [contractId]))[0]
  step("contract price 4,000,000 / deposit 400,000 / due 3,600,000", Number(contractRow.price_etb) === 4000000 && Number(contractRow.reservation_etb) === 400000 && Number(contractRow.amount_due_etb) === 3600000)
  const commission = contractRow.commission
  const pctTotal = commission.ownerPct + commission.listingAgentPct + commission.buyerAgentPct + commission.platformPct
  step("contract commission percentages total 100", pctTotal === 100, JSON.stringify(commission))
  await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "review" })
  const sign = await api(buyer.token, "POST", `/api/contracts/${contractId}`, {
    action: "sign", method: "drawn", signerName: buyer.user.name || "Abebe Kebede", consent: true, image: "data:image/png;base64,iVBORw0KGgo=",
  })
  step("buyer signs contract", sign.status === 200 && sign.body.contract?.status === "payment", JSON.stringify(sign.body).slice(0, 100))
  const pay = await api(buyer.token, "POST", `/api/contracts/${contractId}`, { action: "pay", method: "Bank Transfer" })
  step("buyer records completion payment", pay.status === 200 && pay.body.contract?.status === "completed", JSON.stringify(pay.body).slice(0, 120))

  const splitRows = await q("SELECT id, status, gross_etb FROM commission_splits WHERE deal_id=$1", [contractId])
  splitId = splitRows[0]?.id
  step("project contract creates one split", splitRows.length === 1 && Number(splitRows[0].gross_etb) === 4000000)
  const entries = await q("SELECT id, role, party_user_id, percent, amount_etb, paid_etb, status FROM commission_entries WHERE split_id=$1 ORDER BY role", [splitId])
  step("split entries sum exactly to the sale price", entries.reduce((sum, e) => sum + Number(e.amount_etb), 0) === 4000000)
  step("every split entry has a wallet user id", entries.length > 0 && entries.every((e) => Boolean(e.party_user_id)))
  step("platform share is linked to the platform admin wallet", entries.some((e) => e.role === "platform" && e.party_user_id === admin.user.id))
  step("no commission released before any milestone completes", entries.every((e) => Number(e.paid_etb) === 0) && splitRows[0].status === "pending")
  const ownerEntry = entries.find((e) => e.role === "owner")
  const platformEntry = entries.find((e) => e.role === "platform")
  const ownerAmount = Number(ownerEntry.amount_etb)
  const platformAmount = Number(platformEntry.amount_etb)
  step("owner is 98% and platform 2% when no listing/buyer agent is linked", ownerAmount === 3920000 && platformAmount === 80000, `${ownerAmount}/${platformAmount}`)

  // --- partial milestone release ---
  let r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed", progressPercent: 100 })
  step("milestone 1 completes", r.status === 200)
  let e1 = (await q("SELECT paid_etb, status FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  step("25% tranche released after 1 of 4 milestones (partial, pending)", Number(e1.paid_etb) === 980000 && e1.status === "pending", JSON.stringify(e1))
  step("split stays pending while partially released", (await q("SELECT status FROM commission_splits WHERE id=$1", [splitId]))[0].status === "pending")

  // --- concurrency: simultaneous milestone updates cannot double-pay ---
  const concurrent = []
  for (let i = 0; i < 6; i++) {
    concurrent.push(api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[1]}`, { status: "completed", progressPercent: 100 }))
    concurrent.push(api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[2]}`, { status: "completed", progressPercent: 100 }))
  }
  const concurrentResults = await Promise.all(concurrent)
  step("12 simultaneous milestone updates all return 200", concurrentResults.every((x) => x.status === 200), concurrentResults.map((x) => x.status).join(","))
  const afterRace = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  const expected3of4 = Math.floor((3920000 * 3) / 4)
  step("concurrent releases pay the 3/4 target exactly once", Number(afterRace.paid_etb) === expected3of4, `${afterRace.paid_etb} vs ${expected3of4}`)
  const concurrentNet = await q(
    "SELECT COALESCE(SUM(amount_etb),0)::bigint AS net FROM wallet_transactions WHERE user_id=$1 AND created_at >= $2 AND kind IN ('commission','commission_reversal') AND reference LIKE $3",
    [developer.user.id, startIso, `split:${splitId}:%`],
  )
  step("wallet credits for the owner equal the 3/4 target (no duplicate payout)", Number(concurrentNet[0].net) === expected3of4, String(concurrentNet[0].net))
  const duplicateRefs = await q(
    "SELECT reference, COUNT(*)::int AS c FROM wallet_transactions WHERE created_at >= $1 AND kind='commission' AND reference LIKE $2 GROUP BY reference HAVING COUNT(*) > 1",
    [startIso, `split:${splitId}:%`],
  )
  step("no duplicate wallet credit reference exists", duplicateRefs.length === 0, JSON.stringify(duplicateRefs))

  // --- received funds cap + reversal when funds are lower ---
  await q("UPDATE contracts SET payment_amount_etb=0 WHERE id=$1", [contractId])
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "in_progress" })
  step("milestone reversal accepted when wallets hold the funds", r.status === 200, JSON.stringify(r.body).slice(0, 120))
  const capped = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  // received = reservation 400,000 = 10% of price -> cap = 10% of entry, lower than the 50% milestone target
  step("release is capped by recorded received funds (10%)", Number(capped.paid_etb) === 392000, JSON.stringify(capped))
  const cappedPlatform = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [platformEntry.id]))[0]
  step("platform release is capped by received funds too", Number(cappedPlatform.paid_etb) === 8000, JSON.stringify(cappedPlatform))
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed", progressPercent: 100 })
  const stillCapped = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  step("completing more milestones cannot exceed the received-funds cap", Number(stillCapped.paid_etb) === 392000)
  await q("UPDATE contracts SET payment_amount_etb=3600000 WHERE id=$1", [contractId])
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed", progressPercent: 100 })
  const restored = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  step("release resumes to the milestone target after receipts are restored", Number(restored.paid_etb) === expected3of4, JSON.stringify(restored))

  // --- final milestone settles the split ---
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[3]}`, { status: "completed", progressPercent: 100 })
  step("milestone 4 completes", r.status === 200)
  const fullOwner = (await q("SELECT paid_etb, status FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  const fullPlatform = (await q("SELECT paid_etb, status FROM commission_entries WHERE id=$1", [platformEntry.id]))[0]
  const settledSplit = (await q("SELECT status FROM commission_splits WHERE id=$1", [splitId]))[0]
  step("final milestone releases the full balance", Number(fullOwner.paid_etb) === 3920000 && Number(fullPlatform.paid_etb) === 80000)
  step("all entries settled and split marked settled", fullOwner.status === "settled" && fullPlatform.status === "settled" && settledSplit.status === "settled")

  // --- transaction rollback when a reversal cannot debit ---
  const developerWalletBefore = await walletOf(developer.user.id)
  const platformWalletBefore = await walletOf(admin.user.id)
  await q("UPDATE wallets SET balance_etb=0 WHERE user_id=$1", [developer.user.id])
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[3]}`, { status: "in_progress" })
  step("reversal is refused when the wallet cannot cover the clawback (409)", r.status === 409, `${r.status} ${JSON.stringify(r.body).slice(0, 100)}`)
  const afterRefusal = (await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  const msAfterRefusal = (await q("SELECT status FROM project_milestones WHERE id=$1", [milestoneIds[3]]))[0]
  const platformWalletAfterRefusal = await walletOf(admin.user.id)
  step("failed reversal rolls back milestone and commission rows", Number(afterRefusal.paid_etb) === 3920000 && msAfterRefusal.status === "completed")
  step("failed reversal rolls back the platform wallet debit", platformWalletAfterRefusal.balance === platformWalletBefore.balance && platformWalletAfterRefusal.pending === platformWalletBefore.pending)
  // restore the owner wallet and perform a real milestone reversal
  await q("UPDATE wallets SET balance_etb=$2 WHERE user_id=$1", [developer.user.id, developerWalletBefore.balance])
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[3]}`, { status: "in_progress" })
  step("milestone reversal completes when funds are available", r.status === 200, JSON.stringify(r.body).slice(0, 100))
  const reversedOwner = (await q("SELECT paid_etb, status FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0]
  const reopenedSplit = (await q("SELECT status FROM commission_splits WHERE id=$1", [splitId]))[0]
  step("reversal claws back one milestone tranche (75%, split pending)", Number(reversedOwner.paid_etb) === expected3of4 && reversedOwner.status === "pending" && reopenedSplit.status === "pending", JSON.stringify(reversedOwner))
  r = await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[3]}`, { status: "completed", progressPercent: 100 })
  step("re-completing the milestone re-releases the tranche", r.status === 200 && Number((await q("SELECT paid_etb FROM commission_entries WHERE id=$1", [ownerEntry.id]))[0].paid_etb) === 3920000)

  // --- milestone deletion guard and auth for splits ---
  step("milestone delete is refused after commission release (409)", (await api(developer.token, "DELETE", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`)).status === 409)
  step("non-admin cannot settle a commission split (403)", (await api(buyer.token, "PATCH", `/api/commissions/${splitId}`, { action: "settle" })).status === 403)
  step("non-admin cannot reverse a commission split (403)", (await api(developer.token, "PATCH", `/api/commissions/${splitId}`, { action: "reverse" })).status === 403)

  // --- admin reversal for cancellation / refund ---
  const walletBeforeReverse = await walletOf(developer.user.id)
  const reverse = await api(admin.token, "PATCH", `/api/commissions/${splitId}`, { action: "reverse", reason: "audit refund" })
  step("admin reverses a settled split", reverse.status === 200 && reverse.body.split?.status === "reversed", JSON.stringify(reverse.body).slice(0, 120))
  const zeroEntries = await q("SELECT paid_etb, status FROM commission_entries WHERE split_id=$1", [splitId])
  step("reversal resets every entry to paid 0", zeroEntries.every((e) => Number(e.paid_etb) === 0 && e.status === "pending"))
  const walletAfterReverse = await walletOf(developer.user.id)
  step("reversal debits the released commission from the wallet", walletBeforeReverse.balance - walletAfterReverse.balance === 3920000, `${walletBeforeReverse.balance} -> ${walletAfterReverse.balance}`)
  await api(developer.token, "PATCH", `/api/projects/${projectId}/milestones/${milestoneIds[0]}`, { status: "completed", progressPercent: 100 })
  const noRecredit = await q("SELECT paid_etb FROM commission_entries WHERE split_id=$1", [splitId])
  step("reversed split is never credited again by milestone updates", noRecredit.every((e) => Number(e.paid_etb) === 0))

  // --- manual four-party split: percentages, all four wallets credited ---
  const fourParty = await api(admin.token, "POST", "/api/commissions", {
    dealId: `audit-deal-${TS}`,
    propertyTitle: `Four Party Audit ${TS}`,
    salePriceEtb: 1000000,
    commissionPercent: 10,
    parties: [
      { role: "owner", name: "Owner", userId: owner.user.id, percent: 40 },
      { role: "listing_agent", name: "Listing agent", userId: agent.user.id, percent: 25 },
      { role: "buyer_agent", name: "Buyer agent", userId: buyer.user.id, percent: 20 },
      { role: "platform", name: "Platform", userId: admin.user.id, percent: 15 },
    ],
  })
  step("admin creates a four-party split (gross 100,000)", fourParty.status === 201 && Number(fourParty.body.split?.grossEtb) === 100000, JSON.stringify(fourParty.body).slice(0, 100))
  const manualSplit = fourParty.body.split
  manualSplitIds.push(manualSplit?.id)
  const manualEntries = manualSplit?.entries ?? []
  step("four party entries created", manualEntries.length === 4)
  step("manual party percentages total 100", manualEntries.reduce((sum, e) => sum + Number(e.percent), 0) === 100)
  step("four-party amounts match 40/25/20/15% exactly", [40000, 25000, 20000, 15000].every((value) => manualEntries.some((e) => Number(e.amountEtb) === value)))
  const ownerBefore = await walletOf(owner.user.id)
  const agentBefore = await walletOf(agent.user.id)
  const buyerBefore = await walletOf(buyer.user.id)
  const adminBefore = await walletOf(admin.user.id)
  step("non-admin cannot settle manual split (403)", (await api(owner.token, "PATCH", `/api/commissions/${manualSplit.id}`, { action: "settle" })).status === 403)
  const settleManual = await api(admin.token, "PATCH", `/api/commissions/${manualSplit.id}`, { action: "settle" })
  step("admin settles the four-party split", settleManual.status === 200 && settleManual.body.split?.status === "settled", JSON.stringify(settleManual.body).slice(0, 100))
  const ownerAfter = await walletOf(owner.user.id)
  const agentAfter = await walletOf(agent.user.id)
  const buyerAfter = await walletOf(buyer.user.id)
  const adminAfter = await walletOf(admin.user.id)
  step("all four party wallets receive their exact share",
    ownerAfter.balance - ownerBefore.balance === 40000 &&
    agentAfter.balance - agentBefore.balance === 25000 &&
    buyerAfter.balance - buyerBefore.balance === 20000 &&
    adminAfter.balance - adminBefore.balance === 15000,
    `${ownerAfter.balance - ownerBefore.balance}/${agentAfter.balance - agentBefore.balance}/${buyerAfter.balance - buyerBefore.balance}/${adminAfter.balance - adminBefore.balance}`)
  step("re-settling a settled split is refused (409)", (await api(admin.token, "PATCH", `/api/commissions/${manualSplit.id}`, { action: "settle" })).status === 409)

  // --- wallet credit vs external payout ---
  const buyerStart = await walletOf(buyer.user.id)
  const req = await api(buyer.token, "POST", "/api/wallet", { amountEtb: 1000 })
  payoutTxIds.push(req.body.transaction?.id)
  const buyerReserved = await walletOf(buyer.user.id)
  step("payout request is recorded as pending, not paid", req.status === 201 && req.body.transaction?.status === "pending" && req.body.transaction?.kind === "payout_request")
  step("balance is unchanged; the amount is reserved in pending", buyerReserved.balance === buyerStart.balance && buyerReserved.pending === buyerStart.pending + 1000, JSON.stringify(buyerReserved))
  step("non-admin cannot mark a payout paid (403)", (await api(buyer.token, "PATCH", `/api/wallet/payouts/${req.body.transaction.id}`, { action: "paid", externalReference: "X" })).status === 403)
  step("payout paid requires an external transfer reference (400)", (await api(admin.token, "PATCH", `/api/wallet/payouts/${req.body.transaction.id}`, { action: "paid" })).status === 400)
  const paidPayout = await api(admin.token, "PATCH", `/api/wallet/payouts/${req.body.transaction.id}`, { action: "paid", externalReference: `BANK-${TS}` })
  const buyerPaid = await walletOf(buyer.user.id)
  step("admin confirms the external payout and balance drops", paidPayout.status === 200 && paidPayout.body.transaction?.status === "paid" && buyerPaid.balance === buyerStart.balance - 1000 && buyerPaid.pending === buyerStart.pending, JSON.stringify(paidPayout.body))
  const req2 = await api(buyer.token, "POST", "/api/wallet", { amountEtb: 500 })
  payoutTxIds.push(req2.body.transaction?.id)
  step("second payout request reserves 500", req2.status === 201 && (await walletOf(buyer.user.id)).pending === buyerStart.pending + 500)
  const rejected = await api(admin.token, "PATCH", `/api/wallet/payouts/${req2.body.transaction.id}`, { action: "rejected" })
  const buyerRejected = await walletOf(buyer.user.id)
  step("rejected payout returns the reserved amount", rejected.status === 200 && rejected.body.transaction?.status === "cancelled" && buyerRejected.balance === buyerStart.balance - 1000 && buyerRejected.pending === buyerStart.pending)
  step("over-balance payout request is refused", (await api(buyer.token, "POST", "/api/wallet", { amountEtb: 999999999 })).status === 400)

  // --- blocked/failed payments never credit a wallet ---
  const buyerBlockedBefore = await walletOf(buyer.user.id)
  const blocked = await api(buyer.token, "POST", "/api/payments", { provider: "chapa", reference: `CAUDIT-${TS}`, amountEtb: 5000 })
  step("unconfigured gateway payment is blocked and does not credit a wallet", (blocked.status === 503 || blocked.status === 409) && JSON.stringify(await walletOf(buyer.user.id)) === JSON.stringify(buyerBlockedBefore))

  // --- audit chain still valid after all commission movements ---
  const audit = await api(admin.token, "GET", "/api/audit")
  step("audit chain valid after commission audit", audit.body?.chain?.valid === true)

  console.log(`\nRESULT PASS=${PASS} FAIL=${FAIL}`)
} catch (error) {
  console.error("FATAL", error)
  FAIL++
} finally {
  await cleanup()
  await db.end()
  process.exit(FAIL > 0 ? 1 : 0)
}
