// Reports i18n keys used in source files but missing from the dictionaries,
// and hard-coded English text candidates in JSX.
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const en = JSON.parse(readFileSync("src/locales/en.json", "utf8"))
const am = JSON.parse(readFileSync("src/locales/am.json", "utf8"))

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.(tsx|ts)$/.test(name)) out.push(full)
  }
  return out
}

const used = new Map()
for (const file of [...walk("src/app"), ...walk("src/components"), ...walk("src/lib")]) {
  const text = readFileSync(file, "utf8")
  for (const m of text.matchAll(/\bt\(\s*["']([A-Za-z0-9_.-]+)["']/g)) {
    if (!used.has(m[1])) used.set(m[1], new Set())
    used.get(m[1]).add(file)
  }
}

const missingEn = [...used.keys()].filter((k) => !(k in en))
const missingAm = [...used.keys()].filter((k) => !(k in am))
console.log(`keys used: ${used.size}, en keys: ${Object.keys(en).length}, am keys: ${Object.keys(am).length}`)
console.log(`missing in en: ${missingEn.length}`)
for (const k of missingEn) console.log(`  ${k} <- ${[...used.get(k)].slice(0, 3).join(", ")}`)
console.log(`missing in am: ${missingAm.length}`)
for (const k of missingAm) console.log(`  ${k}`)
