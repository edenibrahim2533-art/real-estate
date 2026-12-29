import type { Contract, ContractDocument } from "@/lib/contract-store"

/**
 * Contract document rendering: English PDF lines (Helvetica-safe ASCII) and a bilingual
 * EN / አማርኛ printable HTML version (the standard PDF fonts cannot carry Ethiopic glyphs).
 */

const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })

export const CONTRACT_KIND_LABELS: Record<Contract["kind"], { en: string; am: string }> = {
  sale: { en: "Sale agreement", am: "የሽያጭ ስምምነት" },
  lease: { en: "Lease agreement", am: "የኪራይ ስምምነት" },
  mandate: { en: "Agency mandate", am: "የኤጀንሲ ውክልና ስምምነት" },
  offer: { en: "Offer agreement", am: "የግዢ አቅርቦት ስምምነት" },
}

function primaryDocumentLabel(kind: Contract["kind"]): { title: string; am: string } {
  if (kind === "lease") return { title: "Residential Lease Agreement", am: "የመኖሪያ ኪራይ ስምምነት" }
  if (kind === "mandate") return { title: "Agency Mandate Agreement", am: "የኤጀንሲ ውክልና ስምምነት" }
  if (kind === "offer") return { title: "Property Offer Agreement", am: "የንብረት ግዢ አቅርቦት ስምምነት" }
  return { title: "Sale Agreement", am: "የሽያጭ ስምምነት" }
}

function partyLabels(contract: Contract): { seller: string; buyer: string } {
  if (contract.kind === "lease") return { seller: "Landlord", buyer: "Tenant" }
  if (contract.kind === "mandate") return { seller: "Owner", buyer: "Agent" }
  return { seller: "Seller", buyer: "Buyer" }
}

function amountRows(contract: Contract): Array<{ label: string; am: string; value: string }> {
  if (contract.kind === "lease") {
    const meta = (contract.meta ?? {}) as { startDate?: string; endDate?: string; noticeDays?: number; renewalOption?: string }
    return [
      { label: "Monthly rent", am: "የወር ኪራይ", value: etb(contract.priceEtb) },
      { label: "Security deposit", am: "የዋስትና ተቀማጭ", value: etb(contract.reservationEtb) },
      { label: "Lease start", am: "የኪራይ መጀመሪያ", value: meta.startDate ? day(meta.startDate) : "—" },
      { label: "Lease end", am: "የኪራይ መጨረሻ", value: meta.endDate ? day(meta.endDate) : day(contract.completionDate) },
      { label: "Notice period", am: "የማሳወቂያ ጊዜ", value: `${meta.noticeDays ?? 60} days` },
      { label: "Renewal option", am: "የማደስ አማራጭ", value: meta.renewalOption || "—" },
    ]
  }
  if (contract.kind === "offer") {
    const meta = (contract.meta ?? {}) as { financing?: string }
    return [
      { label: "Accepted offer amount", am: "የተቀበለ አቅርቦት መጠን", value: etb(contract.priceEtb) },
      { label: "Amount due on signing", am: "በፊርማ ጊዜ የሚከፈል", value: etb(contract.amountDueEtb) },
      { label: "Payment method", am: "የክፍያ ዘዴ", value: meta.financing || contract.paymentType },
      { label: "Offer expires", am: "አቅርቦቱ የሚያበቃበት", value: day(contract.completionDate) },
    ]
  }
  if (contract.kind === "mandate") {
    const meta = (contract.meta ?? {}) as { durationMonths?: number; commissionPct?: number }
    return [
      { label: "Property price", am: "የንብረት ዋጋ", value: etb(contract.priceEtb) },
      { label: "Agency fee", am: "የኤጀንሲ ክፍያ", value: `${meta.commissionPct ?? contract.commission.listingAgentPct}% of sale price` },
      { label: "Mandate term", am: "የውክልና ጊዜ", value: `${meta.durationMonths ?? "—"} months` },
      { label: "Mandate expires", am: "ውክልናው የሚያበቃበት", value: day(contract.completionDate) },
    ]
  }
  return [
    { label: "Property price", am: "የንብረት ዋጋ", value: etb(contract.priceEtb) },
    { label: "Reservation paid", am: "የተከፈለ ቅድመ ክፍያ", value: etb(contract.reservationEtb) },
    { label: "Amount due on completion", am: "በማጠናቀቅ ላይ የሚከፈል", value: etb(contract.amountDueEtb) },
    { label: "Payment type", am: "የክፍያ ዓይነት", value: contract.paymentType },
  ]
}

function termsFor(contract: Contract): Array<{ en: string; am: string }> {
  if (contract.kind === "lease") {
    return [
      { en: "The landlord lets and the tenant takes the premises described above for the lease term.", am: "አከራዩ ከላይ የተገለጸውን ንብረት ለተጠቀሰው ጊዜ ለተከራዩ ያከራያል።" },
      { en: "Rent is payable monthly in advance; the security deposit is refundable at handover less any agreed deductions.", am: "የኪራይ ክፍያ በየወሩ በቅድሚያ ይከፈላል፤ የዋስትና ተቀማጭ በተስማሙት ቅናሽ ቀርቶ በርክክብ ጊዜ ይመለሳል።" },
      { en: "Either party may end the lease by giving the notice stated above in writing.", am: "ማንኛውም ወገን ከላይ በተጠቀሰው የማሳወቂያ ጊዜ በጽሑፍ ማሳወቅ ስምምነቱን ማቋረጥ ይችላል።" },
      { en: "Disputes are handled under Ethiopian law through the platform dispute process.", am: "ክርክሮች በኢትዮጵያ ሕግ መሠረት በመድረኩ የክርክር ሂደት ይፈታሉ።" },
    ]
  }
  if (contract.kind === "offer") {
    return [
      { en: "The seller accepts the buyer's offer for the property at the price and payment method stated above.", am: "ሻጩ በላይ በተጠቀሰው ዋጋና የክፍያ ዘዴ ገዢው ያቀረበውን አቅርቦት ይቀበላል።" },
      { en: "This offer agreement records the agreed price and terms. The sale agreement, payment and Carta transfer follow the reservation process.", am: "ይህ የአቅርቦት ስምምነት የተስማሙበትን ዋጋና ሁኔታዎች ይመዘግባል። የሽያጭ ስምምነቱ፣ ክፍያውና የካርታ ሽግግሩ በቅድመ ክፍያ ሂደቱ ይከተላሉ።" },
      { en: "The offer agreement is binding on both parties once signed electronically.", am: "የአቅርቦት ስምምነቱ በኤሌክትሮኒክ ፊርማ ከተፈረመ በኋላ በሁለቱም ወገኖች ላይ አስገዳጅ ነው።" },
      { en: "Disputes are handled under Ethiopian law through the platform dispute process.", am: "ክርክሮች በኢትዮጵያ ሕግ መሠረት በመድረኩ የክርክር ሂደት ይፈታሉ።" },
    ]
  }
  if (contract.kind === "mandate") {
    return [
      { en: "The owner authorises the agent to market the property and introduce buyers for the mandate term.", am: "ባለቤቱ ወኪሉ ንብረቱን ለማስተዋወቅና ገዢዎችን ለማምጣት በውክልና ጊዜው ውስጥ እንዲሠራ ያስቀምጣል።" },
      { en: "The agency fee is payable from the sale proceeds when a sale introduced under this mandate completes.", am: "የኤጀንሲ ክፍያ በዚህ ውክልና የቀረበ ሽያጭ ሲጠናቀቅ ከሽያጭ ገንዘብ ይከፈላል።" },
      { en: "Signing this mandate records the owner's explicit consent to the agent's assignment on the property.", am: "ይህን ውክልና መፈረም ባለቤቱ ወኪሉ በንብረቱ ላይ እንዲሠራ በግልጽ መስማማቱን ያረጋግጣል።" },
      { en: "The agent acts in the owner's interest and must disclose any conflict of interest.", am: "ወኪሉ በባለቤቱ ጥቅም ይሠራል፤ ማንኛውንም የጥቅም ግጭት ይግለጽ።" },
    ]
  }
  return [
    { en: "The buyer accepts the property in the condition described in the listing and inspection record.", am: "ገዢው ንብረቱን በማስታወቂያውና በምርመራ መዝገቡ በተገለጸው ሁኔታ ይቀበላል።" },
    { en: "The reservation payment is credited against the property price and is non-refundable after signature.", am: "ቅድመ ክፍያው ከንብረቱ ዋጋ ይቀነሳል፤ ከፊርማ በኋላ አይመለስም።" },
    { en: "The remaining amount is payable within 24 hours of the electronic signature.", am: "ቀሪው ገንዘብ ከኤሌክትሮኒክ ፊርማ በኋላ በ24 ሰዓት ውስጥ ይከፈላል።" },
    { en: "Ownership transfer is completed through the Carta registry once payment is confirmed.", am: "ክፍያው ሲረጋገጥ የባለቤትነት ሽግግር በካርታ መዝገብ ቤት ይጠናቀቃል።" },
    { en: "Commission is shared by the owner, listing agent, buyer agent and the EthioEstate platform as stated below.", am: "ኮሚሽኑ ከዚህ በታች በተገለጸው መሠረት በባለቤቱ፣ በወኪሉ፣ በገዢ ወኪሉና በኢትዮኤስቴት መድረክ ይከፈላል።" },
    { en: "Disputes are handled under Ethiopian law through the platform dispute process.", am: "ክርክሮች በኢትዮጵያ ሕግ መሠረት በመድረኩ የክርክር ሂደት ይፈታሉ።" },
  ]
}

function contractSummaryLines(contract: Contract): string[] {
  const split = splitAmounts(contract)
  const party = partyLabels(contract)
  const lines = [
    `Contract number: ${contract.id}`,
    `Type: ${CONTRACT_KIND_LABELS[contract.kind].en}`,
    `Property: ${contract.title}, ${contract.location}`,
    ...(contract.areaSqm ? [`${contract.beds} bedrooms - ${contract.baths} bathrooms - ${contract.areaSqm} m2`] : []),
    `${party.seller}: ${contract.seller}`,
    `${party.buyer}: ${contract.buyerName} (${contract.buyerPhone || "no phone on file"})`,
    ...amountRows(contract).map((row) => `${row.label}: ${row.value}`),
    `Contract date: ${day(contract.contractDate)}`,
    `Completion date: ${day(contract.completionDate)}`,
    "",
  ]
  if (contract.signature) {
    lines.push(
      `Signature: ${contract.signature.signerName} (${contract.signature.method === "drawn" ? "drawn e-signature" : "phone OTP"})`,
      `Signed at: ${new Date(contract.signature.signedAt).toISOString()}`,
    )
  } else {
    lines.push("Signature: pending")
  }
  if (contract.payment) {
    lines.push(
      `Payment: ${etb(contract.payment.amountEtb)} via ${contract.payment.method}`,
      `Payment reference: ${contract.payment.reference}`,
      `Paid at: ${new Date(contract.payment.paidAt).toISOString()}`,
    )
  } else if (contract.kind === "sale") {
    lines.push("Payment: pending")
  }
  if (contract.kind === "sale") {
    lines.push(
      "",
      "Four-party commission split (calculated on the property price):",
      `Owner ${contract.commission.ownerPct}% - ${etb(split.owner)}`,
      `Listing agent ${contract.commission.listingAgentPct}% - ${etb(split.listingAgent)}`,
      `Buyer agent ${contract.commission.buyerAgentPct}% - ${etb(split.buyerAgent)}`,
      `EthioEstate platform ${contract.commission.platformPct}% - ${etb(split.platform)}`,
    )
  }
  lines.push(
    "",
    "Activity trail:",
    ...contract.events.map((event) => `${new Date(event.at).toISOString()} - ${event.actor}: ${event.label}`),
  )
  return lines
}

function splitAmounts(contract: Contract): { owner: number; listingAgent: number; buyerAgent: number; platform: number } {
  const round = (pct: number) => Math.round((contract.priceEtb * pct) / 100)
  return {
    owner: round(contract.commission.ownerPct),
    listingAgent: round(contract.commission.listingAgentPct),
    buyerAgent: round(contract.commission.buyerAgentPct),
    platform: round(contract.commission.platformPct),
  }
}

export function documentPdfLines(contract: Contract, doc: ContractDocument["id"]): { title: string; lines: string[] } {
  const base = contractSummaryLines(contract)
  const primary = primaryDocumentLabel(contract.kind)
  if (doc === "sale-agreement" || doc === "lease-agreement" || doc === "mandate-agreement" || doc === "offer-agreement") {
    return { title: `${contract.id} - ${primary.title}`, lines: base }
  }
  if (doc === "title-deed") {
    return {
      title: `${contract.id} - Property Title (Carta)`,
      lines: [
        `Title reference: CARTA-${contract.id.slice(-6)}`,
        `Property: ${contract.title}, ${contract.location}`,
        `Registered owner: ${contract.seller}`,
        `Transferee: ${contract.buyerName}`,
        `Verification status: ${contract.status === "completed" ? "Transfer recorded" : "Verified for transfer"}`,
        "",
        ...base,
      ],
    }
  }
  return {
    title: `${contract.id} - Terms and Conditions`,
    lines: [...termsFor(contract).map((term, index) => `${index + 1}. ${term.en}`), "", ...base],
  }
}

function esc(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
}

function row(label: string, am: string, value: string): string {
  return `<tr><th><span>${esc(label)}</span><small lang="am">${esc(am)}</small></th><td>${esc(value)}</td></tr>`
}

/** Self-contained printable bilingual contract document. */
export function renderContractHtml(contract: Contract, doc: ContractDocument["id"]): string {
  const party = partyLabels(contract)
  const kind = CONTRACT_KIND_LABELS[contract.kind]
  const primary = primaryDocumentLabel(contract.kind)
  const docTitle = doc === "title-deed" ? "Property Title (Carta)" : doc === "terms" ? "Terms and Conditions" : primary.title
  const docTitleAm = doc === "title-deed" ? "የንብረት ይዞታ ማስረጃ" : doc === "terms" ? "ደንቦችና ሁኔታዎች" : primary.am
  const split = splitAmounts(contract)

  const commission =
    contract.kind === "sale"
      ? `<section><h2>Commission split <small lang="am">የኮሚሽን ክፍፍል</small></h2><table>
${row("Owner", "ባለቤት", `${contract.commission.ownerPct}% · ${etb(split.owner)}`)}
${row("Listing agent", "የማስታወቂያ ወኪል", `${contract.commission.listingAgentPct}% · ${etb(split.listingAgent)}`)}
${row("Buyer agent", "የገዢ ወኪል", `${contract.commission.buyerAgentPct}% · ${etb(split.buyerAgent)}`)}
${row("EthioEstate platform", "የኢትዮኤስቴት መድረክ", `${contract.commission.platformPct}% · ${etb(split.platform)}`)}
</table></section>`
      : ""

  const terms =
    doc === "terms" || doc === "sale-agreement" || doc === "lease-agreement" || doc === "mandate-agreement" || doc === "offer-agreement"
      ? `<section><h2>Terms <small lang="am">ደንቦችና ሁኔታዎች</small></h2><ol class="terms">
${termsFor(contract).map((term) => `<li><p>${esc(term.en)}</p><p lang="am" class="am">${esc(term.am)}</p></li>`).join("\n")}
</ol></section>`
      : ""

  const events = `<section><h2>Activity trail <small lang="am">የእንቅስቃሴ መዝገብ</small></h2><ul class="events">
${contract.events.map((event) => `<li><time>${esc(new Date(event.at).toISOString().slice(0, 16).replace("T", " "))} UTC</time> ${esc(event.actor)}: ${esc(event.label)}</li>`).join("\n")}
</ul></section>`

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(contract.id)} · ${esc(docTitle)}</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #f4f2ec; color: #1e2a24; font: 14px/1.6 Georgia, "Times New Roman", serif; }
  main { max-width: 820px; margin: 24px auto; background: #fff; padding: 48px; border-top: 6px solid #1f4d3a; }
  header { display: flex; justify-content: space-between; gap: 24px; align-items: flex-start; border-bottom: 1px solid #c9c3b4; padding-bottom: 16px; }
  .brand { font: 700 13px/1.2 system-ui, sans-serif; letter-spacing: .18em; text-transform: uppercase; color: #1f4d3a; }
  h1 { font-size: 26px; margin: 6px 0 2px; }
  h1 small { display: block; font-size: 17px; font-weight: 400; color: #5b665f; }
  h2 { font: 700 12px/1.2 system-ui, sans-serif; letter-spacing: .14em; text-transform: uppercase; color: #1f4d3a; margin: 28px 0 8px; }
  h2 small { font: 400 14px/1.4 "Noto Sans Ethiopic", "Nyala", serif; letter-spacing: 0; text-transform: none; color: #5b665f; margin-left: 8px; }
  .ref { font: 600 12px/1.4 system-ui, sans-serif; text-align: right; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 7px 0; border-bottom: 1px solid #e6e2d6; vertical-align: top; }
  th { width: 46%; font-weight: 400; color: #3d4a43; }
  th small { display: block; color: #7a857e; font-family: "Noto Sans Ethiopic", "Nyala", serif; }
  td { font-weight: 600; }
  ol.terms { padding-left: 20px; margin: 0; }
  ol.terms li { margin-bottom: 10px; }
  ol.terms .am, td .am { color: #4a574f; font-family: "Noto Sans Ethiopic", "Nyala", serif; }
  ol.terms p { margin: 0; }
  .events { list-style: none; padding: 0; margin: 0; font: 13px/1.7 system-ui, sans-serif; }
  .events time { color: #7a857e; font-variant-numeric: tabular-nums; margin-right: 6px; }
  .signature { margin-top: 28px; display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
  .signature div { border-top: 1px solid #1e2a24; padding-top: 6px; font-size: 13px; color: #3d4a43; }
  footer { margin-top: 32px; font: 11px/1.6 system-ui, sans-serif; color: #7a857e; border-top: 1px solid #c9c3b4; padding-top: 10px; }
  @media print { body { background: #fff; } main { margin: 0; max-width: none; padding: 24px; border-top-width: 4px; } }
  @media (max-width: 640px) { main { padding: 24px; margin: 0; } header { flex-direction: column; } .ref { text-align: left; } .signature { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <div class="brand">EthioEstate · Verified property marketplace</div>
      <h1>${esc(docTitle)}<small lang="am">${esc(docTitleAm)}</small></h1>
    </div>
    <div class="ref">
      <div>${esc(contract.id)}</div>
      <div lang="am">${esc(kind.am)}</div>
      <div>${esc(day(contract.contractDate))}</div>
    </div>
  </header>

  <section>
    <h2>Parties &amp; property <small lang="am">ወገኖችና ንብረት</small></h2>
    <table>
      ${row("Property", "ንብረት", `${contract.title}${contract.location ? `, ${contract.location}` : ""}`)}
      ${row(party.seller, party.seller === "Landlord" ? "አከራይ" : party.seller === "Owner" ? "ባለቤት" : "ሻጭ", contract.seller)}
      ${row(party.buyer, party.buyer === "Tenant" ? "ተከራይ" : party.buyer === "Agent" ? "ወኪል" : "ገዢ", `${contract.buyerName}${contract.buyerPhone ? ` · ${contract.buyerPhone}` : ""}`)}
      ${contract.areaSqm ? row("Size", "ስፋት", `${contract.beds} bed · ${contract.baths} bath · ${contract.areaSqm} m²`) : ""}
    </table>
  </section>

  <section>
    <h2>Amounts &amp; dates <small lang="am">ገንዘብና ቀኖች</small></h2>
    <table>
      ${amountRows(contract).map((item) => row(item.label, item.am, item.value)).join("\n")}
      ${row("Contract date", "የውል ቀን", day(contract.contractDate))}
      ${row("Completion date", "የማጠናቀቂያ ቀን", day(contract.completionDate))}
    </table>
  </section>

  ${terms}
  ${commission}

  <section>
    <h2>Signature &amp; payment <small lang="am">ፊርማና ክፍያ</small></h2>
    <table>
      ${row("Signed by", "የፈረመው", contract.signature ? `${contract.signature.signerName} (${contract.signature.method === "drawn" ? "drawn e-signature" : "one-time code"})` : "Pending / በመጠባበቅ ላይ")}
      ${contract.signature ? row("Signed at", "የፈረመበት ጊዜ", new Date(contract.signature.signedAt).toISOString().replace("T", " ").slice(0, 19) + " UTC") : ""}
      ${contract.payment ? row("Payment", "ክፍያ", `${etb(contract.payment.amountEtb)} · ${contract.payment.method} · ref ${contract.payment.reference}`) : contract.kind === "sale" ? row("Payment", "ክፍያ", "Pending / በመጠባበቅ ላይ") : ""}
    </table>
    <div class="signature">
      <div>${esc(party.seller)} · ${esc(contract.seller)}</div>
      <div>${esc(party.buyer)} · ${esc(contract.buyerName)}</div>
    </div>
  </section>

  ${events}

  <footer>
    Generated by EthioEstate on ${esc(day(new Date().toISOString()))}. This bilingual copy is for reading and printing; the
    English PDF version is the reference copy. · ይህ በሁለት ቋንቋ የቀረበ ቅጂ ለማንበብና ለማተም የቀረበ ሲሆን የእንግሊዝኛው PDF ቅጂ ዋቢ ነው።
  </footer>
</main>
</body>
</html>`
}
