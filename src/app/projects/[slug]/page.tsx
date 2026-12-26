import { notFound } from "next/navigation"
import { InstallmentCalculator } from "@/components/ee/project/installment-calculator"
import { LiveProjectOverview } from "@/components/ee/project/live-project"
import { loadProjectPage } from "@/lib/project-pages"

type Params = Promise<{ slug: string }>

export default async function ProjectOverviewPage({ params }: { params: Params }) {
  const { slug } = await params
  const data = await loadProjectPage(slug)
  if (!data) notFound()

  return (
    <div className="space-y-6">
      <LiveProjectOverview data={data} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h2 className="font-display text-[18px] font-extrabold text-foreground">Off-plan payment plans</h2>
          <p className="mt-2 text-[13px] leading-7 text-foreground/85">
            Most developers on EthioEstate offer an interest-free instalment plan: a down payment at contract signature followed by
            equal monthly payments until handover. Banks can also finance the balance with a mortgage. Use the calculator to compare
            both options before you reserve a unit.
          </p>
          <ol className="mt-4 space-y-2 text-[12.5px] leading-6 text-foreground/85">
            <li>1. Reserve a unit with a 72-hour hold — no deposit is charged online.</li>
            <li>2. The sales team confirms the price, plan and handover date with you.</li>
            <li>3. Sign the sale agreement and follow every payment in your customer portal.</li>
          </ol>
        </section>
        <InstallmentCalculator priceFromEtb={data.project.priceFromEtb} />
      </div>
    </div>
  )
}
