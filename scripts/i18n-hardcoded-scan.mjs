// Lists JSX text nodes that look like English sentences and are not wrapped in t().
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

function walk(dir) {
  const out = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...walk(full))
    else if (/\.tsx$/.test(name)) out.push(full)
  }
  return out
}

const files = ["src/app", "src/components"].flatMap((d) => walk(d))
let total = 0
for (const file of files) {
  const lines = readFileSync(file, "utf8").split(/\r?\n/)
  const samples = []
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const m = line.match(/>\s*([A-Z][a-z]+ [a-z]+[^<>{}\n]*)</)
    if (!m) continue
    const sample = m[1].trim()
    if (sample.length < 12) continue
    samples.push(`${i + 1}: ${sample.slice(0, 90)}`)
  }
  if (samples.length > 0) {
    total += samples.length
    console.log(`${file} (${samples.length})`)
    for (const s of samples.slice(0, 4)) console.log(`   ${s}`)
  }
}
console.log(`total candidate lines: ${total}`)
