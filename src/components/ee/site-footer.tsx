import Link from "next/link"
import { Logo } from "@/components/ee/logo"

const columns = [
  {
    title: "Buy & Rent",
    links: [
      { label: "Apartments in Bole", href: "/search?propertyType=apartment" },
      { label: "Villas in Ayat", href: "/search?propertyType=villa" },
      { label: "Houses for rent", href: "/search?purpose=rent&propertyType=house" },
      { label: "Commercial spaces", href: "/search?propertyType=commercial" },
      { label: "Land & plots", href: "/search?propertyType=land" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Map search", href: "/map" },
      { label: "Off-plan projects", href: "/projects" },
      { label: "Developers & projects", href: "/developers" },
      { label: "Real estate agencies", href: "/agencies" },
      { label: "Property owners", href: "/owners" },
    ],
  },
  {
    title: "For professionals",
    links: [
      { label: "Owner portal", href: "/owner" },
      { label: "Add a property", href: "/owner/add-property" },
      { label: "Agent workspace", href: "/agent" },
      { label: "Agency monetization", href: "/agency" },
      { label: "Admin control center", href: "/admin" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Create account", href: "/register" },
      { label: "Sign in", href: "/login" },
      { label: "Saved searches", href: "/saved" },
      { label: "Messages", href: "/messages" },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-deep text-cream">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_2.4fr] lg:px-8">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-6 text-cream/65">
            Ethiopia&apos;s verified real estate marketplace. KYC-checked owners, Carta-verified titles and secure
            Telebirr, CBE Birr, Chapa and SantimPay payments.
          </p>
          <p className="mt-5 text-[11px] uppercase tracking-[0.18em] text-gold">Bole · Addis Ababa · Ethiopia</p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-[13px] font-bold text-gold">{column.title}</h3>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link className="text-[13px] text-cream/70 transition hover:text-cream" href={link.href}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="border-t border-cream/10">
        <div className="mx-auto flex max-w-[1400px] flex-col gap-2 px-4 py-5 text-[11.5px] text-cream/50 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} EthioEstate. All rights reserved.</p>
          <p>Verified listings · Licensed agents · Encrypted transactions</p>
        </div>
      </div>
    </footer>
  )
}
