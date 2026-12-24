import type { Metadata } from "next"
import Link from "next/link"
import { BarChart3, Download, TrendingUp } from "lucide-react"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { YieldComposedChart } from "@/components/ee/charts"
import { Metric, Panel } from "@/components/ee/ui"
import { yieldSeries } from "@/lib/ee-data"
import { adminReportCards } from "@/lib/admin-data"

export const metadata: Metadata = {
  title: "Reports & Analytics | EthioEstate Administration",
  description: "Sales, rental, commission and lead performance reports across the marketplace.",
}

const reports = [
  { title: "Sales report", desc: "Completed sales, value and time-to-close by area.", href: "/admin/offers", period: "This month" },
  { title: "Rental report", desc: "Active leases, rent collected and renewals due.", href: "/admin/rentals", period: "This month" },
  { title: "Commission report", desc: "Four-party splits, agent payouts and referral bonuses.", href: "/admin/commissions", period: "This month" },
  { title: "Lead performance", desc: "Lead sources, conversion rates and response times.", href: "/admin/leads", period: "This month" },
  { title: "Payment reconciliation", desc: "Gateway volumes and wallet movements.", href: "/admin/payments", period: "Daily" },
  { title: "Verification audit", desc: "KYC approvals, rejections and review times.", href: "/admin/approvals", period: "Weekly" },
]

export default function AdminReportsPage() {
  return (
    <PortalShell portal="admin">
      <PageHeader
        actions={
          <button className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-4 text-[13px] font-bold text-cream" type="button">
            <Download className="h-4 w-4" /> Generate report
          </button>
        }
        description="Marketplace performance across sales, rentals, commissions and leads. Each report links to the module that owns its data."
        portal="admin"
        title="Reports & Analytics"
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {adminReportCards.map(([label, value]) => (
          <Metric icon={<BarChart3 className="h-5 w-5" />} key={label} label={label} tone={label === "Commission" ? "gold" : "green"} value={value} />
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <Panel
          action={<span className="rounded-lg bg-surface px-2.5 py-1 text-[11px] font-semibold text-muted">Last 6 months</span>}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          title="Valuation & Rental Yield"
        >
          <YieldComposedChart data={yieldSeries} />
          <p className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-muted">
            <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded bg-primary" /> Avg. property value (ETB)</span>
            <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3 bg-gold" /> Rental yield (%)</span>
          </p>
        </Panel>

        <Panel title="Report Library">
          <ul className="space-y-2">
            {reports.slice(0, 4).map((report) => (
              <li key={report.title}>
                <Link className="flex items-center gap-3 rounded-xl border border-line p-3 transition hover:border-primary/40" href={report.href}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-bold">{report.title}</span>
                    <span className="block text-[11px] leading-4 text-muted">{report.desc}</span>
                  </span>
                  <span className="whitespace-nowrap text-[10.5px] text-muted">{report.period}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reports.map((report) => (
          <Link
            className="rounded-2xl border border-line bg-card p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/40"
            href={report.href}
            key={report.title}
          >
            <p className="font-display text-[14px] font-bold">{report.title}</p>
            <p className="mt-1 text-[12px] leading-5 text-muted">{report.desc}</p>
            <p className="mt-3 text-[11.5px] font-semibold text-primary">Open {report.title.split(" ")[0]} module · {report.period} →</p>
          </Link>
        ))}
      </div>
    </PortalShell>
  )
}
