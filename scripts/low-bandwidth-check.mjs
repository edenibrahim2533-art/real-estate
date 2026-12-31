// Offline / low-bandwidth evidence check.
// Runs against a started EthioEstate server (production build preferred):
//   BASE_URL=http://127.0.0.1:3100 node scripts/low-bandwidth-check.mjs
// Measures page/API payload sizes, estimates load time on slow networks and
// verifies the PWA manifest, service worker and offline fallback page.

import { gzipSync } from "node:zlib"

const BASE = (process.env.BASE_URL || "http://127.0.0.1:3000").replace(/\/$/, "")

// Slow 2G: 400 kbps down (~50 kB/s), 500 ms RTT. Slow 3G: 1.6 Mbps (~200 kB/s), 300 ms RTT.
const PROFILES = [
  { name: "Slow 2G (400 kbps, 500 ms RTT)", bytesPerSec: 50 * 1024, rttSec: 0.5 },
  { name: "Slow 3G (1.6 Mbps, 300 ms RTT)", bytesPerSec: 200 * 1024, rttSec: 0.3 },
]

const results = []
const checks = []

function check(name, pass, detail) {
  checks.push({ name, pass, detail })
}

async function measure(path, options = {}) {
  const started = performance.now()
  const res = await fetch(`${BASE}${path}`, { headers: { "Accept-Encoding": "gzip" }, ...options })
  const buf = Buffer.from(await res.arrayBuffer())
  const ms = Math.round(performance.now() - started)
  const gzip = gzipSync(buf).length
  return { path, status: res.status, ok: res.ok, raw: buf.length, gzip, ms, body: buf, headers: res.headers }
}

const kb = (n) => `${(n / 1024).toFixed(1)} kB`
const estimates = (gzipBytes) =>
  PROFILES.map((p) => ({
    profile: p.name,
    seconds: (gzipBytes / p.bytesPerSec + p.rttSec).toFixed(1),
  }))

function fail(message) {
  console.error(`FAIL: ${message}`)
  process.exitCode = 1
}

async function main() {
  // 1. PWA manifest
  const manifest = await measure("/manifest.webmanifest")
  let manifestJson = null
  try {
    manifestJson = JSON.parse(manifest.body.toString("utf8"))
  } catch {
    manifestJson = null
  }
  check(
    "Web app manifest is served and complete",
    manifest.ok && manifestJson?.name && manifestJson?.start_url && manifestJson?.display === "standalone" && (manifestJson?.icons?.length ?? 0) >= 2,
    `status=${manifest.status}, name="${manifestJson?.name ?? ""}", icons=${manifestJson?.icons?.length ?? 0}`,
  )

  // 2. Service worker
  const sw = await measure("/sw.js")
  const swText = sw.body.toString("utf8")
  check(
    "Service worker precaches /offline and caches public catalogue reads",
    sw.ok && swText.includes("/offline") && swText.includes("networkFirst") && swText.includes("cacheFirst"),
    `status=${sw.status}, bytes=${sw.raw}`,
  )

  // 3. Offline fallback page
  const offline = await measure("/offline")
  const offlineText = offline.body.toString("utf8")
  check(
    "Offline fallback page renders",
    offline.ok && (offlineText.includes("offline") || offlineText.includes("Offline")),
    `status=${offline.status}, gzip=${kb(offline.gzip)}`,
  )

  // 4. Key low-bandwidth routes
  const routes = [
    ["/", "Landing page"],
    ["/search", "Property search"],
    ["/api/properties?limit=12", "Public catalogue API (12 listings)"],
  ]
  for (const [path, label] of routes) {
    const r = await measure(path)
    results.push({ label, ...r, estimates: estimates(r.gzip) })
    check(`${label} responds`, r.ok, `status=${r.status}, gzip=${kb(r.gzip)}`)
  }

  // 5. Public catalogue API payload shape
  const api = results.find((r) => r.path === "/api/properties?limit=12")
  let apiJson = null
  try {
    apiJson = JSON.parse(api.body.toString("utf8"))
  } catch {
    apiJson = null
  }
  const items = Array.isArray(apiJson) ? apiJson : apiJson?.properties ?? apiJson?.items ?? []
  check(
    "Public catalogue API returns a JSON list and only published listings",
    Array.isArray(items) && items.length <= 12 && items.every((item) => !item?.status || item.status === "published"),
    `items=${Array.isArray(items) ? items.length : "n/a"}`,
  )
  check(
    "Public catalogue API payload fits a low-bandwidth budget (gzip <= 100 kB for 12 listings)",
    api.gzip <= 100 * 1024,
    `gzip=${kb(api.gzip)}`,
  )
  check(
    "Landing page gzip payload fits a low-bandwidth budget (<= 250 kB)",
    results.find((r) => r.path === "/").gzip <= 250 * 1024,
    `gzip=${kb(results.find((r) => r.path === "/").gzip)}`,
  )

  // Report
  console.log(`\nOffline / low-bandwidth evidence — ${BASE}`)
  console.log("Measured sizes are raw body bytes and gzip size computed from the served body.")
  console.log("Time estimates = gzip size / profile speed + one round trip.\n")
  for (const r of results) {
    console.log(`- ${r.label} (${r.path}): raw ${kb(r.raw)}, gzip ${kb(r.gzip)}, server ${r.ms} ms`)
    for (const e of r.estimates) console.log(`    ${e.profile}: ~${e.seconds} s`)
  }
  console.log("")
  for (const c of checks) {
    console.log(`${c.pass ? "PASS" : "FAIL"}  ${c.name} — ${c.detail}`)
    if (!c.pass) fail(c.name)
  }
  const passed = checks.filter((c) => c.pass).length
  console.log(`\n${passed}/${checks.length} checks passed.`)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
