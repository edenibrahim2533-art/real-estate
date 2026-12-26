"use client"

import { useMemo, useState } from "react"
import { Calculator } from "lucide-react"
import { formatETB } from "@/lib/format"
import { buildInstallmentPlan } from "@/lib/project-math"

const fieldLabel = "mb-1 block text-[11.5px] font-semibold text-muted"
const fieldInput =
  "h-10 w-full rounded-xl border border-line bg-card px-3 text-[13px] text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"

export function InstallmentCalculator({ priceFromEtb }: { priceFromEtb: number }) {
  const [price, setPrice] = useState(String(priceFromEtb))
  const [downPercent, setDownPercent] = useState("20")
  const [months, setMonths] = useState("24")
  const [annualRate, setAnnualRate] = useState("0")

  const plan = useMemo(
    () =>
      buildInstallmentPlan({
        priceEtb: Number(price),
        downPaymentPercent: Number(downPercent),
        months: Number(months),
        annualInterestPercent: Number(annualRate),
      }),
    [price, downPercent, months, annualRate],
  )

  return (
    <section aria-labelledby="installment-title" className="rounded-2xl border border-line bg-card p-4 shadow-card sm:p-5">
      <h2 className="flex items-center gap-2 font-display text-[15px] font-bold text-foreground" id="installment-title">
        <Calculator className="h-4 w-4 text-primary" /> Off-plan instalment calculator
      </h2>
      <p className="mt-1 text-[12px] leading-5 text-muted">
        Estimate your down payment and monthly instalments. Set the annual rate to 0% for an interest-free developer plan.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className={fieldLabel} htmlFor="calc-price">
            Property price (ETB)
          </label>
          <input
            className={fieldInput}
            id="calc-price"
            inputMode="numeric"
            min={0}
            onChange={(event) => setPrice(event.target.value)}
            type="number"
            value={price}
          />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="calc-down">
            Down payment (%)
          </label>
          <input
            className={fieldInput}
            id="calc-down"
            inputMode="numeric"
            max={100}
            min={0}
            onChange={(event) => setDownPercent(event.target.value)}
            type="number"
            value={downPercent}
          />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="calc-months">
            Term (months)
          </label>
          <input
            className={fieldInput}
            id="calc-months"
            inputMode="numeric"
            max={240}
            min={1}
            onChange={(event) => setMonths(event.target.value)}
            type="number"
            value={months}
          />
        </div>
        <div className="col-span-2">
          <label className={fieldLabel} htmlFor="calc-rate">
            Annual interest rate (%, optional)
          </label>
          <input
            className={fieldInput}
            id="calc-rate"
            inputMode="decimal"
            max={40}
            min={0}
            onChange={(event) => setAnnualRate(event.target.value)}
            step="0.1"
            type="number"
            value={annualRate}
          />
        </div>
      </div>

      {plan ? (
        <dl className="mt-4 space-y-2 text-[12.5px]" aria-live="polite">
          <div className="flex items-center justify-between gap-3 rounded-xl bg-brandsoft/70 px-3 py-2.5">
            <dt className="font-semibold text-foreground">Monthly instalment</dt>
            <dd className="font-display text-[17px] font-extrabold text-primary">{formatETB(plan.monthlyEtb)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3">
            <dt className="text-muted">Down payment</dt>
            <dd className="font-semibold text-foreground">{formatETB(plan.downPaymentEtb)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3">
            <dt className="text-muted">Financed amount</dt>
            <dd className="font-semibold text-foreground">{formatETB(plan.financedEtb)}</dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-3">
            <dt className="text-muted">Total payable over {plan.months} months</dt>
            <dd className="font-semibold text-foreground">{formatETB(plan.totalEtb)}</dd>
          </div>
          {plan.totalInterestEtb > 0 && (
            <div className="flex items-center justify-between gap-3 px-3">
              <dt className="text-muted">Financing cost</dt>
              <dd className="font-semibold text-foreground">{formatETB(plan.totalInterestEtb)}</dd>
            </div>
          )}
        </dl>
      ) : (
        <p className="mt-4 rounded-xl bg-dangersoft px-3 py-2 text-[12px] font-medium text-danger" role="alert">
          Enter a positive price, a term between 1 and 240 months, and a down payment between 0 and 100%.
        </p>
      )}
      <p className="mt-3 text-[11px] leading-5 text-muted">
        Estimates only. Final payment schedules are agreed with the developer and confirmed in your contract.
      </p>
    </section>
  )
}
