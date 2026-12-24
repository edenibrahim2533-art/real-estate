"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { ArrowRight, CalendarDays, Search } from "lucide-react"
import { Panel, Pill } from "@/components/ee/ui"
import { etb } from "@/lib/ee-data"
import { cn } from "@/lib/utils"
import { inventory, unitPlans, unitPrice } from "./project-data"

export function ProjectUnits({ slug }: { slug: string }) {
  const [unitPlan, setUnitPlan] = useState("all")
  const [block, setBlock] = useState("Block A")
  const [downPct, setDownPct] = useState(20)
  const [months, setMonths] = useState(36)
  const [showingUnits, setShowingUnits] = useState(false)

  const downPayment = (unitPrice * downPct) / 100
  const monthly = Math.round((unitPrice - downPayment) / months)

  const availableUnits = useMemo(() => {
    const base = { all: 136, "1": 42, "2": 58, "3": 28, penthouse: 8 } as Record<string, number>
    return base[unitPlan] ?? 136
  }, [unitPlan])

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Panel className="lg:col-span-2" title="Unit Search & Filter" icon={<Search className="h-4 w-4 text-primary" />}>
        <div className="flex flex-wrap gap-1.5">
          {unitPlans.map((plan) => (
            <button
              aria-pressed={unitPlan === plan.value}
              className={cn(
                "h-8 rounded-lg px-3 text-[12px] font-semibold transition",
                unitPlan === plan.value ? "bg-primary text-cream" : "bg-surface text-foreground/75 hover:bg-brandsoft"
              )}
              key={plan.value}
              onClick={() => setUnitPlan(plan.value)}
              type="button"
            >
              {plan.label}
            </button>
          ))}
        </div>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <select aria-label="Block" className="h-10 rounded-lg border border-line px-2.5 text-[12.5px] font-medium" value={block} onChange={(event) => setBlock(event.target.value)}>
            <option>Block A</option>
            <option>Block B</option>
            <option>Block C</option>
          </select>
          <select aria-label="Floor" className="h-10 rounded-lg border border-line px-2.5 text-[12.5px] font-medium" defaultValue="All Floors">
            <option>All Floors</option>
            <option>14F – 18F</option>
            <option>8F – 13F</option>
            <option>1F – 7F</option>
          </select>
          <select aria-label="Size" className="h-10 rounded-lg border border-line px-2.5 text-[12.5px] font-medium" defaultValue="Any Size">
            <option>Any Size</option>
            <option>65 – 100 m²</option>
            <option>100 – 160 m²</option>
            <option>160 – 220 m²</option>
          </select>
          <select aria-label="Price range" className="h-10 rounded-lg border border-line px-2.5 text-[12.5px] font-medium" defaultValue="Any Price">
            <option>Any Price</option>
            <option>Under ETB 15M</option>
            <option>ETB 15M – 30M</option>
            <option>Above ETB 30M</option>
          </select>
        </div>
        <button
          className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep sm:w-auto sm:px-6"
          onClick={() => setShowingUnits(true)}
          type="button"
        >
          <Search className="h-4 w-4" /> Show Available Units ({availableUnits})
        </button>
        {showingUnits && (
          <p aria-live="polite" className="mt-2 rounded-lg bg-brandsoft px-3 py-2 text-[12px] font-semibold text-primary">
            {availableUnits} available units in {block} match your filters.
          </p>
        )}
      </Panel>

      <Panel title="Installment Calculator" icon={<CalendarDays className="h-4 w-4 text-primary" />}>
        <dl className="space-y-2.5 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-muted">Unit Price</dt>
            <dd className="font-bold">{etb(unitPrice)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Down Payment</dt>
            <dd className="flex items-center gap-2">
              <select aria-label="Down payment percentage" className="h-8 rounded-lg border border-line px-2 text-[12px] font-semibold" value={downPct} onChange={(event) => setDownPct(Number(event.target.value))}>
                <option value={10}>10%</option>
                <option value={20}>20%</option>
                <option value={30}>30%</option>
              </select>
              <span className="font-bold">{etb(downPayment)}</span>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted">Installment Period</dt>
            <dd>
              <select aria-label="Installment period" className="h-8 rounded-lg border border-line px-2 text-[12px] font-semibold" value={months} onChange={(event) => setMonths(Number(event.target.value))}>
                <option value={24}>24 Months</option>
                <option value={36}>36 Months</option>
                <option value={48}>48 Months</option>
                <option value={60}>60 Months</option>
              </select>
            </dd>
          </div>
        </dl>
        <div className="mt-3 rounded-xl bg-goldsoft px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-golddeep">Monthly Installment</p>
          <p className="font-display text-[22px] font-extrabold text-foreground">{etb(monthly)}</p>
        </div>
        <Link className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-[13px] font-bold text-cream transition hover:bg-deep" href="/register">
          Reserve This Unit Now <ArrowRight className="h-4 w-4" />
        </Link>
      </Panel>

      <Panel
        className="lg:col-span-3"
        title="Blocks & Unit Inventory"
        action={<Link className="text-[12px] font-semibold text-primary" href={`/projects/${slug}/floor-plans`}>View Floor Plans →</Link>}
      >
        <div className="flex flex-wrap gap-1.5">
          {["Block A (120)", "Block B (120)", "Block C (120)"].map((item, index) => (
            <span
              className={cn(
                "rounded-lg px-3 py-1.5 text-[12px] font-semibold",
                index === 0 ? "bg-primary text-cream" : "bg-surface text-foreground/75"
              )}
              key={item}
            >
              {item}
            </span>
          ))}
        </div>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-[12.5px]">
            <thead className="text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="py-2 font-semibold">Floor</th>
                <th className="py-2 font-semibold">1 Bed</th>
                <th className="py-2 font-semibold">2 Beds</th>
                <th className="py-2 font-semibold">3 Beds</th>
                <th className="py-2 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {inventory.map((row) => (
                <tr key={row.floor}>
                  <td className="py-2.5 font-bold">{row.floor}</td>
                  <td className="py-2.5">{row.one}</td>
                  <td className="py-2.5">{row.two}</td>
                  <td className="py-2.5">{row.three}</td>
                  <td className="py-2.5">
                    <Pill tone={row.status === "Available" ? "green" : "gold"}>{row.status}</Pill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}
