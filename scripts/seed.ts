import { existsSync, readFileSync } from "node:fs"

// tsx does not load Next.js env files automatically, so pull them in before importing the db client.
for (const file of [".env.development.local", ".env.local", ".env"]) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

const DAY = 86_400_000
const isoFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString()

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set")
  }
  const { db } = await import("../src/lib/db")
  const t = await import("../src/lib/db/schema")
  const seed = await import("../src/lib/seed-data")
  const { listings } = await import("../src/lib/ee-data")
  const { getPropertyDetail } = await import("../src/lib/property-details")

  /* ---------------------------------- users --------------------------------- */
  const userCount = (await db.select({ id: t.users.id }).from(t.users).limit(1)).length
  if (userCount === 0) {
    await db.insert(t.users).values(seed.seedUsers).onConflictDoNothing()
    console.log(`seeded ${seed.seedUsers.length} users`)
  } else {
    console.log("users already present, skipping")
  }

  /* ------------------------------- properties ------------------------------- */
  const propertyCount = (await db.select({ id: t.properties.id }).from(t.properties).limit(1)).length
  if (propertyCount === 0) {
    const TYPE_MAP: Record<string, string> = {
      Apartment: "apartment",
      House: "house",
      Villa: "villa",
      Commercial: "commercial",
      Land: "land",
    }
    const catalogueRows = listings.map((listing, index) => {
      const detail = getPropertyDetail(listing)
      const city = listing.location.split(",").pop()?.trim() || "Addis Ababa"
      const createdAt = isoFromNow(-(index + 2))
      return {
        id: `p-${listing.slug}`,
        slug: listing.slug,
        title: listing.title,
        description: detail.description,
        purpose: listing.purpose,
        propertyType: TYPE_MAP[listing.type] ?? "apartment",
        status: "published",
        priceEtb: listing.price,
        priceUsd: listing.priceUsd,
        location: {
          city,
          subcity: listing.neighborhood,
          neighborhood: listing.neighborhood,
          ...(city === "Addis Ababa" ? { region: "Addis Ababa" } : {}),
        },
        lat: listing.lat,
        lng: listing.lng,
        bedrooms: listing.beds,
        bathrooms: listing.baths,
        areaSqm: listing.area,
        yearBuilt: detail.yearBuilt ?? null,
        images: detail.photos.map((photo) => photo.src),
        amenities: detail.amenities.map((item) => item.label),
        features: detail.features.map((item) => item.label),
        media: { panoramas: detail.panoramas, video: detail.video ?? null, model: detail.model ?? null } as Record<
          string,
          unknown
        >,
        detail: null,
        featured: listing.tag === "Featured",
        cartaVerified: listing.verified,
        cartaId: null,
        viewsCount: 40 + index * 13,
        ownerId: "u-owner",
        agent: {
          id: "u-agent",
          name: listing.agent.name,
          agency: "Addis Prime Realty",
          phone: "+251 913 456 789",
          email: "agent@demo.com",
        } as never,
        locationPrivacy: detail.locationPrivacy,
        lastVerifiedAt: createdAt,
        proofOfLifeDueAt: isoFromNow(14),
        duplicateOfId: null,
        createdAt,
        updatedAt: createdAt,
      }
    })
    const dbListingRows = seed.seedProperties.map((property) => ({
      ...property,
      slug: property.slug ?? null,
      agent: property.agent as never,
      media: (property.media ?? null) as Record<string, unknown> | null,
      detail: null,
      proofOfLifeDueAt: property.proofOfLifeDueAt ?? isoFromNow(14),
      duplicateOfId: null,
    }))
    const rows = [...catalogueRows, ...dbListingRows] as (typeof t.properties.$inferInsert)[]
    for (let i = 0; i < rows.length; i += 20) {
      await db.insert(t.properties).values(rows.slice(i, i + 20)).onConflictDoNothing()
    }
    console.log(`seeded ${rows.length} properties`)
  }

  /* --------------------------- projects and units --------------------------- */
  const projectCount = (await db.select({ id: t.projects.id }).from(t.projects).limit(1)).length
  if (projectCount === 0) {
    const projectRows = seed.seedProjects.map((project) => ({
      ...project,
      slug: project.slug ?? null,
    })) as (typeof t.projects.$inferInsert)[]
    await db.insert(t.projects).values(projectRows).onConflictDoNothing()
    console.log(`seeded ${projectRows.length} projects`)

    const unitRows: (typeof t.units.$inferInsert)[] = []
    seed.seedProjects.forEach((project, projectIndex) => {
      const blocks = ["A", "B"]
      for (let i = 0; i < project.totalUnits; i += 1) {
        const block = blocks[i % 2]
        const floor = 1 + Math.floor(i / 4)
        const bedrooms = i % 3 === 0 ? 1 : i % 3 === 1 ? 2 : 3
        const status = i < 3 ? "sold" : i < 5 ? "reserved" : "available"
        unitRows.push({
          id: `${project.id}-u${String(i + 1).padStart(3, "0")}`,
          projectId: project.id,
          block,
          floor,
          unitNumber: `${block}-${String(floor).padStart(2, "0")}${String((i % 4) + 1).padStart(2, "0")}`,
          unitType: bedrooms === 1 ? "Studio" : `${bedrooms} Bedroom`,
          bedrooms,
          bathrooms: bedrooms === 1 ? 1 : 2,
          areaSqm: 48 + bedrooms * 22 + (i % 5),
          priceEtb: project.priceFromEtb + (bedrooms - 1) * Math.round(project.priceFromEtb * 0.28) + (projectIndex + 1) * 150_000,
          status,
          holdExpiresAt: null,
          heldBy: null,
          createdAt: isoFromNow(-(projectIndex + 6)),
        })
      }
    })
    await db.insert(t.units).values(unitRows).onConflictDoNothing()
    for (const project of seed.seedProjects) {
      const mine = unitRows.filter((unit) => unit.projectId === project.id)
      const sold = mine.filter((unit) => unit.status === "sold").length
      const available = mine.filter((unit) => unit.status === "available").length
      const { eq } = await import("drizzle-orm")
      await db
        .update(t.projects)
        .set({ unitsSold: sold, unitsAvailable: available, totalUnits: mine.length })
        .where(eq(t.projects.id, project.id))
    }
    console.log(`seeded ${unitRows.length} units`)
  }

  const milestoneCount = (await db.select({ id: t.projectMilestones.id }).from(t.projectMilestones).limit(1)).length
  if (milestoneCount === 0) {
    const template = [
      { title: "Site handover & excavation", description: "Land handover, surveying and foundation excavation.", status: "completed", offsetDays: -180, progress: 100 },
      { title: "Foundation & basement", description: "Reinforced foundation, basement walls and waterproofing.", status: "completed", offsetDays: -110, progress: 100 },
      { title: "Structure & concrete frame", description: "Columns, slabs and the full building frame.", status: "in_progress", offsetDays: -20, progress: 55 },
      { title: "MEP rough-in & façade", description: "Electrical, plumbing, elevators and the exterior façade.", status: "planned", offsetDays: 120, progress: 0 },
      { title: "Finishing & snagging", description: "Interior finishing, common areas and snag list.", status: "planned", offsetDays: 240, progress: 0 },
      { title: "Handover", description: "Final inspection and key handover to buyers.", status: "planned", offsetDays: 320, progress: 0 },
    ]
    const milestoneRows: (typeof t.projectMilestones.$inferInsert)[] = []
    seed.seedProjects.forEach((project, projectIndex) => {
      const lag = (projectIndex % 3) * 8
      template.forEach((item, index) => {
        milestoneRows.push({
          id: `${project.id}-ms${index + 1}`,
          projectId: project.id,
          title: item.title,
          description: item.description,
          status: item.status,
          plannedDate: isoFromNow(item.offsetDays).slice(0, 10),
          completedAt: item.status === "completed" ? isoFromNow(item.offsetDays) : null,
          progressPercent: item.status === "completed" ? 100 : Math.max(0, item.progress - lag),
          sortOrder: index,
          createdAt: isoFromNow(-(projectIndex + 6)),
        })
      })
    })
    if (milestoneRows.length > 0) {
      await db.insert(t.projectMilestones).values(milestoneRows).onConflictDoNothing()
      console.log(`seeded ${milestoneRows.length} construction milestones`)
    }
  }

  /* ------------------- public slugs for pre-existing projects ------------------ */
  const slugless = (await db.select().from(t.projects)).filter((row) => !row.slug)
  if (slugless.length > 0) {
    const { eq } = await import("drizzle-orm")
    const taken = new Set((await db.select({ slug: t.projects.slug }).from(t.projects)).map((row) => row.slug))
    for (const row of slugless) {
      const base = row.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 60)
      const slug = base && !taken.has(base) ? base : `${base || "project"}-${row.id}`
      taken.add(slug)
      await db.update(t.projects).set({ slug }).where(eq(t.projects.id, row.id))
    }
    console.log(`backfilled ${slugless.length} project slugs`)
  }

  /* -------------------- activity, notifications, moderation ------------------ */
  const inquiryCount = (await db.select({ id: t.inquiries.id }).from(t.inquiries).limit(1)).length
  if (inquiryCount === 0) {
    await db.insert(t.inquiries).values(seed.seedInquiries as never[]).onConflictDoNothing()
    await db.insert(t.appointments).values(seed.seedAppointments as never[]).onConflictDoNothing()
    await db.insert(t.notifications).values(seed.seedNotifications as never[]).onConflictDoNothing()
    await db.insert(t.kycSubmissions).values(seed.seedKycSubmissions as never[]).onConflictDoNothing()
    await db.insert(t.auditLogs).values(seed.seedAuditLogs as never[]).onConflictDoNothing()
    console.log("seeded activity collections")
  }

  /* ------------------------- leads & collaboration -------------------------- */
  const leadCount = (await db.select({ id: t.leads.id }).from(t.leads).limit(1)).length
  if (leadCount === 0) {
    await db
      .insert(t.leads)
      .values([
        {
          id: "lead-1",
          name: "Hanna Girma",
          email: "hanna.girma@example.com",
          phone: "+251 911 223 344",
          source: "inquiry",
          stage: "qualified",
          propertyId: "3-bedroom-apartment-bole",
          propertyTitle: "3 Bedroom Apartment – Bole",
          ownerId: "u-agent",
          valueEtb: 18_500_000,
          notes: "Pre-approved mortgage with Dashen Bank. Wants a viewing this weekend.",
          createdAt: isoFromNow(-4),
          updatedAt: isoFromNow(-1),
        },
        {
          id: "lead-2",
          name: "Dawit Alemu",
          email: "dawit.alemu@example.com",
          phone: "+251 922 334 455",
          source: "website",
          stage: "new",
          propertyId: "luxury-villa-ayat",
          propertyTitle: "Luxury Villa with Pool – Ayat",
          ownerId: "u-agent",
          valueEtb: 65_500_000,
          notes: "Asked about the payment plan and title deed.",
          createdAt: isoFromNow(-2),
          updatedAt: isoFromNow(-2),
        },
        {
          id: "lead-3",
          name: "Selam Tesfaye",
          email: "selam.tesfaye@example.com",
          phone: "+251 933 445 566",
          source: "referral",
          stage: "viewing",
          propertyId: "modern-apartment-cmc",
          propertyTitle: "Modern 2 Bedroom Apartment – CMC",
          ownerId: "u-owner",
          valueEtb: 12_400_000,
          notes: "Viewing booked for Friday morning.",
          createdAt: isoFromNow(-6),
          updatedAt: isoFromNow(-1),
        },
        {
          id: "lead-4",
          name: "Yonas Bekele",
          email: "yonas.bekele@example.com",
          phone: "+251 944 556 677",
          source: "inquiry",
          stage: "negotiation",
          propertyId: "family-house-gelan",
          propertyTitle: "Family House with Garden – Gelan",
          ownerId: "u-owner",
          valueEtb: 27_100_000,
          notes: "Offer of 26.5M submitted, waiting on owner response.",
          createdAt: isoFromNow(-9),
          updatedAt: isoFromNow(-2),
        },
        {
          id: "lead-5",
          name: "Marta Haile",
          email: "marta.haile@example.com",
          phone: "+251 955 667 788",
          source: "website",
          stage: "closed_won",
          propertyId: "entoto-green-villas",
          propertyTitle: "Entoto Green Villas",
          ownerId: "u-agent",
          valueEtb: 41_000_000,
          notes: "Reservation signed, awaiting contract completion.",
          createdAt: isoFromNow(-18),
          updatedAt: isoFromNow(-3),
        },
      ])
      .onConflictDoNothing()
    console.log("seeded leads")
  }

  const applicationCount = (await db.select({ id: t.agentApplications.id }).from(t.agentApplications).limit(1))
    .length
  if (applicationCount === 0) {
    await db
      .insert(t.agentApplications)
      .values([
        {
          id: "app-1",
          agentUserId: "u-agent",
          agentName: "Samuel Tadesse",
          targetType: "property",
          targetId: "modern-apartment-gerji",
          targetName: "2 Bedroom Apartment – Gerji",
          message: "I have three active buyers looking for Gerji apartments and can co-broke this listing.",
          status: "pending",
          decidedBy: null,
          decidedAt: null,
          createdAt: isoFromNow(-1),
        },
      ])
      .onConflictDoNothing()
    await db
      .insert(t.agentAssignments)
      .values([
        {
          id: "as-1",
          propertyId: "3-bedroom-apartment-bole",
          propertyTitle: "3 Bedroom Apartment – Bole",
          agentUserId: "u-agent",
          agentName: "Samuel Tadesse",
          ownerId: "u-owner",
          commissionPercent: 2,
          status: "active",
          createdAt: isoFromNow(-7),
        },
      ])
      .onConflictDoNothing()
    await db
      .insert(t.collaborations)
      .values([
        {
          id: "col-1",
          fromAgentId: "u-agent",
          fromAgentName: "Samuel Tadesse",
          toAgentId: "u-developer",
          toAgentName: "Yohannes Bekele",
          propertyId: "ethiotower-residence",
          propertyTitle: "EthioTower Residence",
          message: "I have a client interested in a 3-bedroom unit. Proposing a 50/50 split on the commission.",
          splitPercent: 50,
          status: "pending",
          createdAt: isoFromNow(-2),
        },
      ])
      .onConflictDoNothing()
    console.log("seeded agent collaboration data")
  }

  console.log("seed complete")
  process.exit(0)
}

main().catch((error) => {
  console.error("seed failed", error)
  process.exit(1)
})
