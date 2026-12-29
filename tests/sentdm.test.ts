import { describe, expect, it } from "vitest"
import { computeSentSignature, verifySentWebhook } from "@/lib/sentdm"
import { SMS_TEMPLATE_KEYS, normalizeSmsLanguage, renderSmsTemplate } from "@/lib/sms-templates"
import { sentEventStatus } from "@/lib/sms-delivery"

const SECRET = `whsec_${Buffer.from("0123456789abcdef0123456789abcdef").toString("base64")}`

describe("Sent.dm webhook signature verification", () => {
  it("accepts a valid v1 signature over id.timestamp.rawBody", () => {
    const id = "msg_evt_1"
    const timestamp = String(Math.floor(Date.now() / 1000))
    const rawBody = JSON.stringify({ event: "message.delivered", data: { message_id: "m1" } })
    const signature = computeSentSignature(id, timestamp, rawBody, SECRET)
    expect(signature.startsWith("v1,")).toBe(true)
    expect(verifySentWebhook({ id, timestamp, signature, rawBody, secret: SECRET })).toEqual({ valid: true })
  })

  it("rejects a tampered body and a wrong secret", () => {
    const id = "msg_evt_2"
    const timestamp = String(Math.floor(Date.now() / 1000))
    const rawBody = '{"event":"message.delivered"}'
    const signature = computeSentSignature(id, timestamp, rawBody, SECRET)
    expect(verifySentWebhook({ id, timestamp, signature, rawBody: '{"event":"message.failed"}', secret: SECRET }).valid).toBe(false)
    const otherSecret = `whsec_${Buffer.from("ffffffffffffffffffffffffffffffff").toString("base64")}`
    expect(verifySentWebhook({ id, timestamp, signature, rawBody, secret: otherSecret }).valid).toBe(false)
  })

  it("rejects stale timestamps and missing headers", () => {
    const id = "msg_evt_3"
    const oldTimestamp = String(Math.floor(Date.now() / 1000) - 301)
    const rawBody = "{}"
    const signature = computeSentSignature(id, oldTimestamp, rawBody, SECRET)
    expect(verifySentWebhook({ id, timestamp: oldTimestamp, signature, rawBody, secret: SECRET })).toMatchObject({
      valid: false,
      reason: "timestamp outside tolerance window",
    })
    expect(verifySentWebhook({ id, timestamp: null, signature, rawBody, secret: SECRET }).valid).toBe(false)
  })

  it("accepts any matching token when multiple signatures are sent during rotation", () => {
    const id = "msg_evt_4"
    const timestamp = String(Math.floor(Date.now() / 1000))
    const rawBody = '{"event":"message.delivered"}'
    const valid = computeSentSignature(id, timestamp, rawBody, SECRET)
    const rotated = computeSentSignature(id, timestamp, rawBody, `whsec_${Buffer.from("11111111111111111111111111111111").toString("base64")}`)
    expect(verifySentWebhook({ id, timestamp, signature: `${rotated} ${valid}`, rawBody, secret: SECRET }).valid).toBe(true)
  })
})

describe("SMS templates", () => {
  it("renders English and Amharic variants for every template", () => {
    const params = {
      code: "123456",
      property: "Ayat Villa",
      date: "2027-01-05",
      slot: "10:30",
      title: "Unit A1",
      until: "2027-01-02 18:00",
      provider: "Chapa",
      amount: "25,000",
    }
    for (const key of SMS_TEMPLATE_KEYS) {
      const en = renderSmsTemplate(key, "en", params)
      const am = renderSmsTemplate(key, "am", params)
      expect(en.length).toBeGreaterThan(10)
      expect(am.length).toBeGreaterThan(10)
      expect(am).not.toBe(en)
      expect(/[\u1200-\u137F]/.test(am)).toBe(true)
      expect(en.includes("123456") || key !== "otp").toBe(true)
      expect(am.includes("123456") || key !== "otp").toBe(true)
    }
  })

  it("normalises language and maps Sent event names to statuses", () => {
    expect(normalizeSmsLanguage("am")).toBe("am")
    expect(normalizeSmsLanguage("fr")).toBe("en")
    expect(sentEventStatus("message.delivered")).toBe("delivered")
    expect(sentEventStatus("message.failed")).toBe("failed")
    expect(sentEventStatus("message.read")).toBe("read")
  })
})
