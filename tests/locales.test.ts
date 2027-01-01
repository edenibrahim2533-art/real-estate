import { describe, expect, it } from "vitest"
import { readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"
import en from "@/locales/en.json"
import am from "@/locales/am.json"

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) out.push(...sourceFiles(full))
    else if (/\.(tsx|ts)$/.test(name)) out.push(full)
  }
  return out
}

const placeholders = (value: string) => [...value.matchAll(/\{\{(\w+)\}\}/g)].map((match) => match[1]).sort()

describe("Amharic / English dictionaries", () => {
  it("translates every English key into Amharic", () => {
    const missing = Object.keys(en).filter((key) => !(key in am))
    expect(missing).toEqual([])
  })

  it("has no empty or untranslated values", () => {
    const blank = Object.entries(am).filter(([, value]) => typeof value !== "string" || value.trim() === "")
    expect(blank).toEqual([])
  })

  it("defines every literal translation key used in the source", () => {
    const keys = new Set<string>()
    for (const file of ["src/app", "src/components", "src/lib"].flatMap((dir) => sourceFiles(dir))) {
      const text = readFileSync(file, "utf8")
      for (const match of text.matchAll(/\bt\(\s*["']([A-Za-z0-9_.-]+)["']/g)) keys.add(match[1])
    }
    expect(keys.size).toBeGreaterThan(500)
    expect([...keys].filter((key) => !(key in en))).toEqual([])
    expect([...keys].filter((key) => !(key in am))).toEqual([])
  })

  it("keeps interpolation placeholders aligned between languages", () => {
    const mismatched = Object.keys(en).filter((key) => {
      const english = en[key as keyof typeof en]
      const amharic = am[key as keyof typeof am]
      if (typeof english !== "string" || typeof amharic !== "string") return false
      return placeholders(english).join(",") !== placeholders(amharic).join(",")
    })
    expect(mismatched).toEqual([])
  })
})
