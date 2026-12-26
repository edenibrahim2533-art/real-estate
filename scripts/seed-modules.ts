import { existsSync, readFileSync } from "node:fs"

for (const file of [".env.development.local", ".env.local", ".env"]) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

const DAY = 86_400_000
const dateOnly = (days: number) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10)

async function main() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set")
  const { db } = await import("../src/lib/db")
  const t = await import("../src/lib/db/schema")
  const { eq, and } = await import("drizzle-orm")
  const rental = await import("../src/lib/rental-store")
  const ops = await import("../src/lib/agent-ops-store")
  const finance = await import("../src/lib/finance-store")
  const money = await import("../src/lib/monetisation-store")
  const reviews = await import("../src/lib/reviews-store")
  const chat = await import("../src/lib/chat-store")
  const contracts = await import("../src/lib/contract-store")
  const { findUserById, createAudit } = await import("../src/lib/data-store")

  const buyer = await findUserById("u-buyer")
  const owner = await findUserById("u-owner")
  const agent = await findUserById("u-agent")
  if (!buyer || !owner || !agent) {
    console.log("base users missing — run pnpm db:seed first")
    process.exit(0)
  }
  const properties = await db.select().from(t.properties).limit(20)
  const saleProperty = properties.find((p) => p.purpose === "sale") ?? properties[0]
  const rentProperty = properties.find((p) => p.purpose === "rent") ?? saleProperty
  if (!saleProperty || !rentProperty) {
    console.log("no properties found — run pnpm db:seed first")
    process.exit(0)
  }

  /* -------------------------------- reference ------------------------------- */
  const existingReferrals = await ops.listReferrals(agent.id)
  let referral = existingReferrals[0]
  if (!referral) {
    referral = await ops.createReferral({ ownerUserId: agent.id, ownerName: agent.name, label: "Bole open-house flyer" })
    await ops.recordReferralEvent(referral.code, "click")
    await ops.recordReferralEvent(referral.code, "click")
    await ops.recordReferralEvent(referral.code, "signup", { actorUserId: buyer.id })
    await ops.recordReferralEvent(referral.code, "deal", { valueEtb: 12_500_000 })
    console.log(`seeded referral ${referral.code}`)
  }

  /* ------------------------------- availability ----------------------------- */
  const existingAvailability = await ops.getAgentAvailability(agent.id)
  if (!existingAvailability) {
    await ops.setAgentAvailability(
      agent.id,
      { status: "available", areas: ["Bole", "CMC", "Ayat", "Gerji"], lat: 9.0192, lng: 38.7896 },
      agent,
    )
    await ops.createAgentCheckin(agent.id, { lat: 9.0192, lng: 38.7896, accuracyM: 12, propertyId: saleProperty.id, kind: "viewing", note: "Met buyer at the CMC showing." }, agent)
    console.log("seeded agent availability + check-in")
  }

  /* ---------------------------------- leases -------------------------------- */
  const existingLeases = await rental.listLeases({ tenantId: buyer.id })
  // Legacy seed rows may exist without an instalment schedule; backfill those first.
  for (const lease of existingLeases) {
    const payments = await rental.listLeasePayments(lease.id)
    if (payments.length === 0) {
      const schedule = rental.buildRentSchedule({
        startDate: lease.startDate,
        endDate: lease.endDate,
        rentEtb: lease.rentEtb,
        depositEtb: lease.depositEtb,
      })
      const timestamp = new Date().toISOString()
      await db.insert(t.leasePayments).values(
        schedule.map((item, index) => ({
          id: `lp-seed-${lease.id}-${index}`,
          leaseId: lease.id,
          period: item.period,
          dueDate: item.dueDate,
          amountEtb: item.amountEtb,
          kind: item.kind,
          status: "due",
          createdAt: timestamp,
        })),
      )
      for (let i = 0; i < 6; i += 1) {
        await rental.payNextInstallment(lease.id, i % 2 === 0 ? "Telebirr" : "CBE Birr", buyer)
      }
      console.log(`backfilled rent schedule for lease ${lease.id}`)
    }
  }
  if (existingLeases.length === 0) {
    const lease = await rental.createLease(
      {
        propertyId: rentProperty.id,
        propertyTitle: rentProperty.title,
        unitLabel: `${rentProperty.location?.neighborhood ?? "Bole"} · Unit 302`,
        tenantId: buyer.id,
        tenantName: buyer.name,
        ownerId: owner.id,
        ownerName: owner.name,
        agentUserId: agent.id,
        agentName: agent.name,
        rentEtb: 35_000,
        depositEtb: 70_000,
        startDate: dateOnly(-180),
        endDate: dateOnly(185),
        noticeDays: 60,
        renewalOption: "12 months at market rate with a 5% cap",
      },
      owner,
    )
    // Pay the deposit plus the first five instalments so the schedule looks lived-in.
    for (let i = 0; i < 6; i += 1) {
      await rental.payNextInstallment(lease.id, i % 2 === 0 ? "Telebirr" : "CBE Birr", buyer)
    }
    console.log(`seeded lease ${lease.id} with rent schedule`)
  }

  /* ---------------------------------- wallet -------------------------------- */
  const agentWallet = await finance.getWallet(agent.id)
  if (agentWallet.balanceEtb === 0) {
    await finance.creditWallet(agent.id, 125_000, { memo: "Commission settled · CMC apartment sale", reference: "seed:agent" })
    await finance.creditWallet(owner.id, 42_000, { memo: "Rent received · current lease", reference: "seed:owner" })
    await finance.creditWallet(buyer.id, 5_000, { memo: "Wallet top-up", reference: "seed:buyer" })
    console.log("seeded wallets")
  }

  const splits = await finance.listCommissionSplits()
  if (splits.length === 0) {
    await finance.createCommissionSplit(
      {
        dealId: saleProperty.id,
        propertyId: saleProperty.id,
        propertyTitle: saleProperty.title,
        salePriceEtb: Number(saleProperty.priceEtb),
        commissionPercent: 2.5,
        parties: [
          { role: "listing_agent", name: agent.name, userId: agent.id, percent: 30 },
          { role: "selling_agent", name: "Hanna Girma", userId: null, percent: 35 },
          { role: "agency", name: "Abyssinia Realty", percent: 20 },
          { role: "platform", name: "EthioEstate platform", percent: 15 },
        ],
      },
      agent,
    )
    console.log("seeded commission split")
  }

  /* ------------------------------- monetisation ----------------------------- */
  if ((await money.listSubscriptions(agent.id)).length === 0) {
    await money.subscribe(agent.id, "pro", agent)
  }
  if ((await money.listBoosts(owner.id)).length === 0) {
    await money.createBoost({ propertyId: saleProperty.id, tier: "premium", days: 14 }, { ...owner, role: "owner" })
  }
  if ((await money.getCreditBalance(agent.id)) === 0) {
    await money.grantCredits(agent.id, 25, "Welcome credit pack", "seed", agent)
  }
  if ((await money.listBadges(agent.id)).length === 0) {
    await money.grantBadge(agent.id, "super_agent", agent)
    await money.grantBadge(agent.id, "verified_agent", agent)
  }

  /* --------------------------------- reviews -------------------------------- */
  const existingReviews = await reviews.listReviews({ targetType: "agent", targetId: agent.id })
  if (existingReviews.length === 0) {
    const published = await reviews.createReview(
      { targetType: "agent", targetId: agent.id, rating: 5, title: "Found us the right flat in CMC", body: "Samuel replied within minutes, arranged two viewings in one afternoon and handled the paperwork end to end." },
      buyer,
    )
    await reviews.moderateReview(published.id, "published", agent)
    await reviews.createReview(
      { targetType: "agency", targetId: "agency-abyssinia", rating: 4, title: "Clear and responsive", body: "The team kept us updated through every step of the lease signing and answered all our questions." },
      owner,
    )
    console.log("seeded reviews")
  }

  /* ---------------------------------- chat ---------------------------------- */
  const existingConversations = await chat.listConversations(buyer.id)
  if (existingConversations.length === 0) {
    const conversation = await chat.getOrCreateConversation({
      participantA: buyer.id,
      participantB: owner.id,
      propertyId: rentProperty.id,
      propertyTitle: rentProperty.title,
      subject: "Parking and utility bills",
      roleA: "Buyer",
      roleB: "Owner",
    })
    await chat.sendMessage(conversation.id, buyer.id, "Hello! Is the parking spot included in the monthly rent?", buyer)
    await chat.sendMessage(conversation.id, owner.id, "Yes, one covered space is included. Water is billed separately every quarter.", owner)
    console.log("seeded masked conversation")
  }

  /* ------------------------------- reservations ----------------------------- */
  const reservations = await finance.listReservations({ userId: buyer.id })
  if (reservations.length === 0) {
    const [unit] = await db
      .select()
      .from(t.units)
      .where(and(eq(t.units.status, "available")))
      .limit(1)
    if (unit) {
      await finance.createReservation({ unitId: unit.id, userId: buyer.id, userName: buyer.name, amountEtb: 50_000, holdHours: 96 }, buyer)
      console.log("seeded unit reservation")
    } else {
      await finance.createReservation({ propertyId: rentProperty.id, userId: buyer.id, userName: buyer.name, amountEtb: 10_000, holdHours: 96 }, buyer)
      console.log("seeded property reservation")
    }
  }

  /* -------------------------------- contracts ------------------------------- */
  // Drafts a real sale agreement through the same path the Convert button uses,
  // then leaves it awaiting the buyer's e-signature.
  if (reservations.length > 0) {
    const existingContracts = await contracts.listContractsFor(buyer)
    const active = reservations.find((item) => item.status === "held" || item.status === "reserved")
    if (existingContracts.length === 0 && active) {
      const drafted = await contracts.createContractFromReservation(active.id, buyer)
      if (drafted.ok && drafted.contract) {
        await finance.updateReservationStatus(active.id, "converted", buyer)
        await contracts.markReviewed(drafted.contract.id, buyer)
        console.log("seeded contract from reservation")
      }
    }
  }

  await createAudit(owner, "seed.modules_completed", "phase-2-3 modules")
  console.log("module seed complete")
  process.exit(0)
}

main().catch((error) => {
  console.error("module seed failed", error)
  process.exit(1)
})
