import { Bell, Check, Globe, Lock, Settings, ShieldCheck, Smartphone } from "lucide-react"
import { Panel, Pill } from "@/components/ee/ui"
import { MfaPanel } from "@/components/ee/mfa-panel"
import { CurrencyToggle, LanguageToggle } from "@/components/ee/currency-preference"
import { cn } from "@/lib/utils"

const notificationRows = [
  { title: "Email notifications", body: "Inquiries, offers, viewing reminders and payment receipts", on: true },
  { title: "SMS alerts", body: "High-value events such as e-signature codes and payout confirmations", on: true },
  { title: "Push notifications", body: "Mobile app alerts for new messages and price updates", on: false },
]

export function SettingsPanel({
  className,
  portalName,
  calendarDate = "ታህሳስ 14, 2019",
}: {
  className?: string
  portalName: string
  calendarDate?: string
}) {
  return (
    <Panel
      action={<Pill tone="green">All changes saved</Pill>}
      className={cn("scroll-mt-24", className)}
      icon={<Settings className="h-4 w-4 text-primary" />}
      id="settings"
      title="Settings"
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <section aria-labelledby="settings-preferences">
          <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold" id="settings-preferences">
            <Globe className="h-4 w-4 text-primary" /> Preferences · {portalName}
          </h3>
          <dl className="mt-3 space-y-2.5 text-[12.5px]">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2">
              <dt className="text-muted">Language</dt>
              <dd>
                <LanguageToggle />
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2">
              <dt className="text-muted">Currency</dt>
              <dd>
                <CurrencyToggle />
              </dd>
            </div>
            {[
              ["Calendar", `Ethiopian & Gregorian · ${calendarDate}`],
              ["Timezone", "Africa/Addis Ababa (EAT · UTC+3)"],
            ].map(([label, value]) => (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface/60 px-3 py-2" key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted">
            <Check className="h-3.5 w-3.5 text-ok" /> Bilingual EN / አማ interface and Ethiopian calendar are enabled.
          </p>
        </section>

        <section aria-labelledby="settings-notifications">
          <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold" id="settings-notifications">
            <Bell className="h-4 w-4 text-primary" /> Notifications
          </h3>
          <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
            {notificationRows.map((row) => (
              <li className="flex items-start gap-3 px-3 py-2.5" key={row.title}>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12.5px] font-semibold text-foreground">{row.title}</span>
                  <span className="block text-[11.5px] leading-5 text-muted">{row.body}</span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full px-0.5",
                    row.on ? "bg-primary" : "bg-line"
                  )}
                >
                  <span className={cn("h-4 w-4 rounded-full bg-card", row.on && "ml-auto")} />
                </span>
                <span className="sr-only">{row.on ? "Enabled" : "Disabled"}</span>
              </li>
            ))}
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-brandsoft/60 px-3 py-2.5 text-[11.5px] text-foreground/80">
            <ShieldCheck className="h-4 w-4 text-primary" /> Two-factor authentication
            <span className="inline-flex items-center gap-1 text-muted">
              <Smartphone className="h-3.5 w-3.5" /> Authenticator app
            </span>
          </div>
          <p className="mt-2 flex items-center gap-1.5 text-[11.5px] text-muted">
            <Lock className="h-3.5 w-3.5" /> Sessions expire after 30 days; changing your password signs out all devices.
          </p>
        </section>
      </div>
      <div className="mt-5">
        <MfaPanel />
      </div>
    </Panel>
  )
}
