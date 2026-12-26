import { NextResponse } from "next/server"
import {
  createAudit,
  createOffer,
  listOffers,
  notify,
  userFromRequest,
  type Offer,
} from "@/lib/data-store"
import { manageablePropertyKeys, resolvePublicPropertyTarget } from "@/lib/catalogue"

const MAX_OFFER_ETB = 100_000_000_000

export async function GET(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let result: Offer[]
  if (user.role === "buyer") {
    result = await listOffers({ userId: user.id })
  } else if (user.role === "owner" || user.role === "agent") {
    const keys = await manageablePropertyKeys(user)
    const [mine, onListings] = await Promise.all([
      listOffers({ userId: user.id }),
      keys.length ? listOffers({ propertyIds: keys }) : Promise.resolve([]),
    ])
    const seen = new Set<string>()
    result = [...mine, ...onListings].filter((offer) => {
      if (seen.has(offer.id)) return false
      seen.add(offer.id)
      return true
    })
  } else {
    result = await listOffers()
  }

  return NextResponse.json({ offers: result })
}

export async function POST(request: Request) {
  const user = await userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const target = await resolvePublicPropertyTarget(body.propertyId)
  if (!target) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  const amountEtb = Number(body.amountEtb)
  if (!Number.isInteger(amountEtb) || amountEtb < 10_000 || amountEtb > MAX_OFFER_ETB) {
    return NextResponse.json({ error: "Enter a valid offer amount in ETB." }, { status: 400 })
  }

  const financing = (["cash", "mortgage", "installment"] as const).includes(body.financing)
    ? (body.financing as Offer["financing"])
    : null
  if (!financing) return NextResponse.json({ error: "Choose a payment method." }, { status: 400 })

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 600) : ""

  const mine = await listOffers({ userId: user.id, propertyId: target.propertyId })
  const existing = mine.find((offer) => offer.status === "submitted")
  if (existing) {
    return NextResponse.json(
      { error: "You already have an offer under review for this property.", offer: existing },
      { status: 409 },
    )
  }

  const offer = await createOffer({
    propertyId: target.propertyId,
    propertyTitle: target.propertyTitle,
    user,
    amountEtb,
    financing,
    message,
  })
  await createAudit(
    user,
    "offer.created",
    `${target.propertyTitle} — ETB ${amountEtb.toLocaleString("en-US")}`,
    { offerId: offer.id },
  )
  if (target.ownerId) {
    await notify(
      target.ownerId,
      "New offer received",
      `${user.name} offered ETB ${amountEtb.toLocaleString("en-US")} for ${target.propertyTitle}.`,
      "inquiry",
    )
  }

  return NextResponse.json({ offer }, { status: 201 })
}
