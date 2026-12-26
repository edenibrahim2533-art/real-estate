export type Currency = "ETB" | "USD"

export const CURRENCY_COOKIE = "ee_currency"

export function parseCurrency(value: string | null | undefined): Currency {
  return value === "USD" ? "USD" : "ETB"
}

export function formatEtb(amount: number): string {
  return `ETB ${amount.toLocaleString("en-US")}`
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`
}
