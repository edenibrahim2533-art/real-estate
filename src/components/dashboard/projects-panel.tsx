"use client"

import { useState } from "react"
import { Pencil, Trash2 } from "lucide-react"
import { useTranslation } from "@/i18n-context"
import { useMarketplace } from "@/context/marketplace-context"
import { apiSend } from "@/lib/api"
import { UnitInventory } from "@/components/dashboard/unit-inventory"
import { formatPrice } from "@/lib/format"
import type { DeveloperProject } from "@/lib/data-store"

interface ProjectsPanelProps {
  projects: DeveloperProject[]
  developerName: string
  onChanged: () => void
}

export function ProjectsPanel({ projects, developerName, onChanged }: ProjectsPanelProps) {
  const { t } = useTranslation()
  const { token } = useMarketplace()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<DeveloperProject | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [city, setCity] = useState("")
  const [subcity, setSubcity] = useState("")
  const [neighborhood, setNeighborhood] = useState("")
  const [totalUnits, setTotalUnits] = useState(0)
  const [priceFromEtb, setPriceFromEtb] = useState(0)
  const [completionDate, setCompletionDate] = useState("")
  const [status, setStatus] = useState<DeveloperProject["status"]>("pre-construction")
  const [images, setImages] = useState("")

  const startNew = () => {
    setEditing(null)
    setName("")
    setDescription("")
    setCity("")
    setSubcity("")
    setNeighborhood("")
    setTotalUnits(0)
    setPriceFromEtb(0)
    setCompletionDate("")
    setStatus("pre-construction")
    setImages("")
    setShowForm(true)
  }

  const startEdit = (project: DeveloperProject) => {
    setEditing(project)
    setName(project.name)
    setDescription(project.description)
    setCity(project.location.city)
    setSubcity(project.location.subcity)
    setNeighborhood(project.location.neighborhood)
    setTotalUnits(project.totalUnits)
    setPriceFromEtb(project.priceFromEtb)
    setCompletionDate(project.completionDate.slice(0, 10))
    setStatus(project.status)
    setImages(project.images.join(","))
    setShowForm(true)
  }

  const handleDelete = async (project: DeveloperProject) => {
    if (!window.confirm(t("deleteConfirm"))) return
    try {
      await apiSend(`/api/projects/${project.id}`, "DELETE", undefined, token ?? undefined)
      toastSuccess(t("projectDeleted"))
      onChanged()
    } catch (err) {
      toastError(err instanceof Error ? err.message : t("saveFailed"))
    }
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError("")

    if (!name.trim() || !description.trim() || !city.trim() || !subcity.trim() || !neighborhood.trim()) {
      setError(t("requiredFields"))
      return
    }
    if (!totalUnits || totalUnits <= 0) {
      setError(t("unitsRequired"))
      return
    }
    if (!priceFromEtb || priceFromEtb <= 0) {
      setError(t("priceRequired"))
      return
    }

    setBusy(true)
    try {
      const body = {
        name: name.trim(),
        description: description.trim(),
        location: {
          city: city.trim(),
          subcity: subcity.trim(),
          neighborhood: neighborhood.trim(),
        },
        totalUnits: Number(totalUnits),
        priceFromEtb: Number(priceFromEtb),
        completionDate,
        status,
        images: images.split(",").map((s) => s.trim()).filter(Boolean),
      }

      if (editing) {
        await apiSend(`/api/projects/${editing.id}`, "PATCH", body, token ?? undefined)
        toastSuccess(t("projectUpdated"))
      } else {
        await apiSend("/api/projects", "POST", body, token ?? undefined)
        toastSuccess(t("projectCreated"))
      }
      setShowForm(false)
      setEditing(null)
      onChanged()
    } catch (err) {
      setError(err instanceof Error ? err.message : t("saveFailed"))
    } finally {
      setBusy(false)
    }
  }

  const toastSuccess = (message: string) => {
    const event = new CustomEvent("toast-success", { detail: { message } })
    window.dispatchEvent(event)
  }
  const toastError = (message: string) => {
    const event = new CustomEvent("toast-error", { detail: { message } })
    window.dispatchEvent(event)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-secondary">{t("tabProjects")}</h2>
          <p className="text-xs text-muted">{t("projectsDesc", { name: developerName })}</p>
        </div>
        {!showForm && (
          <button type="button" onClick={startNew} className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-primary-dark">
            <span className="h-4 w-4">+</span> {t("newProject")}
          </button>
        )}
      </div>

      {showForm && (
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-5">
            <h3 className="text-lg font-bold text-secondary">
              {editing ? t("editProject") : t("newProject")}
            </h3>
            <button type="button" onClick={() => setShowForm(false)} className="text-xs font-bold text-muted hover:underline">
              {t("cancel")}
            </button>
          </div>

          {error && (
            <p className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </p>
          )}

          <form onSubmit={submit} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("nameLabel")}
                </span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("statusLabel")}
                </span>
                <select value={status} onChange={(e) => setStatus(e.target.value as DeveloperProject["status"])} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10">
                  <option value="pre-construction">{t("preConstruction")}</option>
                  <option value="under-construction">{t("underConstruction")}</option>
                  <option value="completed">{t("completed")}</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t("descriptionLabel")}
              </span>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
            </label>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("cityLabel")}
                </span>
                <input value={city} onChange={(e) => setCity(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("subcityLabel")}
                </span>
                <input value={subcity} onChange={(e) => setSubcity(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("neighborhoodLabel")}
                </span>
                <input value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("totalUnitsLabel")}
                </span>
                <input type="number" value={totalUnits} onChange={(e) => setTotalUnits(Number(e.target.value))} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("priceFromEtbLabel")}
                </span>
                <input type="number" value={priceFromEtb} onChange={(e) => setPriceFromEtb(Number(e.target.value))} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("completionDateLabel")}
                </span>
                <input type="date" value={completionDate} onChange={(e) => setCompletionDate(e.target.value)} className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                {t("imagesLabel")}
              </span>
              <input value={images} onChange={(e) => setImages(e.target.value)} placeholder="https://img1.jpg, https://img2.jpg" className="h-11 w-full rounded-xl border border-line bg-card px-3.5 text-[13px] text-foreground shadow-soft outline-none transition placeholder:text-muted/70 focus:border-primary/70 focus:ring-4 focus:ring-primary/10" />
              <span className="mt-1 block text-[11px] text-muted">{t("imagesHint")}</span>
            </label>

            <div className="mt-6 flex flex-wrap gap-3">
              <button type="submit" disabled={busy} className="rounded-full bg-primary px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-dark disabled:opacity-60">
                {busy ? t("saving") : t("save")}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="rounded-full border border-border px-6 py-3 text-sm font-bold text-secondary transition-colors hover:border-primary hover:text-primary">
                {t("cancel")}
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.length === 0 ? (
            <div className="col-span-full rounded-3xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
              {t("noProjects")}
            </div>
          ) : (
            projects.map((project) => (
              <article key={project.id} className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
                <img src={project.images[0] || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80"} alt={project.name} className="h-40 w-full object-cover" />
                <div className="flex-1 p-4">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary-soft px-2.5 py-1 text-[10px] font-bold text-primary">
                      {t(project.status === "pre-construction" ? "preConstruction" : project.status === "under-construction" ? "underConstruction" : "completed")}
                    </span>
                    <span className="text-xs text-muted">{project.unitsSold}/{project.totalUnits} {t("unitsSold")}</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-secondary">{project.name}</h3>
                  <p className="mt-1 text-xs text-muted">{project.location.neighborhood}, {project.location.subcity}</p>
                  <p className="mt-2 text-sm font-extrabold text-primary">From {formatPrice(project.priceFromEtb)}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">{project.description}</p>
                </div>
                <UnitInventory project={project} token={token ?? null} onChanged={onChanged} />
                <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3">
                  <button type="button" onClick={() => startEdit(project)} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-secondary transition-colors hover:border-primary hover:text-primary">
                    <Pencil className="h-3.5 w-3.5" /> {t("edit")}
                  </button>
                  <button type="button" onClick={() => handleDelete(project)} className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-rose-600 transition-colors hover:border-rose-200">
                    <Trash2 className="h-3.5 w-3.5" /> {t("delete")}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </div>
  )
}
