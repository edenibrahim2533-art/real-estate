import { NextResponse } from "next/server"
import { requireApiUser } from "@/lib/api-helpers"
import { listLeads, listProperties, listOffers } from "@/lib/data-store"
import { listLeases } from "@/lib/rental-store"
import { listReservations } from "@/lib/finance-store"
import { listSubscriptions } from "@/lib/monetisation-store"
import { listReviews } from "@/lib/reviews-store"

function toCsv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return ""
  const headers = Object.keys(rows[0])
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? "" : String(value)
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }
  return [headers.join(","), ...rows.map((row) => headers.map((header) => escape(row[header])).join(","))].join("\n")
}

export async function GET(request: Request) {
  const auth = await requireApiUser(request, ["admin", "agent", "owner", "developer"])
  if (auth.response) return auth.response
  const user = auth.user
  const url = new URL(request.url)
  const dataset = url.searchParams.get("dataset") ?? "summary"
  const format = url.searchParams.get("format") ?? "json"
  const isAdmin = user.role === "admin"

  const scopedProperties = isAdmin ? await listProperties({ status: "all" }) : await listProperties({ ownerId: user.id, status: "all" })
  const leads = isAdmin ? await listLeads() : await listLeads(user.id)
  const leases = isAdmin ? await listLeases() : await listLeases(user.role === "agent" ? { agentUserId: user.id } : { ownerId: user.id })
  const offers = isAdmin ? await listOffers() : await listOffers({ propertyIds: scopedProperties.map((item) => item.id) })

  if (format === "csv") {
    if (dataset === "listings") {
      return new NextResponse(toCsv(scopedProperties.map((item) => ({
        id: item.id, title: item.title, status: item.status, purpose: item.purpose,
        priceEtb: item.priceEtb, views: item.viewsCount, featured: item.featured,
      }))), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="listings.csv"` } })
    }
    if (dataset === "leads") {
      return new NextResponse(toCsv(leads.map((lead) => ({
        id: lead.id, name: lead.name, stage: lead.stage, source: lead.source,
        valueEtb: lead.valueEtb ?? "", createdAt: lead.createdAt,
      }))), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads.csv"` } })
    }
    if (dataset === "leases") {
      return new NextResponse(toCsv(leases.map((lease) => ({
        id: lease.id, property: lease.propertyTitle, tenant: lease.tenantName, rentEtb: lease.rentEtb,
        start: lease.startDate, end: lease.endDate, status: lease.status,
      }))), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leases.csv"` } })
    }
  }

  const pipelineByStage = leads.reduce<Record<string, { count: number; valueEtb: number }>>((acc, lead) => {
    const bucket = acc[lead.stage] ?? { count: 0, valueEtb: 0 }
    bucket.count += 1
    bucket.valueEtb += Number(lead.valueEtb ?? 0)
    acc[lead.stage] = bucket
    return acc
  }, {})
  const [reservations, subscriptions, reviews] = await Promise.all([
    isAdmin ? listReservations() : listReservations({ userId: user.id }),
    isAdmin ? listSubscriptions() : listSubscriptions(user.id),
    listReviews(isAdmin ? { status: "pending" } : { authorUserId: user.id }),
  ])

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    role: user.role,
    summary: {
      listings: scopedProperties.length,
      published: scopedProperties.filter((item) => item.status === "published").length,
      pendingReview: scopedProperties.filter((item) => item.status === "pending_review").length,
      totalViews: scopedProperties.reduce((sum, item) => sum + item.viewsCount, 0),
      leads: leads.length,
      offers: offers.length,
      activeLeases: leases.filter((lease) => lease.status === "active" || lease.status === "expiring" || lease.status === "renewed").length,
      monthlyRentEtb: leases
        .filter((lease) => lease.status !== "ended")
        .reduce((sum, lease) => sum + lease.rentEtb, 0),
      reservations: reservations.length,
      subscriptions: subscriptions.filter((item) => item.status === "active").length,
      pendingReviews: reviews.length,
    },
    pipelineByStage,
  })
}
