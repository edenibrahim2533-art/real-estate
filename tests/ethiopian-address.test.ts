import { describe, expect, it } from "vitest"
import {
  formatEthiopianAddress,
  formatEthiopianLocality,
  formatEthiopianPostalAddress,
  isCharteredCity,
  parseEthiopianAddress,
  parsePropertyLocation,
  regionDisplayName,
} from "@/lib/ethiopian-address"

const legacyLocation = { city: "Addis Ababa", subcity: "Bole", neighborhood: "Bole Atlas" }

describe("Ethiopian address validation", () => {
  it("normalises region names and requires woreda and kebele", () => {
    const missing = parseEthiopianAddress({ region: "addis ababa", zone: "ignored", woreda: "", kebele: "05" })
    expect(missing.ok).toBe(false)
    if (!missing.ok) expect(missing.code).toBe("woreda_required")

    const ok = parseEthiopianAddress({
      region: "addis ababa",
      zone: "ignored for chartered cities",
      woreda: "03",
      kebele: "05",
      houseNumber: "New",
    })
    expect(ok.ok).toBe(true)
    if (ok.ok) {
      expect(ok.address).toEqual({ region: "Addis Ababa", woreda: "03", kebele: "05", houseNumber: "New" })
    }
  })

  it("requires a zone for regional states but not for chartered cities", () => {
    expect(isCharteredCity("Dire Dawa")).toBe(true)
    expect(isCharteredCity("Oromia")).toBe(false)
    const noZone = parseEthiopianAddress({ region: "Oromia", woreda: "03", kebele: "05" })
    expect(noZone.ok).toBe(false)
    if (!noZone.ok) expect(noZone.code).toBe("zone_required")
    const zoned = parseEthiopianAddress({ region: "Oromia", zone: "East Shewa", woreda: "Adama 03", kebele: "05" })
    expect(zoned.ok).toBe(true)
    if (zoned.ok) expect(zoned.address.zone).toBe("East Shewa")
  })

  it("rejects unknown regions, bad house numbers and control characters", () => {
    const unknown = parseEthiopianAddress({ region: "Atlantis", woreda: "03", kebele: "05" })
    expect(unknown.ok).toBe(false)
    if (!unknown.ok) expect(unknown.code).toBe("region_required")

    const badHouse = parseEthiopianAddress({ region: "Addis Ababa", woreda: "03", kebele: "05", houseNumber: "A@B" })
    expect(badHouse.ok).toBe(false)
    if (!badHouse.ok) expect(badHouse.code).toBe("house_number_invalid")

    const control = parseEthiopianAddress({ region: "Addis Ababa", woreda: "03\u0001", kebele: "05" })
    expect(control.ok).toBe(false)
    if (!control.ok) expect(control.code).toBe("field_invalid")

    const tooLong = parseEthiopianAddress({ region: "Addis Ababa", woreda: "x".repeat(81), kebele: "05" })
    expect(tooLong.ok).toBe(false)
    if (!tooLong.ok) expect(tooLong.code).toBe("field_too_long")
  })

  it("parses full listing locations and keeps the optional street address", () => {
    const result = parsePropertyLocation({
      city: " Addis Ababa ",
      subcity: " Bole ",
      neighborhood: " Bole Atlas ",
      address: " Atlas Road ",
      region: "Addis Ababa",
      woreda: "03",
      kebele: "05",
    })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.location).toEqual({
        city: "Addis Ababa",
        subcity: "Bole",
        neighborhood: "Bole Atlas",
        address: "Atlas Road",
        region: "Addis Ababa",
        woreda: "03",
        kebele: "05",
      })
    }

    const missingCity = parsePropertyLocation({
      subcity: "Bole",
      neighborhood: "Bole Atlas",
      region: "Addis Ababa",
      woreda: "03",
      kebele: "05",
    })
    expect(missingCity.ok).toBe(false)
    if (!missingCity.ok) expect(missingCity.error).toBe("City, sub-city and neighbourhood are required.")
  })
})

describe("Ethiopian address formatting", () => {
  it("formats the locality and dedupes repeated parts", () => {
    expect(formatEthiopianLocality(legacyLocation)).toBe("Bole Atlas, Bole, Addis Ababa")
    expect(formatEthiopianLocality({ ...legacyLocation, subcity: "Bole Atlas" })).toBe("Bole Atlas, Addis Ababa")
    expect(formatEthiopianLocality({ ...legacyLocation, region: "Addis Ababa" })).toBe("Bole Atlas, Bole, Addis Ababa")
    expect(formatEthiopianLocality({ city: "Adama", subcity: "Franko", neighborhood: "Franko", region: "Oromia" })).toBe(
      "Franko, Adama, Oromia",
    )
  })

  it("formats the postal chain in Ethiopian order without doubling prefixes", () => {
    expect(
      formatEthiopianPostalAddress({
        ...legacyLocation,
        city: "Adama",
        region: "Oromia",
        zone: "East Shewa",
        woreda: "Woreda 03",
        kebele: "Kebele 05",
        houseNumber: "New",
      }),
    ).toBe("House No. New, Kebele 05, Woreda 03, East Shewa, Oromia")
  })

  it("builds a one-line address and stays safe for legacy rows", () => {
    expect(formatEthiopianAddress(legacyLocation)).toBe("Bole Atlas, Bole, Addis Ababa")
    expect(
      formatEthiopianAddress({
        ...legacyLocation,
        region: "Addis Ababa",
        woreda: "03",
        kebele: "05",
        houseNumber: "New",
      }),
    ).toBe("Bole Atlas, Bole, Addis Ababa · House No. New, Kebele 05, Woreda 03")
  })

  it("localises region names for the bilingual form", () => {
    expect(regionDisplayName("Oromia", "am")).toBe("ኦሮሚያ")
    expect(regionDisplayName("Addis Ababa", "en")).toBe("Addis Ababa")
    expect(regionDisplayName("Unknown", "en")).toBe("Unknown")
  })
})
