export interface CommissionParty {
  role: string
  name: string
  userId?: string | null
  percent: number
}

/**
 * Splits a commission pool in integer birr using the largest-remainder method so
 * the parts always add up exactly to the pool (no lost or duplicated cents).
 */
export function splitAmount(poolEtb: number, parties: CommissionParty[]): Array<CommissionParty & { amountEtb: number }> {
  const pool = Math.round(poolEtb)
  const totalPercent = parties.reduce((sum, party) => sum + Math.max(0, party.percent), 0)
  if (pool <= 0 || totalPercent <= 0) return parties.map((party) => ({ ...party, amountEtb: 0 }))
  const raw = parties.map((party) => ({ ...party, exact: (pool * Math.max(0, party.percent)) / totalPercent }))
  const floored = raw.map((party) => ({ ...party, amountEtb: Math.floor(party.exact) }))
  let remainder = pool - floored.reduce((sum, party) => sum + party.amountEtb, 0)
  const order = [...floored].sort((a, b) => (b.exact - Math.floor(b.exact)) - (a.exact - Math.floor(a.exact)))
  for (const party of order) {
    if (remainder <= 0) break
    const target = floored.find((item, index) => index === floored.indexOf(party))
    if (target) {
      target.amountEtb += 1
      remainder -= 1
    }
  }
  return floored.map(({ exact: _exact, ...rest }) => rest)
}

/**
 * Cumulative amount a party has earned once `completed` of `total` project milestones are done.
 * Intermediate releases round down; the final milestone releases the full remaining balance.
 */
export function milestoneReleaseTarget(amountEtb: number, completed: number, total: number): number {
  if (total <= 0) return 0
  const done = Math.min(Math.max(Math.floor(completed), 0), total)
  if (done === total) return Math.round(amountEtb)
  return Math.floor((amountEtb * done) / total)
}
