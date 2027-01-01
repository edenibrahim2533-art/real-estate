// Checks live pages in Amharic mode for text that stayed English.
// Usage: BASE_URL=http://127.0.0.1:3100 node scripts/i18n-live-check.mjs
const BASE = (process.env.BASE_URL || "http://127.0.0.1:3100").replace(/\/$/, "")

const ROUTES = (process.env.ROUTES || [
  "/",
  "/search",
  "/map",
  "/properties/3-bedroom-apartment-bole",
  "/agents",
  "/agencies",
  "/developers",
  "/projects",
  "/owners",
  "/login",
  "/register",
  "/forgot-password",
  "/saved",
  "/messages",
].join(",")).split(",")

const ALLOW = /\b(EthioEstate|Addis|Ababa|Bole|Ayat|Bahir|Hawassa|Kazanchis|CMC|Gerji|Yeka|Rwanda|Sheba|Audit|Villa|Modern|Apartment|Luxury|Realty|Prime|Samuel|Tadesse|agent|Agent|m²|ETB|USD|KYC|Carta|Chapa|Telebirr|CBE|SantimPay|SMS|OTP|PDF|ID|FAQ|WhatsApp|Telegram|WebRTC|Beta|Pro|AI|3D|360|English|Amharic|demo|Demo)\b/i

function textNodes(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ")
  return body
    .replace(/<[^>]+>/g, "\n")
    .split("\n")
    .map((s) => s.replace(/&[a-z#0-9]+;/gi, " ").trim())
    .filter((s) => s.length > 3 && /^[A-Za-z0-9 ,.'&·()%–—-]+$/.test(s))
}

const problems = []
for (const route of ROUTES) {
  const res = await fetch(`${BASE}${route}`, { headers: { Cookie: "ee_lang=am" } })
  const html = await res.text()
  const found = [...new Set(textNodes(html).filter((s) => !ALLOW.test(s) && /[A-Za-z]{4,}/.test(s)))]
  console.log(`${res.status} ${route} — ${found.length} English text nodes`)
  if (found.length > 0) {
    for (const s of found.slice(0, 8)) console.log(`    ${s.slice(0, 100)}`)
    problems.push({ route, count: found.length })
  }
}
console.log(`\nroutes with English text: ${problems.length}/${ROUTES.length}`)
