/**
 * Ethiopian (Ge'ez) calendar conversion.
 * The Ethiopian year begins on 1 Meskerem, which falls on 11 September
 * in the Gregorian calendar. The first 12 months have 30 days each and
 * the 13th month (Pagume) has 5 or 6 days.
 */
function toEthiopian(date: Date): { year: number; month: number; day: number } {
  const gYear = date.getFullYear()
  const gMonth = date.getMonth() + 1
  const gDay = date.getDate()

  const afterNewYear = gMonth > 9 || (gMonth === 9 && gDay >= 11)
  const ethYear = afterNewYear ? gYear - 7 : gYear - 8
  const newYearGregYear = afterNewYear ? gYear : gYear - 1

  const newYear = new Date(newYearGregYear, 8, 11) // 8 = September
  const diffDays = Math.floor((date.getTime() - newYear.getTime()) / 86_400_000)

  const month = Math.floor(diffDays / 30) + 1
  const day = (diffDays % 30) + 1
  return { year: ethYear, month, day }
}

export function formatEthiopianDate(
  isoString: string,
  language: "en" | "am" = "en"
): string {
  try {
    const date = new Date(isoString)
    if (isNaN(date.getTime())) return ""
    const { year, month, day } = toEthiopian(date)
    const pad = (n: number) => String(n).padStart(2, "0")
    const formatted = `${pad(day)}/${pad(month)}/${year}`
    return language === "am" ? formatted.replace(/\//g, "፡") : formatted
  } catch {
    return ""
  }
}

export function formatGregorianDate(isoString: string): string {
  try {
    const date = new Date(isoString)
    if (isNaN(date.getTime())) return ""
    return date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  } catch {
    return ""
  }
}

export function formatETB(value: number): string {
  return `ETB ${Math.round(value).toLocaleString("en-US")}`
}

export function formatPrice(
  priceEtb: number,
  priceUsd?: number,
  suffix = ""
): string {
  const etb = new Intl.NumberFormat("en-ET", {
    style: "currency",
    currency: "ETB",
    maximumFractionDigits: 0,
  }).format(priceEtb)
  if (priceUsd) {
    const usd = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(priceUsd)
    return `${etb} (${usd})${suffix}`
  }
  return `${etb}${suffix}`
}
