import type { Metadata } from "next"
import { AuthShell } from "@/components/ee/auth-shell"
import { PaymentReturnStatus } from "@/components/ee/payment-return-status"
import { requireUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Payment status | EthioEstate",
  description: "Confirm the status of your Chapa payment.",
  robots: { index: false, follow: false },
}

/** Where Chapa sends the customer after checkout. The status itself always comes from the server. */
export default async function PaymentReturnPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>
}) {
  const params = await searchParams
  const reference = typeof params.reference === "string" ? params.reference.trim().slice(0, 80) : ""
  await requireUser(reference ? `/payments/return?reference=${encodeURIComponent(reference)}` : "/payments/return")
  return (
    <AuthShell>
      <PaymentReturnStatus reference={reference} />
    </AuthShell>
  )
}
