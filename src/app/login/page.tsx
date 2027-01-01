"use client"

import Link from "next/link"
import { BadgeCheck, Building2, FileSignature, House, ShieldCheck } from "lucide-react"
import { SiteHeader } from "@/components/ee/site-header"
import { SiteFooter } from "@/components/ee/site-footer"
import { LoginFlow } from "@/components/ee/login-flow"
import { useTranslation } from "@/i18n-context"
import { IMG } from "@/lib/ee-data"

const highlightKeys = [
  { title: "authHighlight1Title", body: "authHighlight1Body" },
  { title: "authHighlight2Title", body: "authHighlight2Body" },
  { title: "authHighlight3Title", body: "authHighlight3Body" },
]

const portalKeys = [
  { labelKey: "authPortalCustomer", href: "/customer", icon: House },
  { labelKey: "authPortalOwner", href: "/owner", icon: Building2 },
  { labelKey: "authPortalAgent", href: "/agent", icon: FileSignature },
  { labelKey: "authPortalAdmin", href: "/admin", icon: ShieldCheck },
]

export default function LoginPage() {
  const { t } = useTranslation()
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
          <section className="relative hidden overflow-hidden rounded-3xl bg-forest p-7 text-cream lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" src={IMG.hero} />
            <div className="absolute inset-0 bg-gradient-to-b from-forest/85 via-forest/70 to-forest/95" />
            <div className="relative flex h-full flex-col">
              <span className="inline-flex w-fit rounded-full bg-gold px-3 py-1 text-[11.5px] font-extrabold text-deep">
                {t("authBadge")}
              </span>
              <h1 className="mt-5 font-display text-[36px] font-extrabold leading-[1.08]">{t("authHeadline")}</h1>
              <p className="mt-3 text-[14px] leading-7 text-cream/80">{t("authLead")}</p>
              <ul className="mt-7 space-y-4">
                {highlightKeys.map((item) => (
                  <li className="flex gap-3" key={item.title}>
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-cream/10 text-gold">
                      <BadgeCheck className="h-4 w-4" />
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-bold">{t(item.title)}</span>
                      <span className="block text-[12px] text-cream/70">{t(item.body)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <div className="space-y-4">
            <LoginFlow />
            <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
              <h2 className="flex items-center gap-2.5 font-display text-[15px] font-bold">
                <ShieldCheck className="h-5 w-5 text-primary" /> {t("authPortalTitle")}
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {portalKeys.map(({ labelKey, href, icon: Icon }) => (
                  <li key={labelKey}>
                    <Link
                      className="flex items-center gap-2.5 rounded-xl border border-line bg-background px-3 py-2.5 text-[12.5px] font-semibold text-foreground transition hover:border-primary/40 hover:text-primary"
                      href={href}
                    >
                      <Icon className="h-4 w-4 text-primary" /> {t(labelKey)}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11.5px] leading-5 text-muted">{t("authPortalHint")}</p>
              <p className="mt-1.5 text-[11.5px] leading-5 text-muted">{t("authSecurityNote")}</p>
            </section>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
