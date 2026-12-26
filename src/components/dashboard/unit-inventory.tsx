"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { apiGet, apiSend } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import type { DeveloperProject, Unit, UnitStatus } from "@/lib/data-store"
import { cn } from "@/lib/utils"

const STATUS_STYLE: Record<UnitStatus, string> = {
  available: "bg-emerald-50 text-emerald-700",
  held: "bg-amber-50 text-amber-700",
  reserved: "bg-sky-50 text-sky-700",
  sold: "bg-slate-100 text-slate-600",
}

const EMPTY_FORM = {
  block: "A",
  floor: "1",
  unitNumber: "",
  unitType: "2 Bedroom",
  bedrooms: "2",
  bathrooms: "2",
  areaSqm: "86",
  priceEtb: "",
}

export function UnitInventory({
  project,
  token,
  onChanged,
}: {
  project: DeveloperProject
  token: string | null
  onChanged: () => void
}) {
  const [open, setOpen] = useState(false)
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await apiGet<{ units: Unit[] }>(`/api/projects/${project.id}/units`)
      setUnits(data.units)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not load units")
    } finally {
      setLoading(false)
    }
  }, [project.id])

  useEffect(() => {
    if (open) load()
  }, [open, load])

  const counts = units.reduce(
    (acc, unit) => {
      acc[unit.status] += 1
      return acc
    },
    { available: 0, held: 0, reserved: 0, sold: 0 } as Record<UnitStatus, number>,
  )

  const act = async (unit: Unit, action: "reserve" | "sell" | "release") => {
    setBusyId(unit.id)
    try {
      await apiSend(`/api/units/${unit.id}`, "PATCH", { action }, token ?? undefined)
      await load()
      onChanged()
      toast.success(
        action === "sell" ? `${unit.unitNumber} marked sold` : action === "reserve" ? `${unit.unitNumber} reserved` : `${unit.unitNumber} released`,
      )
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed")
    } finally {
      setBusyId(null)
    }
  }

  const addUnit = async (event: React.FormEvent) => {
    event.preventDefault()
    setSaving(true)
    try {
      await apiSend(
        `/api/projects/${project.id}/units`,
        "POST",
        {
          block: form.block.trim(),
          floor: Number(form.floor),
          unitNumber: form.unitNumber.trim(),
          unitType: form.unitType.trim(),
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
          areaSqm: Number(form.areaSqm),
          priceEtb: Number(form.priceEtb),
        },
        token ?? undefined,
      )
      setForm({ ...EMPTY_FORM, block: form.block, unitType: form.unitType })
      setShowForm(false)
      await load()
      onChanged()
      toast.success("Unit added to inventory")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add unit")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="border-t border-border px-4 py-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          className="text-xs font-bold text-primary hover:underline"
        >
          {open ? "Hide unit inventory" : `Manage unit inventory (${project.unitsAvailable} available of ${project.totalUnits})`}
        </button>
        {open && (
          <button
            type="button"
            onClick={() => setShowForm((value) => !value)}
            className="rounded-full border border-border px-3 py-1 text-[11px] font-bold text-secondary hover:border-primary hover:text-primary"
          >
            {showForm ? "Close form" : "+ Add unit"}
          </button>
        )}
      </div>

      {open && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(STATUS_STYLE) as UnitStatus[]).map((status) => (
              <span
                key={status}
                className={cn("rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide", STATUS_STYLE[status])}
              >
                {status}: {counts[status]}
              </span>
            ))}
          </div>

          {showForm && (
            <form onSubmit={addUnit} className="grid gap-2 rounded-2xl bg-surface p-3 sm:grid-cols-4">
              {(
                [
                  ["block", "Block", "text"],
                  ["unitNumber", "Unit no.", "text"],
                  ["floor", "Floor", "number"],
                  ["unitType", "Type", "text"],
                  ["bedrooms", "Beds", "number"],
                  ["bathrooms", "Baths", "number"],
                  ["areaSqm", "Size (m²)", "number"],
                  ["priceEtb", "Price (ETB)", "number"],
                ] as const
              ).map(([key, label, type]) => (
                <label key={key} className="block">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</span>
                  <input
                    type={type}
                    value={form[key]}
                    required={key !== "block"}
                    onChange={(event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))}
                    className="w-full rounded-xl border border-border bg-white px-2.5 py-1.5 text-xs text-secondary outline-none focus:border-primary"
                  />
                </label>
              ))}
              <div className="sm:col-span-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-dark disabled:opacity-60"
                >
                  {saving ? "Saving…" : "Add unit"}
                </button>
              </div>
            </form>
          )}

          {loading ? (
            <p className="text-xs text-muted">Loading units…</p>
          ) : units.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border p-4 text-center text-xs text-muted">
              No units registered yet. Add the first unit to start tracking reservations.
            </p>
          ) : (
            <div className="max-h-72 overflow-y-auto rounded-2xl border border-border">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-surface text-slate-500">
                  <tr>
                    <th className="px-2.5 py-1.5 font-semibold">Unit</th>
                    <th className="px-2.5 py-1.5 font-semibold">Type</th>
                    <th className="px-2.5 py-1.5 font-semibold">Floor</th>
                    <th className="px-2.5 py-1.5 font-semibold">Size</th>
                    <th className="px-2.5 py-1.5 font-semibold">Price</th>
                    <th className="px-2.5 py-1.5 font-semibold">Status</th>
                    <th className="px-2.5 py-1.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {units.map((unit) => (
                    <tr key={unit.id} className="border-t border-border/70">
                      <td className="px-2.5 py-1.5 font-bold text-secondary">
                        {unit.block}-{unit.unitNumber}
                      </td>
                      <td className="px-2.5 py-1.5 text-slate-600">{unit.unitType}</td>
                      <td className="px-2.5 py-1.5 text-slate-600">{unit.floor}</td>
                      <td className="px-2.5 py-1.5 text-slate-600">{unit.areaSqm} m²</td>
                      <td className="px-2.5 py-1.5 text-slate-600">{formatPrice(unit.priceEtb)}</td>
                      <td className="px-2.5 py-1.5">
                        <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", STATUS_STYLE[unit.status])}>
                          {unit.status}
                        </span>
                      </td>
                      <td className="px-2.5 py-1.5 text-right">
                        <div className="inline-flex gap-1">
                          {unit.status === "held" && (
                            <button
                              type="button"
                              disabled={busyId === unit.id}
                              onClick={() => act(unit, "reserve")}
                              className="rounded-full border border-border px-2 py-0.5 font-bold text-primary hover:border-primary disabled:opacity-50"
                            >
                              Reserve
                            </button>
                          )}
                          {(unit.status === "available" || unit.status === "reserved") && (
                            <button
                              type="button"
                              disabled={busyId === unit.id}
                              onClick={() => act(unit, "sell")}
                              className="rounded-full border border-border px-2 py-0.5 font-bold text-secondary hover:border-primary disabled:opacity-50"
                            >
                              Mark sold
                            </button>
                          )}
                          {unit.status !== "available" && unit.status !== "sold" && (
                            <button
                              type="button"
                              disabled={busyId === unit.id}
                              onClick={() => act(unit, "release")}
                              className="rounded-full border border-border px-2 py-0.5 font-bold text-rose-600 hover:border-rose-200 disabled:opacity-50"
                            >
                              Release
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
