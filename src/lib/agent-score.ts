/** Weighted 0-100 track-record score used for dispatch ranking and league tables. */
export function performanceScore(input: {
  activeAssignments: number
  totalAssignments: number
  leads: number
  wonLeads: number
  checkins: number
  collaborations: number
}): number {
  const outcomes = input.leads > 0 ? input.wonLeads / input.leads : 0
  const raw =
    Math.min(input.totalAssignments * 4, 20) +
    Math.min(input.activeAssignments * 2, 10) +
    Math.min(input.leads * 2, 20) +
    outcomes * 25 +
    Math.min(input.checkins * 2, 15) +
    Math.min(input.collaborations * 3, 10)
  return Math.max(0, Math.min(100, Math.round(raw)))
}
