import { describe, expect, it } from "vitest"
import { commissionAmounts, defaultCommission, draftAmounts, maskPhone } from "@/lib/contract-math"

describe("contract commission split", () => {
  it("defaults to four-party percentages that total 100 with and without a listing agent", () => {
    for (const hasAgent of [true, false]) {
      const split = defaultCommission(hasAgent)
      const total = split.ownerPct + split.listingAgentPct + split.buyerAgentPct + split.platformPct
      expect(total).toBe(100)
    }
    expect(defaultCommission(false).listingAgentPct).toBe(0)
  })

  it("splits the sale price so party amounts add up to the price exactly", () => {
    const priceEtb = 29_010_001
    const amounts = commissionAmounts({ priceEtb, commission: defaultCommission(true) })
    expect(amounts.owner + amounts.listingAgent + amounts.buyerAgent + amounts.platform).toBe(priceEtb)
    expect(amounts.listingAgent).toBeGreaterThan(0)
  })

  it("keeps every party at zero when the price is zero", () => {
    const amounts = commissionAmounts({ priceEtb: 0, commission: defaultCommission(false) })
    expect(amounts).toEqual({ owner: 0, listingAgent: 0, buyerAgent: 0, platform: 0 })
  })
})

describe("contract draft amounts", () => {
  it("credits the reservation deposit against the price", () => {
    expect(draftAmounts(29_010_000, 50_000)).toEqual({
      priceEtb: 29_010_000,
      reservationEtb: 50_000,
      amountDueEtb: 28_960_000,
    })
  })

  it("never lets the reservation exceed the price", () => {
    expect(draftAmounts(100_000, 150_000)).toEqual({ priceEtb: 100_000, reservationEtb: 100_000, amountDueEtb: 0 })
  })
})

describe("otp phone masking", () => {
  it("shows only the country prefix and the last two digits", () => {
    expect(maskPhone("+251 911 234 567")).toBe("+25191 •• ••• 67")
    expect(maskPhone("+251911234567")).toBe("+25191 •• ••• 67")
  })

  it("hides short numbers entirely", () => {
    expect(maskPhone("1234")).toBe("••••")
  })
})
