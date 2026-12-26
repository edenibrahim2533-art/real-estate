import type { Metadata } from "next"
import { DevelopersIndex } from "@/components/ee/developers-index"

export const metadata: Metadata = {
  title: "Developers and off-plan projects in Ethiopia | EthioEstate",
  description:
    "Meet registered developers on EthioEstate, review permits and explore their off-plan projects across Addis Ababa.",
}

export default function DevelopersPage() {
  return <DevelopersIndex />
}
