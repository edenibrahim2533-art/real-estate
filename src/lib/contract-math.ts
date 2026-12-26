import { splitAmount } from "@/lib/commission-math"

export interface CommissionSplit {
  ownerPct: number
  listingAgentPct: number
  buyerAgentPct: number
  platformPct: number
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "")
  if (digits.length <= 4) return "••••"
  const head = digits.slice(0, 6)
  const tail = digits.slice(-2)
  return `${head} •• ••• ${tail}`
}

/** Default four-party split for sale contracts drafted from a reservation. */
export function defaultCommission(hasListingAgent: boolean): CommissionSplit {
  return hasListingAgent
    ? { ownerPct: 95, listingAgentPct: 2, buyerAgentPct: 1, platformPct: 2 }
    : { ownerPct: 97, listingAgentPct: 0, buyerAgentPct: 1, platformPct: 2 }
}

/** Birr amounts for each party; uses largest-remainder rounding so parts sum to the price. */
export function commissionAmounts(contract: { priceEtb: number; commission: CommissionSplit }) {
  const shares = splitAmount(contract.priceEtb, [
    { role: "owner", name: "Owner", percent: contract.commission.ownerPct },
    { role: "listing_agent", name: "Listing agent", percent: contract.commission.listingAgentPct },
    { role: "buyer_agent", name: "Buyer agent", percent: contract.commission.buyerAgentPct },
    { role: "platform", name: "Platform", percent: contract.commission.platformPct },
  ])
  const amountFor = (role: string) => shares.find((share) => share.role === role)?.amountEtb ?? 0
  return {
    owner: amountFor("owner"),
    listingAgent: amountFor("listing_agent"),
    buyerAgent: amountFor("buyer_agent"),
    platform: amountFor("platform"),
  }
}

/** Price breakdown for a drafted contract: the reservation deposit is credited against the price. */
export function draftAmounts(priceEtb: number, reservationEtb: number) {
  const price = Math.max(0, Math.round(priceEtb))
  const reservation = Math.min(price, Math.max(0, Math.round(reservationEtb)))
  return { priceEtb: price, reservationEtb: reservation, amountDueEtb: price - reservation }
}
