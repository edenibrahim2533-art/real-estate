import { notFound } from "next/navigation"
import { InstallmentCalculator } from "@/components/ee/project/installment-calculator"
import { LiveProjectOverview } from "@/components/ee/project/live-project"
import { PaymentNote } from "@/components/ee/project/payment-note"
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
        <PaymentNote />
        <InstallmentCalculator priceFromEtb={data.project.priceFromEtb} />
      </div>
    </div>
  )
}
