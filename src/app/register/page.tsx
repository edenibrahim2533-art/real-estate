import type { Metadata } from "next"
import { BadgeCheck, CalendarDays, Check, Globe, ShieldCheck, Smartphone, Star, WifiOff } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { RegisterFlow } from "@/components/ee/register-flow"
import { Avatar, Pill } from "@/components/ee/ui"
import { IMG } from "@/lib/ee-data"

export const metadata: Metadata = {
  title: "Create your EthioEstate account",
  description:
    "Join EthioEstate as a property owner, agent, buyer, tenant or developer. KYC & Carta verification, MFA security and Ethiopian calendar support.",
}

const benefits = [
  { title: "Verified & Trusted", body: "KYC and Carta (Title) verification" },
  { title: "Multiple Account Types", body: "Buyer, Tenant, Owner, Agent, Developer" },
  { title: "Secure & Local Payments", body: "Telebirr, CBE Birr, Chapa and SantimPay" },
  { title: "Web, Android & iOS", body: "Access anywhere, anytime" },
]

const ownerBenefits = [
  "List, edit and manage properties",
  "Add and control your agents",
  "Track inquiries, viewings and offers",
  "Receive payments and commissions",
  "Detailed reports and analytics",
]

export default function RegisterPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)_minmax(0,0.8fr)]">
          <section className="relative hidden overflow-hidden rounded-3xl bg-forest p-7 text-cream lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" src={IMG.apartment} />
            <div className="absolute inset-0 bg-gradient-to-b from-forest/85 via-forest/70 to-forest/95" />
            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit rounded-full bg-gold px-3 py-1 text-[11.5px] font-extrabold text-deep">
                Join EthioEstate
              </span>
              <h1 className="mt-5 font-display text-[40px] font-extrabold leading-[1.05]">
                Create Your
                <br />
                Account
              </h1>
              <p className="mt-3 text-[14px] leading-7 text-cream/80">
                Buy, rent, sell or manage properties across Ethiopia.
              </p>

              <ul className="mt-8 space-y-4">
                {benefits.map((benefit) => (
                  <li className="flex gap-3" key={benefit.title}>
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cream/10 text-gold">
                      <BadgeCheck className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-bold">{benefit.title}</span>
                      <span className="block text-[12px] text-cream/70">{benefit.body}</span>
                    </span>
                  </li>
                ))}
              </ul>

              <figure className="mt-auto rounded-2xl border border-cream/15 bg-cream/10 p-4 backdrop-blur">
                <blockquote className="text-[13px] leading-6 text-cream/90">
                  “A trusted platform that made it easy to list and rent our property in Addis.”
                </blockquote>
                <figcaption className="mt-3 flex items-center gap-3">
                  <Avatar alt="Selam A." size={36} src={IMG.avatarAgent} ring={false} />
                  <span className="text-[12px] font-semibold">– Selam A., Property Owner</span>
                  <span className="ml-auto inline-flex items-center gap-0.5 text-gold">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star className="h-3.5 w-3.5 fill-gold" key={index} />
                    ))}
                  </span>
                </figcaption>
              </figure>
            </div>
          </section>

          <RegisterFlow />

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-goldsoft/60 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-golddeep shadow-card">
                  <BadgeCheck className="h-5 w-5" />
                </span>
                <h2 className="font-display text-[16px] font-extrabold">Owner Benefits</h2>
              </div>
              <ul className="mt-4 space-y-2.5">
                {ownerBenefits.map((item) => (
                  <li className="flex items-start gap-2 text-[12.5px] text-foreground/85" key={item}>
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                  <h2 className="font-display text-[15px] font-bold">Two-Factor Authentication (MFA)</h2>
                </div>
                <span className="mt-1 flex h-5 w-9 items-center rounded-full bg-primary px-0.5" aria-hidden="true">
                  <span className="ml-auto h-4 w-4 rounded-full bg-white" />
                </span>
              </div>
              <p className="mt-1 text-[12px] text-muted">Extra security for your account.</p>
              <ul className="mt-3 space-y-2 text-[12.5px]">
                {["SMS Code (Recommended)", "Authenticator App", "Email Code"].map((option, index) => (
                  <li
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${
                      index === 0 ? "border-primary/30 bg-brandsoft font-semibold text-primary" : "border-line text-foreground/80"
                    }`}
                    key={option}
                  >
                    <span
                      className={`grid h-4 w-4 place-items-center rounded-full border ${
                        index === 0 ? "border-primary" : "border-line"
                      }`}
                    >
                      {index === 0 && <span className="h-2 w-2 rounded-full bg-primary" />}
                    </span>
                    {option}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <CalendarDays className="h-5 w-5 text-golddeep" />
                <h2 className="font-display text-[15px] font-bold">Ethiopian Calendar Support</h2>
              </div>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">
                Use both Ethiopian and Gregorian calendars for key dates — viewings, contracts and payments.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-foreground/80">
                <Globe className="h-4 w-4 text-muted" /> EN / አማ <Pill tone="grey">ነሐሴ 28, 2019</Pill>
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center gap-2.5">
                <WifiOff className="h-5 w-5 text-primary" />
                <h2 className="font-display text-[15px] font-bold">Low-Bandwidth / Offline Ready</h2>
              </div>
              <p className="mt-2 text-[12.5px] leading-6 text-muted">
                Keep using essential features even with limited or no internet. Data syncs automatically when you are back
                online.
              </p>
              <div className="mt-3 flex items-center gap-2 text-[12px] font-semibold text-ok">
                <Smartphone className="h-4 w-4" /> iOS &amp; Android apps with offline mode
              </div>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
