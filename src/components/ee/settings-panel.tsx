import { Bell, Check, Globe, Lock, Mail, Settings, ShieldCheck, Smartphone } from "lucide-react"
import { Panel, Pill } from "@/components/ee/ui"
import { MfaPanel } from "@/components/ee/mfa-panel"
import { CurrencyToggle, LanguageToggle } from "@/components/ee/currency-preference"
import { cn } from "@/lib/utils"

const notificationRows = [
  { title: "Email notifications", body: "Inquiries, offers, viewing reminders and payment receipts", on: true, icon: Mail },
  { title: "SMS alerts", body: "High-value events such as e-signature codes and payout confirmations", on: true, icon: Smartphone },
  { title: "Push notifications", body: "Mobile app alerts for new messages and price updates", on: false, icon: Bell },
]

const rowCls = "flex items-center justify-between gap-3 rounded-2xl border border-line/70 bg-surface/50 px-3.5 py-3"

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
      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="settings-preferences">
          <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold" id="settings-preferences">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-brandsoft text-primary">
              <Globe className="h-3.5 w-3.5" />
            </span>
            Preferences · {portalName}
          </h3>
          <dl className="mt-3.5 space-y-2.5 text-[12.5px]">
            <div className={rowCls}>
              <dt className="text-muted">Language</dt>
              <dd>
                <LanguageToggle />
              </dd>
            </div>
            <div className={rowCls}>
              <dt className="text-muted">Currency</dt>
              <dd>
                <CurrencyToggle />
              </dd>
            </div>
            {[
              ["Calendar", `Ethiopian & Gregorian · ${calendarDate}`],
              ["Timezone", "Africa/Addis Ababa (EAT · UTC+3)"],
            ].map(([label, value]) => (
              <div className={rowCls} key={label}>
                <dt className="text-muted">{label}</dt>
                <dd className="text-right font-semibold text-foreground">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-muted">
            <Check className="h-3.5 w-3.5 shrink-0 text-ok" /> Bilingual EN / አማ interface and Ethiopian calendar are enabled.
          </p>
        </section>

        <section aria-labelledby="settings-notifications">
          <h3 className="flex items-center gap-2 font-display text-[13.5px] font-bold" id="settings-notifications">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-brandsoft text-primary">
              <Bell className="h-3.5 w-3.5" />
            </span>
            Notifications
          </h3>
          <ul className="mt-3.5 divide-y divide-line/70 overflow-hidden rounded-2xl border border-line/80 bg-card shadow-soft">
            {notificationRows.map((row) => {
              const Icon = row.icon
              return (
                <li className="flex items-center gap-3 px-3.5 py-3" key={row.title}>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid h-9 w-9 shrink-0 place-items-center rounded-xl ring-1 ring-inset",
                      row.on ? "bg-brandsoft text-primary ring-primary/10" : "bg-surface text-muted ring-line"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-semibold text-foreground">{row.title}</span>
                    <span className="block text-[11.5px] leading-5 text-muted">{row.body}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-5 w-9 shrink-0 items-center rounded-full px-0.5 transition",
                      row.on ? "ee-bg-brand shadow-pill" : "bg-line"
                    )}
                  >
                    <span className={cn("h-4 w-4 rounded-full bg-card shadow-soft", row.on && "ml-auto")} />
                  </span>
                  <span className="sr-only">{row.on ? "Enabled" : "Disabled"}</span>
                </li>
              )
            })}
          </ul>

          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl border border-primary/15 bg-brandsoft/70 px-3.5 py-3 text-[11.5px] text-foreground/85">
            <ShieldCheck className="h-4 w-4 shrink-0 text-primary" /> Two-factor authentication
            <span className="inline-flex items-center gap-1 text-muted">
              <Smartphone className="h-3.5 w-3.5" /> Authenticator app
            </span>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-muted">
            <Lock className="h-3.5 w-3.5 shrink-0" /> Sessions expire after 30 days; changing your password signs out all devices.
          </p>
        </section>
      </div>
      <div className="mt-6">
        <MfaPanel />
      </div>
    </Panel>
  )
}
