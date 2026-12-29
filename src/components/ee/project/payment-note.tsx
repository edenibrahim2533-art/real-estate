"use client"

import { useTranslation } from "@/i18n-context"

export function PaymentNote() {
  const { t } = useTranslation()
  return (
    <section className="rounded-2xl border border-line bg-card p-5 shadow-card">
      <h2 className="font-display text-[18px] font-extrabold text-foreground">{t("ppPaymentTitle")}</h2>
      <p className="mt-2 text-[13px] leading-7 text-foreground/85">{t("ppPaymentBody")}</p>
      <ol className="mt-4 space-y-2 text-[12.5px] leading-6 text-foreground/85">
        <li>{t("ppPaymentStep1")}</li>
        <li>{t("ppPaymentStep2")}</li>
        <li>{t("ppPaymentStep3")}</li>
      </ol>
    </section>
  )
}
