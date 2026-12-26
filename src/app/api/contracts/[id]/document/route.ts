import { NextResponse } from "next/server"
import { userFromRequest } from "@/lib/data-store"
import { canViewContract, getContract } from "@/lib/contract-store"
import { buildTextPdf } from "@/lib/contract-pdf"
import { documentPdfLines, renderContractHtml } from "@/lib/contract-document"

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

  const url = new URL(request.url)
  const doc = contract.documents.find((item) => item.id === url.searchParams.get("doc"))
  if (!doc) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 })
  }

  if (url.searchParams.get("format") === "html") {
    return new Response(renderContractHtml(contract, doc.id), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `inline; filename="${contract.id}-${doc.id}.html"`,
        "Cache-Control": "no-store",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
        "X-Content-Type-Options": "nosniff",
      },
    })
  }

  const { title, lines } = documentPdfLines(contract, doc.id)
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
