"use client"

import { Box, Compass, FileText } from "lucide-react"
import { Card, Pill } from "@/components/ee/ui"
import type { PropertyModel, RoomKind } from "@/lib/property-details"
import { cn } from "@/lib/utils"
import { useTranslation } from "@/i18n-context"

const ROOM_TONES: Record<RoomKind, string> = {
  living: "border-[#d9c19b] bg-[#efe1c8] text-[#5a4324]",
  kitchen: "border-[#c4d1c6] bg-[#e4eae3] text-[#38493e]",
  bedroom: "border-[#e2cfae] bg-[#f5ebdb] text-[#5a4324]",
  bath: "border-[#bcd4da] bg-[#e1edf0] text-[#33525b]",
  hall: "border-[#dccfba] bg-[#efe9de] text-[#5a4324]",
  balcony: "border-[#c1d3b7] bg-[#e0ead9] text-[#3c5a3e]",
}

function openMode(mode: "3d" | "360") {
  window.dispatchEvent(new CustomEvent("ee:view-mode", { detail: mode }))
}

export function FloorPlan({
  model,
  totalAreaLabel,
  has360,
}: {
  model: PropertyModel
  totalAreaLabel: string
  has360: boolean
}) {
  const { t } = useTranslation()
  const carpetArea = Math.round(model.rooms.reduce((sum, room) => sum + room.w * room.d, 0))

  return (
    <section aria-labelledby="floorplan-title" className="scroll-mt-24" id="floorplan">
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 font-display text-[16px] font-extrabold text-foreground" id="floorplan-title">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brandsoft text-primary">
              <FileText aria-hidden="true" className="h-4 w-4" />
            </span>
            {t("pdFloorPlan")}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="green">{t("pdAreaListed", { area: totalAreaLabel })}</Pill>
            <Pill tone="grey">{model.floorLabel}</Pill>
          </div>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="rounded-2xl border border-line bg-[#fbfaf7] p-4 sm:p-5">
            <div
              className="relative mx-auto w-full max-w-[520px] overflow-hidden rounded-xl border border-[#e4dfd4]"
              style={{
                aspectRatio: `${model.width} / ${model.depth}`,
                backgroundColor: "#f6f3ec",
                backgroundImage:
                  "linear-gradient(rgba(120, 110, 90, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(120, 110, 90, 0.1) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            >
              {model.rooms.map((room) => (
                <div
                  className="absolute p-[3px]"
                  key={room.id}
                  style={{
                    left: `${(room.x / model.width) * 100}%`,
                    top: `${(room.z / model.depth) * 100}%`,
                    width: `${(room.w / model.width) * 100}%`,
                    height: `${(room.d / model.depth) * 100}%`,
                  }}
                >
                  <div
                    className={cn(
                      "flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-md border text-center leading-tight",
                      ROOM_TONES[room.kind]
                    )}
                  >
                    <span className="px-1 text-[9.5px] font-bold sm:text-[11.5px]">{room.name}</span>
                    <span className="text-[8.5px] font-medium opacity-75 sm:text-[10px]">{room.size}</span>
                  </div>
                </div>
              ))}
              <span className="pointer-events-none absolute right-2 top-2 rounded-md bg-card/85 px-1.5 py-0.5 text-[9.5px] font-bold text-[#5a4324]">
                N ↑
              </span>
            </div>
            <p className="mt-3 text-center text-[11px] text-muted">
              {t("pdIndicativeLayout", { width: model.width, depth: model.depth })}
            </p>
          </div>

          <div className="flex flex-col">
            <ul className="grid grid-cols-2 gap-2">
              {model.rooms.map((room) => (
                <li className="rounded-xl border border-line bg-surface/60 px-3 py-2" key={room.id}>
                  <p className="truncate text-[11.5px] text-muted">{room.name}</p>
                  <p className="font-display text-[13.5px] font-bold text-foreground">{room.size}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1.5 text-[12px] text-muted">
              <div className="flex items-center justify-between gap-3">
                <dt>{t("pdCarpetArea")}</dt>
                <dd className="font-semibold text-foreground">{carpetArea} m²</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>{t("pdBuildingFloors")}</dt>
                <dd className="font-semibold text-foreground">{model.buildingFloors}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt>{t("pdThisUnit")}</dt>
                <dd className="font-semibold text-foreground">{model.floorLabel}</dd>
              </div>
            </dl>
            <div className="mt-auto flex flex-col gap-2 pt-4 sm:flex-row">
              <button
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary text-[12.5px] font-bold text-cream transition hover:bg-deep"
                onClick={() => openMode("3d")}
                type="button"
              >
                <Box aria-hidden="true" className="h-4 w-4" /> {t("pdOpenIn3d")}
              </button>
              {has360 && (
                <button
                  className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-line bg-card text-[12.5px] font-bold text-foreground transition hover:border-primary/50"
                  onClick={() => openMode("360")}
                  type="button"
                >
                  <Compass aria-hidden="true" className="h-4 w-4 text-primary" /> {t("pdExplore360")}
                </button>
              )}
            </div>
          </div>
        </div>
      </Card>
    </section>
  )
}
