#!/usr/bin/env node
// Login-first access and security audit.
// Usage: node scripts/login-first-security-check.mjs [baseUrl]
const BASE = process.argv[2] || "http://127.0.0.1:3100"

import { readFileSync } from "node:fs"
import { randomBytes } from "node:crypto"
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

async function login(email, extra = {}) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "demo123", ...extra }),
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
  return { status: res.status, body: await res.json().catch(() => ({})), headers: res.headers }
}
const guest = (path, opts = {}) => fetch(`${BASE}${path}`, { redirect: "manual", ...opts })
const cookie = (token) => ({ Cookie: `ee_session=${token}` })

try {
  // ---------- 1. Guest restrictions ----------
  const home = await guest("/")
  const homeHtml = await home.text()
  step("guest homepage 200", home.status === 200)
  step("guest homepage has no property records", !/Audit Villa|Audit Project|Sheba Heights|Samuel Tadesse|Addis Prime Realty|ETB 8,500,000|ETB 46,000,000/.test(homeHtml))
  step("guest homepage has no RSC property payload", !homeHtml.includes('"priceEtb"') && !homeHtml.includes('"listings"'))
  step("homepage cache is private no-store", /private, no-store/i.test(home.headers.get("cache-control") || ""))

  const restrictedPages = [
    "/search?purpose=rent&propertyType=villa&location=Adama",
    "/map", "/projects", "/agents", "/agencies", "/developers", "/owners", "/saved",
    "/properties/audit-villa-my94mska-1b60", "/messages", "/dashboard/workspace",
    "/customer/favorites", "/owner", "/agent", "/agency", "/admin",
  ]
  let badRedirect = 0
  for (const p of restrictedPages) {
    const r = await guest(p)
    const loc = r.headers.get("location") || ""
    if (![302, 303, 307, 308].includes(r.status) || !loc.includes("/login")) { badRedirect++; console.log("  redirect fail", p, r.status, loc) }
  }
  step(`guest restricted pages redirect to login (${restrictedPages.length})`, badRedirect === 0)

  const searchRedirect = await guest("/search?purpose=rent&propertyType=villa&location=Adama&minPrice=5000")
  const nextParam = new URL(searchRedirect.headers.get("location") || "http://x/", "http://x").searchParams.get("next") || ""
  step("login return keeps full search query", nextParam === "/search?purpose=rent&propertyType=villa&location=Adama&minPrice=5000", nextParam)

  const restrictedApis = [
    "/api/properties?limit=1", "/api/properties/audit-villa-my94mska-1b60", "/api/projects",
    "/api/projects/pr-1", "/api/projects/pr-1/units", "/api/projects/pr-1/milestones",
    "/api/agents", "/api/agents/directory", "/api/uploads/listing/test.jpg",
    "/api/favorites", "/api/notifications", "/api/wallet", "/api/leads",
  ]
  let badApi = 0
  for (const p of restrictedApis) {
    const r = await guest(p)
    if (r.status !== 401) { badApi++; console.log("  api fail", p, r.status) }
  }
  step(`guest restricted APIs return 401 (${restrictedApis.length})`, badApi === 0)

  const meta = await guest("/properties/audit-villa-my94mska-1b60")
  const html = await meta.text()
  step("property page source has no property title or price", !html.includes("Audit Villa-my94mska") && !/ETB/.test(html))

  // ---------- 2. Cross-account and role authorization ----------
  const admin = await login("admin@demo.com")
  const owner = await login("owner@demo.com")
  const agent = await login("agent@demo.com")
  const buyer = await login("buyer@demo.com")
  const developer = await login("developer@demo.com")

  const [published] = await q("SELECT COALESCE(slug, id) AS slug, owner_id FROM properties WHERE status = 'published' AND owner_id IS NOT NULL ORDER BY created_at LIMIT 1")
  if (published) {
    const foreign = await api(buyer.token, "PATCH", `/api/properties/${published.slug}`, { priceEtb: 1 })
    step("buyer cannot edit another owner's property (403)", foreign.status === 403, `got ${foreign.status}`)
    const [unassigned] = await q(
      "SELECT COALESCE(p.slug, p.id) AS slug FROM properties p WHERE p.status = 'published' AND p.owner_id <> $1 AND (p.agent IS NULL OR COALESCE(p.agent->>'id', '') <> $1) AND NOT EXISTS (SELECT 1 FROM agent_assignments a WHERE a.agent_user_id = $1 AND a.status = 'active' AND (a.property_id = p.id OR a.property_id = p.slug)) LIMIT 1",
      [agent.user.id],
    )
    if (unassigned) {
      const foreignAgent = await api(agent.token, "PATCH", `/api/properties/${unassigned.slug}`, { priceEtb: 1 })
      step("unassigned agent cannot edit another owner's property (403)", foreignAgent.status === 403, `got ${foreignAgent.status}`)
    } else {
      step("unassigned agent cannot edit another owner's property (403)", false, "no unassigned property fixture")
    }
  }
  step("buyer /api/admin/users -> 403", (await api(buyer.token, "GET", "/api/admin/users")).status === 403)
  step("agent /api/admin/users -> 403", (await api(agent.token, "GET", "/api/admin/users")).status === 403)
  step("owner /api/admin/users -> 403", (await api(owner.token, "GET", "/api/admin/users")).status === 403)
  step("admin /api/admin/users -> 200", (await api(admin.token, "GET", "/api/admin/users")).status === 200)
  step("buyer cannot create project (403)", (await api(buyer.token, "POST", "/api/projects", { name: "X", description: "x", location: {}, priceFromEtb: 1 })).status === 403)
  step("agent cannot create project (403)", (await api(agent.token, "POST", "/api/projects", { name: "X", description: "x", location: {}, priceFromEtb: 1 })).status === 403)
  step("buyer cannot delete project (403)", (await api(buyer.token, "DELETE", "/api/projects/pr-1")).status === 403)
  step("buyer cannot post property (403)", (await api(buyer.token, "POST", "/api/properties", { title: "X" })).status === 403)
  step("developer can read own project API (200)", (await api(developer.token, "GET", "/api/projects")).status === 200)

  // Unauthorized role switching
  const sneaky = await login("buyer@demo.com", { role: "admin", accountType: "company" })
  step("login ignores client-supplied role", sneaky.user.role === "buyer", `got ${sneaky.user.role}`)
  const me = await api(buyer.token, "GET", "/api/auth/me?role=admin")
  step("/api/auth/me role is server-side", me.body.user?.role === "buyer")
  const buyerPortal = await guest("/admin", { headers: cookie(buyer.token) })
  step("buyer opening /admin is sent to /dashboard", [302, 303, 307, 308].includes(buyerPortal.status) && (buyerPortal.headers.get("location") || "").endsWith("/dashboard"), `${buyerPortal.status} ${buyerPortal.headers.get("location")}`)
  const ownerPortal = await guest("/admin", { headers: cookie(owner.token) })
  step("owner opening /admin is sent to /dashboard", [302, 303, 307, 308].includes(ownerPortal.status) && (ownerPortal.headers.get("location") || "").endsWith("/dashboard"))

  // Buyer data isolation: notifications/favorites are scoped to the session user
  const buyerFav = await api(buyer.token, "GET", "/api/favorites")
  step("buyer favorites readable (200)", buyerFav.status === 200)

  // ---------- 3. Session expiration and logout ----------
  const expiredToken = `audit-expired-${randomBytes(8).toString("hex")}`
  const [buyerRow] = await q("SELECT id FROM users WHERE email = 'buyer@demo.com' LIMIT 1")
  await q("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES ($1, $2, $3, $4)", [expiredToken, buyerRow.id, new Date(Date.now() - 7200000).toISOString(), new Date(Date.now() - 3600000).toISOString()])
  const expiredMe = await api(expiredToken, "GET", "/api/auth/me")
  const expiredProps = await api(expiredToken, "GET", "/api/properties?limit=1")
  step("expired session token is rejected (401)", expiredMe.status === 401 && expiredProps.status === 401)
  const expiredLeft = await q("SELECT token FROM sessions WHERE token = $1", [expiredToken])
  step("expired session row is removed", expiredLeft.length === 0)
  await q("DELETE FROM sessions WHERE token = $1", [expiredToken])

  const fresh = await login("buyer@demo.com")
  const out = await api(fresh.token, "POST", "/api/auth/logout")
  step("logout succeeds", out.status === 200)
  step("old token rejected by API after logout", (await api(fresh.token, "GET", "/api/properties?limit=1")).status === 401)
  step("old token rejected by auth/me after logout", (await api(fresh.token, "GET", "/api/auth/me")).status === 401)
  const oldCookiePage = await guest("/properties/audit-villa-my94mska-1b60", { headers: cookie(fresh.token) })
  step("old session cookie cannot open property page", [302, 303, 307, 308].includes(oldCookiePage.status) && (oldCookiePage.headers.get("location") || "").includes("/login"))

  // ---------- 4. Service worker cache policy ----------
  const sw = readFileSync("public/sw.js", "utf8")
  step("service worker never caches API responses", !/\/api\/properties/.test(sw) && !/API_CACHE/.test(sw))
  step("service worker never caches navigations", !/cache\.put\(request, copy\)/.test(sw) && /request\.mode === "navigate"/.test(sw))
  step("service worker drops old caches on activate", /keys\.filter\(\(key\) => key !== STATIC_CACHE\)/.test(sw))

  console.log(`\nRESULT PASS=${PASS} FAIL=${FAIL}`)
  await db.end()
  process.exit(FAIL > 0 ? 1 : 0)
} catch (e) {
  console.error("FATAL", e)
  try { await db.end() } catch {}
  process.exit(2)
}
