import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { canViewContract, commissionAmounts, getContract, type Contract, type ContractDocument } from "@/lib/contract-store"
import { buildTextPdf } from "@/lib/contract-pdf"

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })

function contractLines(contract: Contract): string[] {
  const split = commissionAmounts(contract)
  const lines = [
    `Contract number: ${contract.id}`,
    `Property: ${contract.title}, ${contract.location}`,
    `${contract.beds} bedrooms - ${contract.baths} bathrooms - ${contract.areaSqm} m2`,
    `Seller: ${contract.seller}`,
    `Buyer: ${contract.buyerName} (${contract.buyerPhone})`,
    `Property price: ${etb(contract.priceEtb)}`,
    `Reservation paid: ${etb(contract.reservationEtb)}`,
    `Amount paid on completion: ${etb(contract.amountDueEtb)}`,
    `Payment type: ${contract.paymentType}`,
    `Contract date: ${day(contract.contractDate)}`,
    `Completion date: ${day(contract.completionDate)}`,
    "",
  ]
  if (contract.signature) {
    lines.push(
      `Signature: ${contract.signature.signerName} (${contract.signature.method === "drawn" ? "drawn e-signature" : "phone OTP"})`,
      `Signed at: ${new Date(contract.signature.signedAt).toISOString()}`
    )
  } else {
    lines.push("Signature: pending")
  }
  if (contract.payment) {
    lines.push(
      `Payment: ${etb(contract.payment.amountEtb)} via ${contract.payment.method}`,
      `Payment reference: ${contract.payment.reference}`,
      `Paid at: ${new Date(contract.payment.paidAt).toISOString()}`
    )
  } else {
    lines.push("Payment: pending")
  }
  lines.push(
    "",
    "Four-party commission split (calculated on the property price):",
    `Owner ${contract.commission.ownerPct}% - ${etb(split.owner)}`,
    `Listing agent ${contract.commission.listingAgentPct}% - ${etb(split.listingAgent)}`,
    `Buyer agent ${contract.commission.buyerAgentPct}% - ${etb(split.buyerAgent)}`,
    `Platform ${contract.commission.platformPct}% - ${etb(split.platform)}`,
    "",
    "Activity trail:",
    ...contract.events.map((event) => `${new Date(event.at).toISOString()} - ${event.actor}: ${event.label}`)
  )
  return lines
}

function documentLines(contract: Contract, doc: ContractDocument["id"]): { title: string; lines: string[] } {
  const base = contractLines(contract)
  if (doc === "sale-agreement") {
    return { title: `${contract.id} - Sale Agreement`, lines: base }
  }
  if (doc === "title-deed") {
    return {
      title: `${contract.id} - Property Title (Carta)`,
      lines: [
        `Title reference: CARTA-${contract.id.slice(-6)}`,
        `Property: ${contract.title}, ${contract.location}`,
        `Registered owner / seller: ${contract.seller}`,
        `Transferee: ${contract.buyerName}`,
        `Verification status: ${contract.status === "completed" ? "Transfer recorded after completion payment" : "Verified for transfer on completion"}`,
        "",
        ...base,
      ],
    }
  }
  return {
    title: `${contract.id} - Terms and Conditions`,
    lines: [
      "1. The buyer accepts the property in the condition described in the listing and inspection record.",
      "2. The reservation payment is credited against the property price and is non-refundable after signature.",
      "3. The remaining amount is payable within 24 hours of the electronic signature.",
      "4. Ownership transfer is completed through the Carta registry once payment is confirmed.",
      "5. Commission is shared by the owner, listing agent, buyer agent and the EthioEstate platform as stated below.",
      "6. Disputes are handled under Ethiopian law through the platform dispute process.",
      "",
      ...base,
    ],
  }
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const user = await userFromRequest(request)
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const contract = await getContract(id)
  if (!contract || !canViewContract(user, contract)) {
    return NextResponse.json({ error: "Contract not found." }, { status: 404 })
  }

  const doc = contract.documents.find((item) => item.id === new URL(request.url).searchParams.get("doc"))
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 })
  }

  const { title, lines } = documentLines(contract, doc.id)
  const pdf = buildTextPdf(title, lines)
  const filename = `${contract.id}-${doc.id}.pdf`

  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  })
}
