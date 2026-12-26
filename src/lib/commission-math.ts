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
