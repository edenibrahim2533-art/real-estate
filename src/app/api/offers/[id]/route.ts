import { NextResponse } from "next/server"
import {
  createAudit,
  getOffer,
  getPropertyByKey,
  notify,
  updateOfferStatus,
  userFromRequest,
  type OfferStatus,
} from "@/lib/data-store"
import { manageablePropertyKeys } from "@/lib/catalogue"

const MAX_OFFER_ETB = 100_000_000_000
const ACTIONS = ["accept", "decline", "counter", "withdraw"] as const
type OfferAction = (typeof ACTIONS)[number]

/** Negotiation state machine: buyer submits, listing side counters/accepts/declines, buyer answers a counter. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const offer = await getOffer(id)
  if (!offer) return NextResponse.json({ error: "Offer not found" }, { status: 404 })

  const body = await request.json().catch(() => null)
  const action: OfferAction | null = ACTIONS.includes(body?.action) ? body.action : null
  if (!action) {
    return NextResponse.json({ error: "Choose accept, decline, counter or withdraw." }, { status: 400 })
  }

  const isRequester = offer.userId === user.id
  let canManage = user.role === "admin"
  if (!canManage) {
    const property = await getPropertyByKey(offer.propertyId)
    if (property && property.ownerId === user.id) {
      canManage = true
    } else if (user.role === "owner" || user.role === "agent") {
      const keys = await manageablePropertyKeys(user)
      canManage = keys.includes(offer.propertyId)
    }
  }

  const closed: OfferStatus[] = ["accepted", "declined", "withdrawn"]
  if (closed.includes(offer.status)) {
    return NextResponse.json({ error: "This offer is already closed." }, { status: 409 })
  }

  let nextStatus: OfferStatus
  let counterAmountEtb: number | undefined

  if (action === "withdraw") {
    if (!isRequester) return NextResponse.json({ error: "Only the buyer can withdraw an offer." }, { status: 403 })
    nextStatus = "withdrawn"
  } else if (action === "counter") {
    if (!canManage) return NextResponse.json({ error: "Only the listing side can counter an offer." }, { status: 403 })
    if (offer.status !== "submitted") {
      return NextResponse.json({ error: "Only a fresh offer can be countered." }, { status: 409 })
    }
    const counter = Number(body.counterAmountEtb)
    if (!Number.isInteger(counter) || counter < 10_000 || counter > MAX_OFFER_ETB) {
      return NextResponse.json({ error: "Enter a valid counter amount in ETB." }, { status: 400 })
    }
    nextStatus = "countered"
    counterAmountEtb = counter
  } else {
    // accept / decline: the listing side answers a submitted offer, the buyer answers a counter.
    const allowed = offer.status === "countered" ? isRequester : canManage
    if (!allowed) {
      return NextResponse.json(
        { error: offer.status === "countered" ? "Only the buyer can answer a counter offer." : "Only the listing side can answer this offer." },
        { status: 403 },
      )
    }
    nextStatus = action === "accept" ? "accepted" : "declined"
  }

  const updated = await updateOfferStatus(offer.id, nextStatus, counterAmountEtb)
  const amount = counterAmountEtb ?? offer.amountEtb
  const summary = `ETB ${amount.toLocaleString("en-US")}`
  await createAudit(user, `offer.${nextStatus}`, `${offer.propertyTitle} — ${summary}`, { offerId: offer.id })

  if (nextStatus === "countered") {
    await notify(offer.userId, "Counter offer received", `The seller countered your offer on ${offer.propertyTitle} with ${summary}.`, "offer")
  } else if (isRequester) {
    const property = await getPropertyByKey(offer.propertyId)
    if (property && property.ownerId !== user.id) {
      await notify(property.ownerId, `Offer ${nextStatus}`, `${offer.userName} ${nextStatus} the offer on ${offer.propertyTitle}.`, "offer")
    }
  } else {
    await notify(offer.userId, `Offer ${nextStatus}`, `Your offer on ${offer.propertyTitle} was ${nextStatus}.`, "offer")
  }

  return NextResponse.json({ offer: updated ?? { ...offer, status: nextStatus, counterAmountEtb: counterAmountEtb ?? offer.counterAmountEtb } })
}
