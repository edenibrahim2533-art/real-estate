import { NextResponse } from "next/server"
import {
  createAudit,
  createOffer,
  offers,
  properties,
  userFromRequest,
  type Offer,
} from "@/lib/data-store"
import { listings } from "@/lib/ee-data"

const FINANCING_OPTIONS = ["cash", "mortgage", "installment"] as const
const MAX_OFFER_ETB = 100_000_000_000

function propertyTitleFor(propertyId: string): string | null {
  const listing = listings.find((item) => item.slug === propertyId)
  if (listing) return listing.title
  const property = properties.find((item) => item.id === propertyId)
  return property ? property.title : null
}

export async function GET(request: Request) {
  const user = userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  let result = [...offers]
  if (user.role === "buyer") {
    result = result.filter((offer) => offer.userId === user.id)
  } else if (user.role === "owner" || user.role === "agent") {
    const myPropertyIds = new Set(properties.filter((p) => p.ownerId === user.id).map((p) => p.id))
    result = result.filter((offer) => offer.userId === user.id || myPropertyIds.has(offer.propertyId))
  }

  return NextResponse.json({ offers: result })
}

export async function POST(request: Request) {
  const user = userFromRequest(request)
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 })
  }

  const propertyId = typeof body.propertyId === "string" ? body.propertyId.trim() : ""
  const propertyTitle = propertyId ? propertyTitleFor(propertyId) : null
  if (!propertyTitle) return NextResponse.json({ error: "Unknown property" }, { status: 400 })

  const amountEtb = Number(body.amountEtb)
  if (!Number.isInteger(amountEtb) || amountEtb < 10_000 || amountEtb > MAX_OFFER_ETB) {
    return NextResponse.json({ error: "Enter a valid offer amount in ETB." }, { status: 400 })
  }

  const financing = FINANCING_OPTIONS.includes(body.financing) ? (body.financing as Offer["financing"]) : null
  if (!financing) return NextResponse.json({ error: "Choose a payment method." }, { status: 400 })

  const message = typeof body.message === "string" ? body.message.trim().slice(0, 600) : ""
  const existing = offers.find(
    (offer) => offer.userId === user.id && offer.propertyId === propertyId && offer.status === "submitted"
  )
  if (existing) {
    return NextResponse.json(
      { error: "You already have an offer under review for this property.", offer: existing },
      { status: 409 }
    )
  }

  const offer = createOffer({ propertyId, propertyTitle, user, amountEtb, financing, message })
  createAudit(user, "offer.created", `${propertyTitle} — ETB ${amountEtb.toLocaleString("en-US")}`)

  return NextResponse.json({ offer }, { status: 201 })
}
