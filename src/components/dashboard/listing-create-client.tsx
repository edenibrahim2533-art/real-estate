"use client"

import { useRouter } from "next/navigation"
import { ListingForm } from "@/components/dashboard/listing-form"

export function ListingCreateClient({ returnTo = "/owner/properties" }: { returnTo?: string }) {
  const router = useRouter()
  return (
    <ListingForm
      onCancel={() => router.push(returnTo)}
      onSaved={() => {
        router.push(returnTo)
        router.refresh()
      }}
    />
  )
}
