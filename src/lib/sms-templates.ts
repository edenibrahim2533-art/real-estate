/**
 * SMS templates for EthioEstate (English and Amharic).
 * Keep messages short: one SMS segment is 160 GSM-7 characters.
 */
export type SmsLanguage = "en" | "am"

export type SmsTemplateKey =
  | "otp"
  | "contract_otp"
  | "appointment_reminder"
  | "appointment_request"
  | "reservation_held"
  | "payment_confirmed"
  | "wallet_topup_confirmed"

type TemplateFn = (params: Record<string, string>) => string

const TEMPLATES: Record<SmsTemplateKey, Record<SmsLanguage, TemplateFn>> = {
  otp: {
    en: (p) => `Your EthioEstate verification code is ${p.code}. It expires in 5 minutes. Never share this code.`,
    am: (p) => `የEthioEstate ማረጋገጫ ኮድዎ ${p.code} ነው። በ5 ደቂቃ ያበቃል። ይህን ኮድ ለማንም አያጋሩ።`,
  },
  contract_otp: {
    en: (p) => `Your EthioEstate signing code is ${p.code}. It expires in 5 minutes. Never share this code.`,
    am: (p) => `የEthioEstate ፊርማ ኮድዎ ${p.code} ነው። በ5 ደቂቃ ያበቃል። ይህን ኮድ ለማንም አያጋሩ።`,
  },
  appointment_reminder: {
    en: (p) => `Reminder: your EthioEstate viewing of ${p.property} is on ${p.date} at ${p.slot}.`,
    am: (p) => `ማስታወሻ፡ የ${p.property} የEthioEstate መመልከቻዎ በ${p.date} በ${p.slot} ነው።`,
  },
  appointment_request: {
    en: (p) => `New EthioEstate viewing request for ${p.property} on ${p.date} at ${p.slot}.`,
    am: (p) => `አዲስ የEthioEstate የመመልከቻ ጥያቄ ለ${p.property} በ${p.date} በ${p.slot}።`,
  },
  reservation_held: {
    en: (p) => `EthioEstate reservation: ${p.title} is held until ${p.until} UTC.`,
    am: (p) => `የEthioEstate ይዞታ፡ ${p.title} እስከ ${p.until} UTC ተይዟል።`,
  },
  payment_confirmed: {
    en: (p) => `EthioEstate payment confirmed: ${p.provider} received ETB ${p.amount}.`,
    am: (p) => `የEthioEstate ክፍያ ተረጋግጧል፡ ${p.provider} ETB ${p.amount} ተቀብሏል።`,
  },
  wallet_topup_confirmed: {
    en: (p) => `EthioEstate wallet top-up confirmed: ${p.provider} added ETB ${p.amount}.`,
    am: (p) => `የEthioEstate የዋሌት ጭማሪ ተረጋግጧል፡ ${p.provider} ETB ${p.amount} ጨምሯል።`,
  },
}

export const SMS_TEMPLATE_KEYS = Object.keys(TEMPLATES) as SmsTemplateKey[]

export function renderSmsTemplate(
  key: SmsTemplateKey,
  lang: SmsLanguage,
  params: Record<string, string | number | undefined | null> = {},
): string {
  const normalized: Record<string, string> = {}
  for (const [name, value] of Object.entries(params)) {
    normalized[name] = value === undefined || value === null ? "" : String(value).replace(/\s+/g, " ").trim()
  }
  const template = TEMPLATES[key]?.[lang] ?? TEMPLATES[key]?.en
  if (!template) return ""
  return template(normalized).slice(0, 640)
}

export function normalizeSmsLanguage(value: unknown): SmsLanguage {
  return value === "am" ? "am" : "en"
}
