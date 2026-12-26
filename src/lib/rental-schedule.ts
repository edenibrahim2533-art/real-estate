const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function parseDate(value: string): Date | null {
  if (!DATE_PATTERN.test(value)) return null
  const parsed = new Date(`${value}T00:00:00Z`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

/** Builds the monthly rent schedule; the first row is the refundable deposit. */
export function buildRentSchedule(input: {
  startDate: string
  endDate: string
  rentEtb: number
  depositEtb: number
}): Array<{ period: string; dueDate: string; amountEtb: number; kind: "rent" | "deposit" }> {
  const start = parseDate(input.startDate)
  const end = parseDate(input.endDate)
  if (!start || !end || end <= start) return []
  const schedule: Array<{ period: string; dueDate: string; amountEtb: number; kind: "rent" | "deposit" }> = []
  if (input.depositEtb > 0) {
    schedule.push({ period: "deposit", dueDate: input.startDate, amountEtb: input.depositEtb, kind: "deposit" })
  }
  const cursor = new Date(start)
  let guard = 0
  while (cursor <= end && guard < 240) {
    const iso = cursor.toISOString().slice(0, 10)
    const period = iso.slice(0, 7)
    schedule.push({ period, dueDate: iso, amountEtb: input.rentEtb, kind: "rent" })
    cursor.setUTCMonth(cursor.getUTCMonth() + 1)
    guard += 1
  }
  return schedule
}
