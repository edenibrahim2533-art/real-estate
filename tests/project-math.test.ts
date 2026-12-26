import { describe, expect, it } from "vitest"
import { buildInstallmentPlan, projectProgressPercent } from "../src/lib/project-math"

describe("projectProgressPercent", () => {
  it("returns 0 when no milestones are published", () => {
    expect(projectProgressPercent([])).toBe(0)
  })

  it("counts completed milestones as 100% regardless of stored percent", () => {
    expect(projectProgressPercent([{ status: "completed", progressPercent: 10 }])).toBe(100)
  })

  it("averages in-progress milestones with completed ones", () => {
    const value = projectProgressPercent([
      { status: "completed", progressPercent: 100 },
      { status: "in_progress", progressPercent: 50 },
      { status: "planned", progressPercent: 0 },
      { status: "planned", progressPercent: 0 },
    ])
    expect(value).toBe(38)
  })

  it("clamps out-of-range progress values", () => {
    expect(projectProgressPercent([{ status: "in_progress", progressPercent: 400 }])).toBe(100)
    expect(projectProgressPercent([{ status: "in_progress", progressPercent: -50 }])).toBe(0)
  })
})

describe("buildInstallmentPlan", () => {
  it("splits an interest-free plan into equal monthly instalments", () => {
    const plan = buildInstallmentPlan({ priceEtb: 10_000_000, downPaymentPercent: 20, months: 20 })
    expect(plan).not.toBeNull()
    expect(plan!.downPaymentEtb).toBe(2_000_000)
    expect(plan!.financedEtb).toBe(8_000_000)
    expect(plan!.monthlyEtb).toBe(400_000)
    expect(plan!.totalEtb).toBe(10_000_000)
    expect(plan!.totalInterestEtb).toBe(0)
  })

  it("adds financing cost when an annual rate is provided", () => {
    const plan = buildInstallmentPlan({ priceEtb: 12_000_000, downPaymentPercent: 10, months: 60, annualInterestPercent: 12 })
    expect(plan).not.toBeNull()
    expect(plan!.monthlyEtb).toBeGreaterThan(plan!.financedEtb / 60)
    expect(plan!.totalInterestEtb).toBeGreaterThan(0)
    expect(plan!.totalEtb).toBe(plan!.downPaymentEtb + plan!.monthlyEtb * 60)
  })

  it("rejects invalid price or term", () => {
    expect(buildInstallmentPlan({ priceEtb: 0, downPaymentPercent: 20, months: 12 })).toBeNull()
    expect(buildInstallmentPlan({ priceEtb: 5_000_000, downPaymentPercent: 20, months: 0 })).toBeNull()
    expect(buildInstallmentPlan({ priceEtb: 5_000_000, downPaymentPercent: 20, months: 500 })).toBeNull()
  })

  it("clamps down payment to 0–100%", () => {
    const plan = buildInstallmentPlan({ priceEtb: 4_000_000, downPaymentPercent: 150, months: 10 })
    expect(plan!.downPaymentEtb).toBe(4_000_000)
    expect(plan!.financedEtb).toBe(0)
  })
})
