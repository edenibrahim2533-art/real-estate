import { describe, expect, it } from "vitest"
import { AUDIT_GENESIS_HASH, auditHash } from "@/lib/audit-chain"
import { distanceMeters, imageFingerprint, listingFingerprint, normalizeTitle } from "@/lib/listing-fingerprint"
import { rateLimit, resetRateLimits } from "@/lib/rate-limit"

const base = {
  prevHash: AUDIT_GENESIS_HASH,
  id: "al-1",
  actorId: "u-admin",
  actorName: "Admin",
  action: "listing.approved",
  target: "Villa in Ayat",
  detail: { propertyId: "p-1" },
  createdAt: "2026-12-26T00:00:00.000Z",
}

describe("audit hash chain", () => {
  it("is deterministic for identical input", () => {
    expect(auditHash(base)).toBe(auditHash({ ...base }))
  })

  it("changes when the previous hash or any field changes", () => {
    const digest = auditHash(base)
    expect(auditHash({ ...base, prevHash: "OTHER" })).not.toBe(digest)
    expect(auditHash({ ...base, action: "listing.rejected" })).not.toBe(digest)
    expect(auditHash({ ...base, detail: { propertyId: "p-2" } })).not.toBe(digest)
  })

  it("produces a 64-character hex digest", () => {
    expect(auditHash(base)).toMatch(/^[a-f0-9]{64}$/)
  })

  it("ignores object key order in detail (jsonb key reordering)", () => {
    expect(auditHash({ ...base, detail: { b: 1, a: { y: 2, x: 3 } } })).toBe(
      auditHash({ ...base, detail: { a: { x: 3, y: 2 }, b: 1 } }),
    )
  })
})

describe("listing fingerprint and duplicate signals", () => {
  it("normalises titles by dropping noise words and sorting", () => {
    expect(normalizeTitle("Luxury 3 Bedroom Apartment for Sale in Bole")).toBe("apartment bedroom bole")
  })

  it("is stable across field order and different image hosts", () => {
    const a = listingFingerprint({ title: "3 Bedroom Apartment", subcity: "Bole", neighborhood: "Bole", areaSqm: 120, priceEtb: 12_000_000, images: ["https://cdn.one/a.jpg", "https://cdn.two/b.jpg"] })
    const b = listingFingerprint({ title: "3 bedroom apartment", subcity: "bole", neighborhood: "Bole", areaSqm: 120, priceEtb: 12_000_000, images: ["https://other.two/b.jpg?sig=1", "https://other.one/a.jpg"] })
    expect(a).toBe(b)
    expect(a).toHaveLength(32)
  })

  it("hashes image file names independent of host and query string", () => {
    expect(imageFingerprint(["https://a.com/x.jpg?w=1", "https://b.com/Y.JPG"])).toBe(imageFingerprint(["https://c.com/y.jpg", "https://d.com/x.jpg"]))
    expect(imageFingerprint([])).toBe("")
  })

  it("computes distances in metres", () => {
    const metres = distanceMeters({ lat: 9.0192, lng: 38.7896 }, { lat: 9.0192, lng: 38.7896 })
    expect(metres).toBeLessThan(1)
    const near = distanceMeters({ lat: 9.0192, lng: 38.7896 }, { lat: 9.02, lng: 38.7896 })
    expect(near).toBeGreaterThan(50)
    expect(near).toBeLessThan(120)
  })
})

describe("rate limiter", () => {
  it("allows requests up to the limit then blocks until the window resets", () => {
    resetRateLimits()
    const now = 1_000_000
    expect(rateLimit("k", 2, 60_000, now).ok).toBe(true)
    expect(rateLimit("k", 2, 60_000, now).ok).toBe(true)
    const blocked = rateLimit("k", 2, 60_000, now)
    expect(blocked.ok).toBe(false)
    expect(blocked.retryAfterSec).toBeGreaterThan(0)
    expect(rateLimit("k", 2, 60_000, now + 60_001).ok).toBe(true)
  })
})
