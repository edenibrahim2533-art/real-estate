const PAGE_WIDTH = 595
const PAGE_HEIGHT = 842
const MARGIN = 56
const BODY_LINE_HEIGHT = 15
const MAX_BODY_LINES = 46

function asciiSafe(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u00b7/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[^\x20-\x7e]/g, "")
}

function escapePdfText(input: string): string {
  return input.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
}

function wrap(text: string, width: number): string[] {
  const words = asciiSafe(text).split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let current = ""
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length > width && current) {
      lines.push(current)
      current = word
    } else {
      current = candidate
    }
  }
  if (current) lines.push(current)
  return lines.length ? lines : [""]
}

/**
 * Builds a single-page, text-only PDF (A4) using the two standard Helvetica fonts.
 * Enough for generated contract summaries without pulling in a PDF dependency.
 */
export function buildTextPdf(title: string, lines: string[]): Uint8Array<ArrayBuffer> {
  const heading = wrap(title, 58).slice(0, 2)
  const body = lines.flatMap((line) => (line ? wrap(line, 92) : [""])).slice(0, MAX_BODY_LINES)

  const headingOps = heading
    .map((line, index) => `${index === 0 ? "" : "0 -20 Td\n"}(${escapePdfText(line)}) Tj`)
    .join("\n")
  const bodyOps = body.map((line) => `(${escapePdfText(line)}) Tj T*`).join("\n")

  const headingBottom = PAGE_HEIGHT - MARGIN - (heading.length - 1) * 20
  const content = [
    "BT",
    "/F1 17 Tf",
    `${MARGIN} ${headingBottom} Td`,
    headingOps,
    "ET",
    "BT",
    "/F2 10.5 Tf",
    `${MARGIN} ${headingBottom - 34} Td`,
    `${BODY_LINE_HEIGHT} TL`,
    bodyOps || "() Tj T*",
    "ET",
  ].join("\n")

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> /Contents 4 0 R >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]

  let pdf = "%PDF-1.4\n"
  const offsets: number[] = []
  objects.forEach((object, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
  })

  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const offset of offsets) {
    pdf += `${offset.toString().padStart(10, "0")} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`

  return new TextEncoder().encode(pdf) as Uint8Array<ArrayBuffer>
}
