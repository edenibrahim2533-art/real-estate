import { describe, expect, it } from "vitest"
import en from "@/locales/en.json"
import am from "@/locales/am.json"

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
