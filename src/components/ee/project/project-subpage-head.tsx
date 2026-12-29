"use client"

import { useTranslation } from "@/i18n-context"

type Kind = "units" | "progress" | "floor-plans" | "developer" | "location"

const TITLES: Record<Kind, string> = {
  units: "prUnitsTitle",
  progress: "prConstructionPageTitle",
  "floor-plans": "prFloorPageTitle",
  developer: "prDevPageTitle",
  location: "prLocPageTitle",
}

export function ProjectSubpageHead({
  kind,
  name,
  publisher,
}: {
  kind: Kind
  name: string
  publisher?: string
}) {
  const { t } = useTranslation()
  const description =
    kind === "units"
      ? t("prUnitsTitleSub", { name })
      : kind === "progress"
        ? t("prConstructionPageSub", { name, publisher: publisher || name })
        : kind === "floor-plans"
          ? t("prFloorPageSub", { name })
          : kind === "developer"
            ? t("prDevPageSub", { name })
            : t("prLocPageSub", { name })

  return (
    <div>
      <h1 className="font-display text-[26px] font-extrabold text-foreground">{t(TITLES[kind])}</h1>
      <p className="mt-1 max-w-2xl text-[13px] leading-6 text-muted">{description}</p>
    </div>
  )
}
