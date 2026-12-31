import { describe, expect, it } from "vitest"
import { milestoneReleaseTarget, receivedFundsCap, splitAmount } from "@/lib/commission-math"
import { buildRentSchedule } from "@/lib/rental-schedule"
import { performanceScore } from "@/lib/agent-score"

describe("commission split", () => {
  it("sums exactly to the pool with largest-remainder rounding", () => {
    const pool = 1_000_001
    const shares = splitAmount(pool, [
      { role: "listing_agent", name: "A", percent: 30 },
      { role: "selling_agent", name: "B", percent: 35 },
      { role: "agency", name: "C", percent: 20 },
      { role: "platform", name: "D", percent: 15 },
    ])
    expect(shares.reduce((sum, share) => sum + share.amountEtb, 0)).toBe(pool)
    const expected = [300_000.3, 350_000.35, 200_000.2, 150_000.15]
    shares.forEach((share, index) => {
      expect(Math.abs(share.amountEtb - expected[index])).toBeLessThanOrEqual(1)
    })
  })

  it("normalises percentages that do not total 100", () => {
    const shares = splitAmount(100, [
      { role: "a", name: "A", percent: 50 },
      { role: "b", name: "B", percent: 50 },
      { role: "c", name: "C", percent: 0 },
    ])
    expect(shares.reduce((sum, share) => sum + share.amountEtb, 0)).toBe(100)
    expect(shares.find((share) => share.role === "c")?.amountEtb).toBe(0)
  })

  it("returns zeros for an empty or zero pool", () => {
    expect(splitAmount(0, [{ role: "a", name: "A", percent: 100 }])[0].amountEtb).toBe(0)
  })
})

describe("milestone commission releases", () => {
  it("releases a share after each completed milestone and the full balance at the end", () => {
    expect(milestoneReleaseTarget(100_000, 0, 4)).toBe(0)
    expect(milestoneReleaseTarget(100_000, 1, 4)).toBe(25_000)
    expect(milestoneReleaseTarget(100_000, 2, 4)).toBe(50_000)
    expect(milestoneReleaseTarget(100_000, 3, 4)).toBe(75_000)
    expect(milestoneReleaseTarget(100_000, 4, 4)).toBe(100_000)
  })

  it("rounds intermediate releases down and pays the remainder on the last milestone", () => {
    expect(milestoneReleaseTarget(100, 1, 3)).toBe(33)
    expect(milestoneReleaseTarget(100, 2, 3)).toBe(66)
    expect(milestoneReleaseTarget(100, 3, 3)).toBe(100)
  })

  it("handles zero milestones and out-of-range counts safely", () => {
    expect(milestoneReleaseTarget(100_000, 0, 0)).toBe(0)
    expect(milestoneReleaseTarget(100_000, 9, 4)).toBe(100_000)
    expect(milestoneReleaseTarget(100_000, -2, 4)).toBe(0)
  })
})

describe("verified received funds cap", () => {
  it("releases the full share only when the price is fully received", () => {
    expect(receivedFundsCap(100_000, 1_000_000, 1_000_000)).toBe(100_000)
    expect(receivedFundsCap(100_000, 1_500_000, 1_000_000)).toBe(100_000)
  })

  it("caps the share in proportion to the received funds", () => {
    expect(receivedFundsCap(100_000, 500_000, 1_000_000)).toBe(50_000)
    expect(receivedFundsCap(100_000, 1, 3)).toBe(33_333)
    expect(receivedFundsCap(100_000, 0, 1_000_000)).toBe(0)
  })

  it("returns zero for an invalid price", () => {
    expect(receivedFundsCap(100_000, 500_000, 0)).toBe(0)
  })
})

describe("rent schedule", () => {
  it("builds the deposit plus one instalment per month", () => {
    const schedule = buildRentSchedule({ startDate: "2026-06-01", endDate: "2027-05-31", rentEtb: 35_000, depositEtb: 70_000 })
    expect(schedule[0]).toMatchObject({ kind: "deposit", amountEtb: 70_000, dueDate: "2026-06-01" })
    expect(schedule.filter((item) => item.kind === "rent")).toHaveLength(12)
    expect(schedule.find((item) => item.kind === "rent")?.dueDate).toBe("2026-06-01")
  })

  it("returns an empty schedule for invalid or reversed dates", () => {
    expect(buildRentSchedule({ startDate: "2027-01-01", endDate: "2026-01-01", rentEtb: 1000, depositEtb: 0 })).toEqual([])
    expect(buildRentSchedule({ startDate: "bad", endDate: "2026-01-01", rentEtb: 1000, depositEtb: 0 })).toEqual([])
  })
})

describe("agent performance score", () => {
  it("stays within 0-100 and rewards outcomes", () => {
    const low = performanceScore({ activeAssignments: 0, totalAssignments: 0, leads: 0, wonLeads: 0, checkins: 0, collaborations: 0 })
    const high = performanceScore({ activeAssignments: 5, totalAssignments: 10, leads: 10, wonLeads: 8, checkins: 8, collaborations: 4 })
    expect(low).toBe(0)
    expect(high).toBeGreaterThan(70)
    expect(high).toBeLessThanOrEqual(100)
  })
})
