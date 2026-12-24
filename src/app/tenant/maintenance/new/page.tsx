"use client"

import { useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, Camera } from "lucide-react"
import { toast } from "sonner"
import { PortalShell } from "@/components/ee/portal-shell"
import { PageHeader } from "@/components/ee/page-header"
import { Field, Panel, inputClass } from "@/components/ee/ui"

const textareaClass =
  "min-h-24 w-full rounded-lg border border-line bg-card px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-muted/70 focus:border-primary focus:ring-2 focus:ring-primary/10"

const categories = ["Plumbing", "Electrical", "Appliance", "Structural", "General"]

export default function TenantNewMaintenancePage() {
  const router = useRouter()
  const [category, setCategory] = useState("Plumbing")
  const [priority, setPriority] = useState("Medium")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!title.trim() || !description.trim()) {
      toast.error("Please add a title and description")
      return
    }
    toast.success("Maintenance request submitted", {
      description: "Your landlord and property manager have been notified.",
    })
    router.push("/tenant/maintenance")
  }

  return (
    <PortalShell portal="tenant">
      <PageHeader
        description="Bole Apartment – Unit 302. Describe the problem, choose a category and attach a photo if you have one."
        portal="tenant"
        title="New Maintenance Request"
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Panel title="Request Details">
          <form className="grid gap-4" onSubmit={submit}>
            <Field label="Title" required>
              <input
                className={inputClass}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Kitchen sink leaking"
                value={title}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Category">
                <select className={inputClass} onChange={(event) => setCategory(event.target.value)} value={category}>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </Field>
              <Field label="Priority">
                <select className={inputClass} onChange={(event) => setPriority(event.target.value)} value={priority}>
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                </select>
              </Field>
            </div>
            <Field label="Description" required hint="Tell us when it started, where it is and anything that makes it urgent.">
              <textarea
                className={textareaClass}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the problem..."
                value={description}
              />
            </Field>
            <div>
              <label className="mb-1.5 block text-[12px] font-semibold" htmlFor="maintenance-photo">Photo (optional)</label>
              <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface/50 px-4 py-3">
                <Camera className="h-5 w-5 shrink-0 text-muted" />
                <input className="min-w-0 flex-1 text-[12.5px]" id="maintenance-photo" type="file" accept="image/*" />
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              <button className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-[13px] font-bold text-cream" type="submit">
                Submit request
              </button>
              <button
                className="inline-flex h-11 items-center justify-center rounded-xl border border-line px-5 text-[13px] font-semibold"
                onClick={() => router.push("/tenant/maintenance")}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </Panel>

        <div className="space-y-5">
          <Panel title="What happens next">
            <ol className="space-y-3 text-[12.5px]">
              <li><span className="font-bold">1. Acknowledgement</span><p className="text-muted">You get a reference number and the landlord is notified within minutes.</p></li>
              <li><span className="font-bold">2. Assignment</span><p className="text-muted">A technician is assigned and you can see their name in the request timeline.</p></li>
              <li><span className="font-bold">3. Repair &amp; confirmation</span><p className="text-muted">You confirm the job is resolved, or ask for a follow-up visit.</p></li>
            </ol>
          </Panel>
          <div className="flex items-start gap-3 rounded-2xl border border-danger/25 bg-dangersoft p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
            <p className="text-[12px] leading-5 text-foreground/80">
              For gas leaks, flooding or electrical hazards, call emergency maintenance at <span className="font-bold">+251 911 000 911</span> before submitting this form.
            </p>
          </div>
        </div>
      </div>
    </PortalShell>
  )
}
