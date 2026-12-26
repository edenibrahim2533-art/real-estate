import type { Metadata } from "next"
import Link from "next/link"
import { WifiOff } from "lucide-react"

export const metadata: Metadata = {
  title: "You're offline | EthioEstate",
  description: "EthioEstate works with a low-bandwidth connection and keeps recently viewed listings available offline.",
}

export default function OfflinePage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brandsoft text-primary">
        <WifiOff className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-[26px] font-extrabold">You&apos;re offline</h1>
      <p className="mt-2 text-[13.5px] leading-6 text-muted">
        Recently viewed listings and pages are still available. Reconnect to load fresh results, send messages or make payments.
      </p>
      <Link className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-[13px] font-bold text-cream" href="/">
        Try again
      </Link>
    </main>
  )
}
