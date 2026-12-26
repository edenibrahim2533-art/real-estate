export interface MilestoneProgressInput {
  status: string
  progressPercent: number
}

/** Overall construction progress: completed milestones count 100%, otherwise the reported percentage. */
export function projectProgressPercent(milestones: MilestoneProgressInput[]): number {
  if (milestones.length === 0) return 0
  const total = milestones.reduce((sum, milestone) => {
    if (milestone.status === "completed") return sum + 100
    return sum + Math.min(100, Math.max(0, milestone.progressPercent))
  }, 0)
  return Math.round(total / milestones.length)
}

export interface InstallmentPlanInput {
  priceEtb: number
  downPaymentPercent: number
  months: number
  annualInterestPercent?: number
}

export interface InstallmentPlan {
  priceEtb: number
  downPaymentEtb: number
  financedEtb: number
  monthlyEtb: number
  totalEtb: number
  totalInterestEtb: number
  months: number
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** Off-plan payment plan: down payment plus equal monthly instalments (flat annual rate, 0% = developer plan). */
export function buildInstallmentPlan(input: InstallmentPlanInput): InstallmentPlan | null {
  const priceEtb = Math.round(input.priceEtb)
  if (!Number.isFinite(priceEtb) || priceEtb <= 0) return null
  const months = Math.round(input.months)
  if (!Number.isFinite(months) || months < 1 || months > 240) return null
  const downPercent = clamp(Number(input.downPaymentPercent) || 0, 0, 100)
  const annualRate = clamp(Number(input.annualInterestPercent) || 0, 0, 40)

  const downPaymentEtb = Math.round((priceEtb * downPercent) / 100)
  const financedEtb = priceEtb - downPaymentEtb
  const monthlyRate = annualRate / 100 / 12
  const monthlyEtb = monthlyRate > 0
    ? Math.round((financedEtb * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)))
    : Math.round(financedEtb / months)
  const totalEtb = downPaymentEtb + monthlyEtb * months

  return {
    priceEtb,
    downPaymentEtb,
    financedEtb,
    monthlyEtb,
    totalEtb,
    totalInterestEtb: Math.max(0, totalEtb - priceEtb),
    months,
  }
}
