import type { Metadata } from "next"
import { DevelopersIndex } from "@/components/ee/developers-index"
import { listProjectCards } from "@/lib/project-pages"
import { listPublicDevelopers } from "@/lib/directory-store"
import { requireListingAccess } from "@/lib/public-access"

export const metadata: Metadata = {
  title: "Developers and off-plan projects in Ethiopia | EthioEstate",
  description:
    "Developers with off-plan projects on EthioEstate. Verification shows the actual KYC status on record.",
}

export default async function DevelopersPage() {
  await requireListingAccess("/developers")
  const [rows, cards] = await Promise.all([listPublicDevelopers(), listProjectCards()])
  const developers = rows.map((developer) => ({
    id: developer.id,
    slug: developer.slug,
    name: developer.name,
    verified: developer.verified,
    kycStatus: developer.kycStatus,
    projects: developer.projects.length,
  }))
  return <DevelopersIndex developers={developers} projects={cards} />
}
