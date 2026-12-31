import { describe, expect, it } from "vitest"
import { distanceMeters, imageFingerprint, listingFingerprint, normalizeTitle } from "@/lib/listing-fingerprint"

describe("listing-fingerprint", () => {
  it("normalizes title by removing noise words", () => {
    expect(normalizeTitle("Modern 3 Bedroom Apartment in Bole")).toBe("apartment bedroom bole")
  })

  it("generates same fingerprint for identical listings", () => {
    const a = listingFingerprint({
      title: "Modern 3 Bedroom Apartment in Bole",
      neighborhood: "Bole",
      subcity: "Bole",
      areaSqm: 120,
      priceEtb: 8500000,
      images: ["/properties/bole/living-room.webp"],
    })
    const b = listingFingerprint({
      title: "Modern 3 Bedroom Apartment in Bole",
      neighborhood: "Bole",
      subcity: "Bole",
      areaSqm: 120,
      priceEtb: 8500000,
      images: ["/properties/bole/living-room.webp"],
    })
    expect(a).toBe(b)
  })

  it("generates different fingerprint for different price", () => {
    const a = listingFingerprint({
      title: "Modern 3 Bedroom Apartment in Bole",
      neighborhood: "Bole",
      areaSqm: 120,
      priceEtb: 8500000,
    })
    const b = listingFingerprint({
      title: "Modern 3 Bedroom Apartment in Bole",
      neighborhood: "Bole",
      areaSqm: 120,
      priceEtb: 9000000,
    })
    expect(a).not.toBe(b)
  })

  it("image fingerprint is independent of host and query", () => {
    const a = imageFingerprint(["https://example.com/images/photo.webp?v=1", "https://other.com/img/pic.jpg"])
    const b = imageFingerprint(["https://cdn.com/images/photo.webp", "https://another.com/img/pic.jpg?size=large"])
    expect(a).toBe(b)
  })

  it("distance between nearby points is small", () => {
    const d = distanceMeters({ lat: 9.0, lng: 38.7 }, { lat: 9.001, lng: 38.701 })
    expect(d).toBeLessThan(200)
  })

  it("distance between far points is large", () => {
    const d = distanceMeters({ lat: 9.0, lng: 38.7 }, { lat: 10.0, lng: 39.0 })
    expect(d).toBeGreaterThan(100000)
  })
})