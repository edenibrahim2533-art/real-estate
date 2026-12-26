import type { Metadata } from "next"
import Link from "next/link"
import { BadgeCheck, Building2, CalendarDays, Check, CreditCard, FileSignature, Globe, House, ShieldCheck, Smartphone, WifiOff } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { LoginFlow } from "@/components/ee/login-flow"
import { Avatar, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Sign In | EthioEstate",
  description:
    "Sign in to your EthioEstate account to manage saved homes, inquiries, viewings, contracts and payments across Ethiopia.",
}

const highlights = [
  { title: "Verified Listings", body: "KYC-checked owners and Carta-verified titles" },
  { title: "Secure E-Contracts", body: "OTP and drawn e-signatures on every transaction" },
  { title: "Local Payments", body: "Telebirr, CBE Birr, Chapa and SantimPay" },
  { title: "Web, Android & iOS", body: "Pick up where you left off on any device" },
]

const portals = [
  { label: "Customer", href: "/customer", icon: House },
  { label: "Property Owner", href: "/owner", icon: Building2 },
  { label: "Agent & Agency", href: "/agent", icon: FileSignature },
  { label: "Administration", href: "/admin", icon: ShieldCheck },
]

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.3fr)_minmax(0,0.8fr)]">
          <section className="relative hidden overflow-hidden rounded-3xl bg-forest p-7 text-cream lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" src={IMG.hero} />
            <div className="absolute inset-0 bg-gradient-to-b from-forest/85 via-forest/70 to-forest/95" />
            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit rounded-full bg-gold px-3 py-1 text-[11.5px] font-extrabold text-deep">
                EthioEstate Account
              </span>
              <h2 className="mt-5 font-display text-[40px] font-extrabold leading-[1.05]">
                The next chapter
                <br />
                starts at home.
              </h2>
              <p className="mt-3 text-[14px] leading-7 text-cream/80">
                Sign in to keep your favorite places, follow up on inquiries and manage your property journey.
              </p>

              <ul className="mt-8 space-y-4">
                {highlights.map((item) => (
                  <li className="flex gap-3" key={item.title}>
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cream/10 text-gold">
                      <BadgeCheck className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-bold">{item.title}</span>
                      <span className="block text-[12px] text-cream/70">{item.body}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <figure className="mt-auto rounded-2xl border border-cream/15 bg-cream/10 p-4 backdrop-blur">
                <blockquote className="text-[13px] leading-6 text-cream/90">
                  “I signed my sale agreement and paid the balance from my phone in under ten minutes.”
                </blockquote>
                <figcaption className="mt-3 flex items-center gap-3">
                  <Avatar alt="Daniel Bekele" size={36} src={IMG.avatarCustomer} ring={false} />
                  <span className="text-[12px] font-semibold">– Daniel Bekele, Verified Buyer</span>
                </figcaption>
              </figure>
            </div>
          </section>

          <LoginFlow />

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-goldsoft/60 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-golddeep shadow-card">
                  <CreditCard className="h-5 w-5" />
                </span>
                <h2 className="font-display text-[16px] font-extrabold">One Account, Every Portal</h2>
              </div>
              <ul className="mt-4 grid gap-2">
                {portals.map(({ label, href, icon: Icon }) => (
                  <li key={label}>
                    <Link
                      className="flex items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-[12.5px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                      href={href}
                    >
                      <Icon className="h-4 w-4 text-primary" /> {label}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-5 text-golddeep">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Each workspace opens only for its own role — sign in with a demo account or your own details.
              </p>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-primary" />
                <h2 className="font-display text-[15px] font-bold">Two-Factor Authentication</h2>
              </div>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">
                Sign-ins and high-value actions like e-signatures and payouts require a one-time SMS code.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px] font-semibold text-foreground/80">
                <Smartphone className="h-4 w-4 text-muted" /> SMS OTP <Pill tone="green">Recommended</Pill>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-5 w-5 text-golddeep" />
                <h2 className="font-display text-[15px] font-bold">Ethiopian Calendar Support</h2>
              </div>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">
                Viewings, contracts and payment dates are shown in both Gregorian and Ethiopian calendars.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-foreground/80">
                <Globe className="h-4 w-4 text-muted" /> EN / አማ <Pill tone="grey">ታህሳስ 14, 2019</Pill>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <WifiOff className="h-5 w-5 text-primary" />
                <h2 className="font-display text-[15px] font-bold">Low-Bandwidth Ready</h2>
              </div>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">
                Essential features keep working offline on the iOS and Android apps and sync when you are back online.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
