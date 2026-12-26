import { describe, expect, it } from "vitest"
import { CONTRACT_KIND_LABELS, documentPdfLines, renderContractHtml } from "@/lib/contract-document"
import type { Contract } from "@/lib/contract-store"

function makeContract(overrides: Partial<Contract> = {}): Contract {
  return {
    id: "REA-LEASE-2026-1234",
    kind: "lease",
    propertyId: "p1",
    propertySlug: "bole-apartment",
    title: "Bole 2-bedroom apartment",
    location: "Addis Ababa, Bole",
    image: "/images/apartment.png",
    beds: 2,
    baths: 2,
    areaSqm: 110,
    seller: "Abebe Kebede",
    ownerId: "owner-1",
    listingAgentId: null,
    buyerId: "tenant-1",
    buyerName: "Hanna Girma",
    buyerPhone: "0911234567",
    buyerEmail: "hanna@example.com",
    buyerIdType: "National ID",
    buyerIdentityVerified: true,
    priceEtb: 45000,
    reservationEtb: 90000,
    amountDueEtb: 0,
    paymentType: "Lease agreement",
    contractDate: "2026-12-01T00:00:00.000Z",
    completionDate: "2027-12-01T00:00:00.000Z",
    documents: [
      { id: "lease-agreement", name: "Residential Lease Agreement (Draft)", size: "PDF · 0.9 MB" },
      { id: "title-deed", name: "Property Title (Carta)", size: "PDF · 0.8 MB" },
      { id: "terms", name: "Terms and Conditions", size: "PDF · 0.4 MB" },
    ],
    commission: { ownerPct: 100, listingAgentPct: 0, buyerAgentPct: 0, platformPct: 0 },
    meta: { leaseId: "lease_1", monthlyRentEtb: 45000, noticeDays: 60, renewalOption: "12 months" },
    status: "review",
    signature: null,
    payment: null,
    paymentDueAt: null,
    events: [{ at: "2026-12-01T00:00:00.000Z", actor: "Abebe Kebede", label: "Lease agreement drafted" }],
    ...overrides,
  } as Contract
}

describe("contract documents", () => {
  it("builds a lease agreement PDF summary with rent and deposit instead of sale amounts", () => {
    const { title, lines } = documentPdfLines(makeContract(), "lease-agreement")
    expect(title).toBe("REA-LEASE-2026-1234 - Residential Lease Agreement")
    const text = lines.join("\n")
    expect(text).toContain("Type: Lease agreement")
    expect(text).toContain("Monthly rent: ETB 45,000")
    expect(text).toContain("Security deposit: ETB 90,000")
    expect(text).not.toContain("Four-party commission split")
  })

  it("renders a bilingual printable HTML copy for mandates", () => {
    const contract = makeContract({ kind: "mandate", id: "REA-MANDATE-2026-4321", meta: { commissionPct: 2.5, durationMonths: 6 } })
    const html = renderContractHtml(contract, "mandate-agreement")
    expect(html).toContain("Agency Mandate Agreement")
    expect(html).toContain(CONTRACT_KIND_LABELS.mandate.am)
    expect(html).toContain("Agency fee")
    expect(html).toContain("lang=\"am\"")
    expect(html).not.toContain("<script")
  })

  it("escapes user-controlled text in the HTML document", () => {
    const contract = makeContract({ title: "<img src=x onerror=alert(1)>" })
    const html = renderContractHtml(contract, "lease-agreement")
    expect(html).not.toContain("<img src=x onerror=alert(1)>")
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;")
  })

  it("keeps the sale commission split on sale contracts", () => {
    const contract = makeContract({
      kind: "sale",
      id: "REA-SALE-2026-0001",
      priceEtb: 10_000_000,
      amountDueEtb: 9_700_000,
      paymentType: "Sale agreement",
      commission: { ownerPct: 92.5, listingAgentPct: 2.5, buyerAgentPct: 2.5, platformPct: 2.5 },
    })
    const { lines } = documentPdfLines(contract, "sale-agreement")
    expect(lines.join("\n")).toContain("Owner 92.5% - ETB 9,250,000")
  })
})
