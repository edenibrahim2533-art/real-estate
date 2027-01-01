"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { toast } from "sonner"
import {
  BadgeCheck,
  Building2,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Hammer,
  MapPin,
  Ruler,
  TrendingUp,
  Users,
} from "lucide-react"
import { Badge, Btn, apiAction, dateLabel, inputCls } from "@/components/live/core"
import { Pill, Progress } from "@/components/ee/ui"
import { useTranslation } from "@/i18n-context"
import { formatETB } from "@/lib/format"
import { projectProgressPercent } from "@/lib/project-math"
import { PROJECT_STATUS_KEYS, UNIT_STATUS_KEYS, localizeBedroomsLabel, type ProjectPageData } from "@/lib/project-view"
import type { ProjectMilestone, Unit } from "@/lib/data-store"
import { cn } from "@/lib/utils"

const UNIT_TONES: Record<string, "green" | "gold" | "red" | "grey" | "blue"> = {
  available: "green",
  held: "gold",
  reserved: "blue",
  sold: "grey",
}

export function LiveProjectHero({ data }: { data: ProjectPageData }) {
  const { t } = useTranslation()
  const { project, progress } = data
  const cover = project.images[0]

  return (
    <header className="relative overflow-hidden border-b border-line bg-deep text-cream">
      {cover ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img alt={`${project.name} development`} className="absolute inset-0 h-full w-full object-cover opacity-40" src={cover} />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-deep via-deep/80 to-deep/30" />
        </>
      ) : null}
      <div className="relative mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-10 sm:px-6 lg:flex-row lg:items-end lg:justify-between lg:px-8 lg:py-14">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-deep">{t(PROJECT_STATUS_KEYS[project.status] ?? "prStatus")}</span>
            {data.developer.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cream/15 px-2.5 py-1 text-[11px] font-bold text-cream">
                <BadgeCheck className="h-3.5 w-3.5 text-gold" /> {t("prVerifiedDev")}
              </span>
            )}
          </div>
          <h1 className="mt-3 font-display text-[32px] font-extrabold leading-tight text-balance sm:text-[42px]">{project.name}</h1>
          <p className="mt-2 flex items-center gap-1.5 text-[13px] text-cream/80">
            <MapPin className="h-4 w-4" /> {data.locationLabel || "Addis Ababa"}
          </p>
          <p className="mt-4 line-clamp-3 max-w-xl text-[13.5px] leading-6 text-cream/80">{project.description}</p>
        </div>

        <dl className="grid w-full max-w-md grid-cols-2 gap-3 rounded-2xl border border-cream/15 bg-cream/10 p-4 backdrop-blur-sm lg:w-auto">
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wide text-cream/70">{t("prFrom")}</dt>
            <dd className="mt-0.5 font-display text-[20px] font-extrabold text-gold">{formatETB(project.priceFromEtb)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wide text-cream/70">{t("prHandover")}</dt>
            <dd className="mt-0.5 text-[13px] font-bold">{dateLabel(project.completionDate)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wide text-cream/70">{t("prUnitsAvailable")}</dt>
            <dd className="mt-0.5 text-[13px] font-bold">
              {data.units.filter((unit) => unit.status === "available").length} of {data.units.length || project.totalUnits}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-bold uppercase tracking-wide text-cream/70">{t("prConstruction")}</dt>
            <dd className="mt-0.5 text-[13px] font-bold">{t("prComplete", { progress })}</dd>
          </div>
        </dl>
      </div>
    </header>
  )
}

export function LiveProjectOverview({ data }: { data: ProjectPageData }) {
  const { t } = useTranslation()
  const { project, units, milestones } = data
  const available = units.filter((unit) => unit.status === "available")
  const sold = units.filter((unit) => unit.status === "sold").length
  const nextMilestone = milestones.find((milestone) => milestone.status !== "completed")
  const cheapest = available.length > 0 ? Math.min(...available.map((unit) => unit.priceEtb)) : project.priceFromEtb

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h2 className="font-display text-[18px] font-extrabold text-foreground">{t("prAboutName", { name: project.name })}</h2>
          <p className="mt-3 whitespace-pre-line text-[13.5px] leading-7 text-foreground/85">{project.description}</p>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Fact icon={<Building2 className="h-4 w-4" />} label={t("prUnitsPublished")} value={String(units.length)} />
            <Fact icon={<Users className="h-4 w-4" />} label={t("prBedrooms")} value={localizeBedroomsLabel(data.bedroomsLabel, t)} />
            <Fact icon={<Ruler className="h-4 w-4" />} label={t("prSizes")} value={data.areaLabel} />
            <Fact icon={<CalendarClock className="h-4 w-4" />} label={t("prPlannedHandover")} value={dateLabel(project.completionDate)} />
            <Fact icon={<CheckCircle2 className="h-4 w-4" />} label={t("prSold")} value={t("prSoldUnits", { count: sold })} />
            <Fact icon={<TrendingUp className="h-4 w-4" />} label={t("prConstruction")} value={`${data.progress}%`} />
          </dl>
        </section>

        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-[18px] font-extrabold text-foreground">
              <Hammer className="h-4 w-4 text-primary" /> {t("prConstructionProgress")}
            </h2>
            <Link className="text-[12px] font-bold text-primary underline" href={`/projects/${project.slug ?? project.id}/progress`}>
              {t("prViewTimeline")}
            </Link>
          </div>
          <p className="mt-2 text-[12.5px] text-muted">
            {milestones.length > 0
              ? t("prMilestoneSummary", {
                  completed: milestones.filter((milestone) => milestone.status === "completed").length,
                  total: milestones.length,
                })
              : t("prMilestoneNone")}
          </p>
          <div className="mt-3 flex items-center justify-between text-[11.5px] font-semibold text-muted">
            <span>{t("ppOverallProgress")}</span>
            <span>{data.progress}%</span>
          </div>
          <Progress className="mt-2" value={data.progress} />
          {nextMilestone && (
            <p className="mt-3 text-[12.5px] text-foreground/85">
              <span className="font-semibold">{t("prNextUpSuffix")}</span> {nextMilestone.title}
              {nextMilestone.plannedDate ? t("prPlannedDate", { date: dateLabel(nextMilestone.plannedDate) }) : ""}
            </p>
          )}
        </section>
      </div>

      <aside className="space-y-4">
        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{t("prAvailableFrom")}</p>
          <p className="mt-1 font-display text-[24px] font-extrabold text-primary">{formatETB(cheapest)}</p>
          <p className="mt-1 text-[12px] text-muted">
            {t("prAvailCount", { avail: available.length, other: units.length - available.length })}
          </p>
          <div className="mt-4 flex flex-col gap-2">
            <Link
              className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-[13px] font-bold text-cream transition hover:bg-deep"
              href={`/projects/${project.slug ?? project.id}/units`}
            >
              {t("prBrowseUnits")}
            </Link>
            <Link
              className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-4 text-[13px] font-bold text-foreground transition hover:border-primary/40"
              href="/contact"
            >
              {t("prTalkSales")}
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
          <h2 className="font-display text-[14px] font-bold text-foreground">{t("prDeveloper")}</h2>
          <p className="mt-2 text-[13px] font-semibold text-foreground">{data.developer.agency || data.developer.name}</p>
          <p className="mt-0.5 text-[12px] text-muted">
            {data.developer.name}
            {data.projectCount > 0 ? t("prProjectsOn", { count: data.projectCount }) : ""}
          </p>
          {data.developer.verified && (
            <Badge className="mt-2" tone="green">
              {t("prVerifiedDev")}
            </Badge>
          )}
          <Link className="mt-3 inline-block text-[12px] font-bold text-primary underline" href={`/projects/${project.slug ?? project.id}/developer`}>
            {t("prDevProfile")}
          </Link>
        </section>
      </aside>
    </div>
  )
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-line bg-surface/50 px-3 py-2.5">
      <span className="mt-0.5 text-primary">{icon}</span>
      <span>
        <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
        <dd className="text-[13px] font-bold text-foreground">{value}</dd>
      </span>
    </div>
  )
}

export function LiveProjectUnits({ projectId, units, priceFromEtb }: { projectId: string; units: Unit[]; priceFromEtb: number }) {
  const { t } = useTranslation()
  const router = useRouter()
  const [status, setStatus] = useState<string>("available")
  const [bedrooms, setBedrooms] = useState<string>("all")
  const [query, setQuery] = useState("")
  const [busy, setBusy] = useState<string | null>(null)

  const bedroomOptions = useMemo(() => [...new Set(units.map((unit) => unit.bedrooms))].sort((a, b) => a - b), [units])

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase()
    return units.filter((unit) => {
      if (status !== "all" && unit.status !== status) return false
      if (bedrooms !== "all" && String(unit.bedrooms) !== bedrooms) return false
      if (term && !`${unit.unitNumber} ${unit.unitType} block ${unit.block}`.toLowerCase().includes(term)) return false
      return true
    })
  }, [units, status, bedrooms, query])

  const reserve = async (unit: Unit) => {
    setBusy(unit.id)
    try {
      await apiAction("/api/reservations", "POST", { unitId: unit.id, amountEtb: 0, holdHours: 72 })
      toast.success(t("prToastReserved", { unit: unit.unitNumber }))
      router.refresh()
    } catch (err) {
      const message = err instanceof Error ? err.message : t("prToastReserveFail")
      if (/unauthor/i.test(message)) {
        toast.error(t("prToastSignIn"))
      } else {
        toast.error(message)
      }
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-[180px] flex-1">
          <label className="mb-1 block text-[11.5px] font-semibold text-muted" htmlFor="unit-search">
            {t("prSearchUnits")}
          </label>
          <input
            className={inputCls}
            id="unit-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("prSearchUnitsPh")}
            type="search"
            value={query}
          />
        </div>
        <div>
          <label className="mb-1 block text-[11.5px] font-semibold text-muted" htmlFor="unit-status">
            {t("prStatus")}
          </label>
          <select className={`${inputCls} w-40`} id="unit-status" onChange={(event) => setStatus(event.target.value)} value={status}>
            <option value="all">{t("prAllStatuses")}</option>
            {Object.entries(UNIT_STATUS_KEYS).map(([value, key]) => (
              <option key={value} value={value}>
                {t(key)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-[11.5px] font-semibold text-muted" htmlFor="unit-beds">
            {t("prBedrooms")}
          </label>
          <select className={`${inputCls} w-36`} id="unit-beds" onChange={(event) => setBedrooms(event.target.value)} value={bedrooms}>
            <option value="all">{t("prAny")}</option>
            {bedroomOptions.map((count) => (
              <option key={count} value={String(count)}>
                {t(count === 1 ? "prBedsOne" : "prBedsMany", { count })}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-3 text-[12px] text-muted">
        {t("prShowing", { shown: rows.length, total: units.length, price: formatETB(priceFromEtb) })}
      </p>

      {units.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface px-4 py-6 text-center text-[13px] text-muted">
          {t("prEmptyInventory")}
        </p>
      ) : rows.length === 0 ? (
        <p className="mt-4 rounded-xl bg-surface px-4 py-6 text-center text-[13px] text-muted">
          {t("prEmptyFilter")}
        </p>
      ) : (
        <div className="-mx-5 mt-3 overflow-x-auto px-5">
          <table className="w-full min-w-[720px] border-collapse" data-project={projectId}>
            <thead>
              <tr className="border-b border-line text-left text-[11px] font-bold uppercase tracking-wide text-muted">
                <th className="px-3 py-2">{t("prUnit")}</th>
                <th className="px-3 py-2">{t("prType")}</th>
                <th className="px-3 py-2">{t("prBedsBaths")}</th>
                <th className="px-3 py-2">{t("prArea")}</th>
                <th className="px-3 py-2">{t("prPrice")}</th>
                <th className="px-3 py-2">{t("prStatusCol")}</th>
                <th className="px-3 py-2">
                  <span className="sr-only">{t("prActions")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((unit) => (
                <tr className="border-b border-line/70 last:border-0 text-[12.5px]" key={unit.id}>
                  <td className="px-3 py-2.5">
                    <span className="block font-semibold text-foreground">{unit.unitNumber}</span>
                    <span className="block text-[11px] text-muted">
                      {t("prBlockFloor", { block: unit.block, floor: unit.floor })}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">{unit.unitType}</td>
                  <td className="px-3 py-2.5">
                    {unit.bedrooms} / {unit.bathrooms}
                  </td>
                  <td className="px-3 py-2.5">{unit.areaSqm} m²</td>
                  <td className="px-3 py-2.5 font-bold text-foreground">{formatETB(unit.priceEtb)}</td>
                  <td className="px-3 py-2.5">
                    <Badge tone={UNIT_TONES[unit.status] ?? "grey"}>{t(UNIT_STATUS_KEYS[unit.status] ?? "statusLabel")}</Badge>
                  </td>
                  <td className="px-3 py-2.5">
                    {unit.status === "available" ? (
                      <Btn disabled={busy === unit.id} onClick={() => reserve(unit)} tone="outline">
                        {busy === unit.id ? t("prHolding") : t("prReserveHold")}
                      </Btn>
                    ) : (
                      <span className="text-[11.5px] text-muted">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-[11px] leading-5 text-muted">
        {t("prReserveNote")}
      </p>
    </div>
  )
}

const MILESTONE_TONES: Record<string, "green" | "gold" | "grey"> = {
  completed: "green",
  in_progress: "gold",
  planned: "grey",
}

const MILESTONE_LABELS: Record<string, string> = {
  completed: "Completed",
  in_progress: "In progress",
  planned: "Planned",
}

export function LiveProjectProgress({
  milestones,
  progress,
  overallFallback,
}: {
  milestones: ProjectMilestone[]
  progress: number
  overallFallback?: number
}) {
  const { t } = useTranslation()
  const completed = milestones.filter((milestone) => milestone.status === "completed").length
  const value = milestones.length > 0 ? projectProgressPercent(milestones) : overallFallback ?? progress

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-[18px] font-extrabold text-foreground">
              <TrendingUp className="h-4 w-4 text-primary" /> {t("prConstructionProgress")}
            </h2>
            <p className="mt-1 text-[12.5px] text-muted">
              {milestones.length > 0
                ? t("prMilestoneSummary", { completed, total: milestones.length })
                : t("prMilestoneNone")}
            </p>
          </div>
          <p className="font-display text-[30px] font-extrabold text-primary">{value}%</p>
        </div>
        <Progress className="mt-3" value={value} />
      </section>

      {milestones.length > 0 && (
        <ol className="relative space-y-3 border-l border-line pl-5">
          {milestones.map((milestone) => (
            <li className="relative rounded-2xl border border-line bg-card p-4 shadow-card" key={milestone.id}>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -left-[30px] top-5 grid h-5 w-5 place-items-center rounded-full border bg-card",
                  milestone.status === "completed"
                    ? "border-ok text-ok"
                    : milestone.status === "in_progress"
                      ? "border-gold text-golddeep"
                      : "border-line text-muted",
                )}
              >
                {milestone.status === "completed" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : milestone.status === "in_progress" ? (
                  <Hammer className="h-3.5 w-3.5" />
                ) : (
                  <CircleDashed className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-[15px] font-bold text-foreground">{milestone.title}</h3>
                  {milestone.description && <p className="mt-1 text-[12.5px] leading-6 text-muted">{milestone.description}</p>}
                </div>
                <Badge tone={MILESTONE_TONES[milestone.status] ?? "grey"}>{milestone.status === "completed" ? t("prMsCompleted") : milestone.status === "in_progress" ? t("prMsInProgress") : milestone.status === "planned" ? t("prMsPlanned") : (MILESTONE_LABELS[milestone.status] ?? milestone.status)}</Badge>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-muted">
                {milestone.plannedDate && <span>{t("prPlannedOn", { date: dateLabel(milestone.plannedDate) })}</span>}
                {milestone.completedAt && <span className="text-ok">{t("prCompletedOn", { date: dateLabel(milestone.completedAt) })}</span>}
                {milestone.status === "in_progress" && <span className="font-semibold text-golddeep">{t("prPercentComplete", { progress: milestone.progressPercent })}</span>}
              </div>
              {milestone.status === "in_progress" && <Progress className="mt-2" value={milestone.progressPercent} />}
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

export function LiveProjectFloorPlans({ units }: { units: Unit[] }) {
  const { t } = useTranslation()
  const groups = useMemo(() => {
    const map = new Map<string, Unit[]>()
    for (const unit of units) {
      const key = unit.unitType || "Unspecified"
      map.set(key, [...(map.get(key) ?? []), unit])
    }
    return [...map.entries()].map(([type, list]) => ({
      type,
      count: list.length,
      available: list.filter((unit) => unit.status === "available").length,
      bedrooms: [...new Set(list.map((unit) => unit.bedrooms))].sort((a, b) => a - b),
      bathrooms: [...new Set(list.map((unit) => unit.bathrooms))].sort((a, b) => a - b),
      minArea: Math.min(...list.map((unit) => unit.areaSqm)),
      maxArea: Math.max(...list.map((unit) => unit.areaSqm)),
      minPrice: Math.min(...list.map((unit) => unit.priceEtb)),
      maxPrice: Math.max(...list.map((unit) => unit.priceEtb)),
      sample: list[0],
    }))
  }, [units])

  if (units.length === 0) {
    return (
      <p className="rounded-2xl border border-line bg-card px-4 py-8 text-center text-[13px] text-muted">
        {t("prFloorEmpty")}
      </p>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        {groups.map((group) => (
          <section className="rounded-2xl border border-line bg-card p-5 shadow-card" key={group.type}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-[17px] font-extrabold text-foreground">{group.type}</h2>
                <p className="mt-0.5 text-[12px] text-muted">
                  {group.count} unit{group.count === 1 ? "" : "s"} · {group.available} available
                </p>
              </div>
              <Pill tone="green">
                {group.minArea === group.maxArea ? `${group.minArea} m²` : `${group.minArea} – ${group.maxArea} m²`}
              </Pill>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3 text-[12.5px]">
              <div className="rounded-xl border border-line bg-surface/50 px-3 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("prBedrooms")}</dt>
                <dd className="mt-0.5 font-bold text-foreground">{group.bedrooms.join(", ") || "—"}</dd>
              </div>
              <div className="rounded-xl border border-line bg-surface/50 px-3 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("prBathrooms")}</dt>
                <dd className="mt-0.5 font-bold text-foreground">{group.bathrooms.join(", ") || "—"}</dd>
              </div>
              <div className="col-span-2 rounded-xl border border-line bg-surface/50 px-3 py-2.5">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{t("prPriceRange")}</dt>
                <dd className="mt-0.5 font-bold text-foreground">
                  {group.minPrice === group.maxPrice
                    ? formatETB(group.minPrice)
                    : `${formatETB(group.minPrice)} – ${formatETB(group.maxPrice)}`}
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-[11.5px] text-muted">
              {t("prRepresentative", { unit: group.sample.unitNumber, block: group.sample.block, floor: group.sample.floor })}
            </p>
          </section>
        ))}
      </div>
      <p className="text-[11.5px] leading-5 text-muted">
        {t("prFloorNote")}
      </p>
    </div>
  )
}

export function LiveProjectLocation({
  name,
  location,
}: {
  name: string
  location: { city: string; subcity: string; neighborhood: string }
}) {
  const { t } = useTranslation()
  const query = encodeURIComponent([location.neighborhood, location.subcity, location.city, "Ethiopia"].filter(Boolean).join(", "))
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
        <h2 className="flex items-center gap-2 font-display text-[18px] font-extrabold text-foreground">
          <MapPin className="h-4 w-4 text-primary" /> {t("prLocation")}
        </h2>
        <dl className="mt-4 space-y-2 text-[12.5px]">
          {[
            [t("prNeighbourhood"), location.neighborhood],
            [t("prSubcity"), location.subcity],
            [t("prCity"), location.city],
          ].map(([label, value]) => (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/50 px-3 py-2.5" key={label}>
              <dt className="text-muted">{label}</dt>
              <dd className="font-semibold text-foreground">{value || "—"}</dd>
            </div>
          ))}
        </dl>
        <a
          className="mt-4 inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-[12.5px] font-bold text-cream transition hover:bg-deep"
          href={`https://www.openstreetmap.org/search?query=${query}`}
          rel="noreferrer noopener"
          target="_blank"
        >
          <MapPin className="h-4 w-4" /> {t("prOpenMap", { place: location.neighborhood || name })}
        </a>
        <p className="mt-2 text-[11px] text-muted">{t("prOpensOsm")}</p>
      </section>
      <section className="rounded-2xl border border-line bg-brandsoft/50 p-5">
        <h3 className="font-display text-[15px] font-bold text-foreground">{t("prGettingAround", { place: location.neighborhood || name })}</h3>
        <ul className="mt-3 space-y-2 text-[12.5px] leading-6 text-foreground/85">
          <li>{t("prLocTip1")}</li>
          <li>{t("prLocTip2")}</li>
          <li>{t("prLocTip3")}</li>
        </ul>
      </section>
    </div>
  )
}

export function LiveProjectDeveloper({ data }: { data: ProjectPageData }) {
  const { t } = useTranslation()
  return (
    <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{t("prDeveloper")}</p>
          <h2 className="mt-1 font-display text-[22px] font-extrabold text-foreground">{data.developer.agency || data.developer.name}</h2>
          <p className="mt-0.5 text-[12.5px] text-muted">{t("prDevContact", { name: data.developer.name })}</p>
        </div>
        {data.developer.verified ? (
          <Badge tone="green">{t("prVerifiedDev")}</Badge>
        ) : (
          <Badge tone="grey">{t("prVerifiedPending")}</Badge>
        )}
      </div>
      <dl className="mt-5 grid gap-3 sm:grid-cols-3">
        <Fact icon={<Building2 className="h-4 w-4" />} label={t("prDevProjects")} value={String(data.projectCount)} />
        <Fact icon={<CheckCircle2 className="h-4 w-4" />} label={t("prKycStatus")} value={data.developer.kycStatus.replace(/_/g, " ")} />
        <Fact icon={<CalendarClock className="h-4 w-4" />} label={t("prCurrentHandover")} value={dateLabel(data.project.completionDate)} />
      </dl>
      <p className="mt-4 text-[12.5px] leading-6 text-muted">
        {t("prDevNote")}
      </p>
    </section>
  )
}
