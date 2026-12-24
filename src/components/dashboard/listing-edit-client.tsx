"use client"

import { useRouter } from "next/navigation"
import { ListingForm } from "@/components/dashboard/listing-form"
import type { Property } from "@/lib/data-store"

export function ListingEditClient({ initial, returnTo }: { initial: Property; returnTo: string }) {
  const router = useRouter()
  return (
    <ListingForm
      initial={initial}
      onCancel={() => router.push(returnTo)}
      onSaved={() => {
        router.push(returnTo)
        router.refresh()
      }}
    />
  )
}
