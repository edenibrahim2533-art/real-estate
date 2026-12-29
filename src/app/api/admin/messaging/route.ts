import { NextResponse } from "next/server"
import { apiError, requireApiUser } from "@/lib/api-helpers"
import { createAudit } from "@/lib/data-store"
import { sentConfig, sentdmConfigured, sentdmWebhookConfigured } from "@/lib/sentdm"
import { listSmsMessages, maskSmsPhone, sendTransactionalSms } from "@/lib/sms-delivery"
import {
  renderSmsTemplate,
  SMS_TEMPLATE_KEYS,
  normalizeSmsLanguage,
  type SmsTemplateKey,
} from "@/lib/sms-templates"
import { normalizePhone } from "@/lib/delivery"

const SAMPLE_PARAMS: Record<string, string> = {
  code: "123456",
  property: "Luxury Villa in Ayat",
  date: "2027-01-05",
  slot: "10:30 – 11:30",
  title: "Sheba Heights Residences · Unit A-1204",
  until: "2027-01-02 18:00",
  provider: "Chapa",
  amount: "25,000",
}

export async function GET(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response

  const config = sentConfig()
  return NextResponse.json({
    provider: {
      id: "sentdm",
      name: "Sent.dm",
      configured: sentdmConfigured(),
      webhookConfigured: sentdmWebhookConfigured(),
      sandboxForced: config.forceSandbox,
      baseUrl: config.baseUrl,
      docs: "https://docs.sent.dm/start",
      env: [
        { name: "SENTDM_API_KEY", present: Boolean(config.apiKey), help: "Server API key from the Sent.dm dashboard (starts with sntdm_live_)." },
        { name: "SENTDM_WEBHOOK_SECRET", present: Boolean(config.webhookSecret), help: "Signing secret of the Sent.dm webhook endpoint (starts with whsec_)." },
        { name: "SENTDM_BASE_URL", present: Boolean(process.env.SENTDM_BASE_URL), help: "Optional API base URL. Default https://api.sent.dm." },
        { name: "SENTDM_SANDBOX", present: process.env.SENTDM_SANDBOX === "true", help: 'Set to "true" to force sandbox sends (no delivery, no charge).' },
      ],
    },
    templates: SMS_TEMPLATE_KEYS.map((key) => ({
      key,
      en: renderSmsTemplate(key, "en", SAMPLE_PARAMS),
      am: renderSmsTemplate(key, "am", SAMPLE_PARAMS),
    })),
    messages: await listSmsMessages(50),
  })
}

export async function POST(request: Request) {
  const auth = await requireApiUser(request, ["admin"])
  if (auth.response) return auth.response

  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object" || Array.isArray(body)) return apiError("Invalid request body.")
  const payload = body as Record<string, unknown>
  const to = normalizePhone(typeof payload.to === "string" ? payload.to.trim() : "")
  if (!/^\+251(9|7)\d{8}$/.test(to)) return apiError("Enter an Ethiopian mobile number (09… or +2519… / +2517…).")
  const template = typeof payload.template === "string" && SMS_TEMPLATE_KEYS.includes(payload.template as SmsTemplateKey)
    ? (payload.template as SmsTemplateKey)
    : "otp"
  const lang = normalizeSmsLanguage(payload.lang)
  const sandbox = payload.sandbox !== false

  if (!sentdmConfigured()) return apiError("SENTDM_API_KEY is not configured on the server.", 503)

  const result = await sendTransactionalSms({
    to,
    template,
    lang,
    params: { ...SAMPLE_PARAMS, ...(payload.params && typeof payload.params === "object" ? (payload.params as Record<string, string>) : {}) },
    sandbox,
  })
  await createAudit(auth.user, "messaging.test_send", maskSmsPhone(to), {
    provider: "sentdm",
    template,
    lang,
    sandbox,
    delivered: result.delivered,
    status: result.status,
  })
  return NextResponse.json({ result })
}
