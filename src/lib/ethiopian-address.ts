/**
 * Structured Ethiopian address support for listings.
 *
 * Ethiopian addresses run region (or chartered city) → zone → woreda → kebele →
 * house number. Addis Ababa and Dire Dawa are chartered cities, so they have
 * sub-cities and woredas but no zone. Field names stay English-canonical so the
 * stored JSONB stays stable regardless of the UI language.
 */

export const ETHIOPIAN_REGIONS = [
  "Addis Ababa",
  "Afar",
  "Amhara",
  "Benishangul-Gumuz",
  "Central Ethiopia",
  "Dire Dawa",
  "Gambela",
  "Harari",
  "Oromia",
  "Sidama",
  "Somali",
  "South Ethiopia",
  "South West Ethiopia",
  "Tigray",
] as const

export type EthiopianRegion = (typeof ETHIOPIAN_REGIONS)[number]
export type EthiopianLanguage = "en" | "am"

export const CHARTERED_CITIES: readonly EthiopianRegion[] = ["Addis Ababa", "Dire Dawa"]

export const ETHIOPIAN_REGION_LABELS: Record<EthiopianRegion, Record<EthiopianLanguage, string>> = {
  "Addis Ababa": { en: "Addis Ababa", am: "አዲስ አበባ" },
  Afar: { en: "Afar", am: "አፋር" },
  Amhara: { en: "Amhara", am: "አማራ" },
  "Benishangul-Gumuz": { en: "Benishangul-Gumuz", am: "ቤንሻንጉል ጉሙዝ" },
  "Central Ethiopia": { en: "Central Ethiopia", am: "ማዕከላዊ ኢትዮጵያ" },
  "Dire Dawa": { en: "Dire Dawa", am: "ድሬ ዳዋ" },
  Gambela: { en: "Gambela", am: "ጋምቤላ" },
  Harari: { en: "Harari", am: "ሐረሪ" },
  Oromia: { en: "Oromia", am: "ኦሮሚያ" },
  Sidama: { en: "Sidama", am: "ሲዳማ" },
  Somali: { en: "Somali", am: "ሶማሌ" },
  "South Ethiopia": { en: "South Ethiopia", am: "ደቡብ ኢትዮጵያ" },
  "South West Ethiopia": { en: "South West Ethiopia", am: "ደቡብ ምዕራብ ኢትዮጵያ" },
  Tigray: { en: "Tigray", am: "ትግራይ" },
}

export const ADDIS_ABABA_SUBCITIES: ReadonlyArray<{ en: string; am: string }> = [
  { en: "Addis Ketema", am: "አዲስ ከተማ" },
  { en: "Akaki Kality", am: "አካቂ ቃሊቲ" },
  { en: "Arada", am: "አራዳ" },
  { en: "Bole", am: "ቦሌ" },
  { en: "Gullele", am: "ጉለሌ" },
  { en: "Kirkos", am: "ቂርቆስ" },
  { en: "Kolfe Keranio", am: "ኮልፌ ቀራንዮ" },
  { en: "Lemi Kura", am: "ለሚ ኩራ" },
  { en: "Lideta", am: "ልደታ" },
  { en: "Nifas Silk-Lafto", am: "ንፋስ ስልክ-ላፍቶ" },
  { en: "Yeka", am: "የካ" },
]

export interface PropertyAddressFields {
  region?: string
  zone?: string
  woreda?: string
  kebele?: string
  houseNumber?: string
}

export interface EthiopianAddressLocation extends PropertyAddressFields {
  city: string
  subcity: string
  neighborhood: string
  address?: string
}

export type EthiopianAddressErrorCode =
  | "region_required"
  | "zone_required"
  | "woreda_required"
  | "kebele_required"
  | "house_number_invalid"
  | "field_too_long"
  | "field_invalid"

export type EthiopianAddressPayload = Required<Pick<PropertyAddressFields, "region" | "woreda" | "kebele">> &
  PropertyAddressFields

export interface EthiopianAddressResult {
  ok: boolean
  address?: EthiopianAddressPayload
  code?: EthiopianAddressErrorCode
  error?: string
}

export interface PropertyLocationResult {
  ok: boolean
  location?: EthiopianAddressLocation
  code?: EthiopianAddressErrorCode | "location_invalid" | "locality_required"
  error?: string
}

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/
const HOUSE_NUMBER_PATTERN = /^[\p{L}\p{N}\s\-/#.()]{1,40}$/u

function readText(value: unknown, maxLength: number) {
  if (typeof value !== "string") return { value: "", tooLong: false, invalid: false }
  const trimmed = value.trim()
  return {
    value: trimmed,
    tooLong: trimmed.length > maxLength,
    invalid: CONTROL_CHARS.test(trimmed),
  }
}

export function normalizeRegion(value: unknown): EthiopianRegion | undefined {
  if (typeof value !== "string") return undefined
  const needle = value.trim().toLowerCase()
  if (!needle) return undefined
  return ETHIOPIAN_REGIONS.find((region) => region.toLowerCase() === needle)
}

export function isCharteredCity(region: unknown): boolean {
  const canonical = normalizeRegion(region)
  return canonical !== undefined && CHARTERED_CITIES.includes(canonical)
}

export function regionDisplayName(region: string, language: EthiopianLanguage = "en"): string {
  const canonical = normalizeRegion(region)
  return canonical ? ETHIOPIAN_REGION_LABELS[canonical][language] : region
}

export function parseEthiopianAddress(input: unknown): EthiopianAddressResult {
  const source = input && typeof input === "object" && !Array.isArray(input) ? (input as Record<string, unknown>) : {}

  const region = normalizeRegion(source.region)
  if (!region) {
    return { ok: false, code: "region_required", error: "Select a region or chartered city in Ethiopia." }
  }

  const zone = readText(source.zone, 80)
  const woreda = readText(source.woreda, 80)
  const kebele = readText(source.kebele, 80)
  const houseNumber = readText(source.houseNumber, 40)

  if ([zone, woreda, kebele, houseNumber].some((field) => field.tooLong)) {
    return { ok: false, code: "field_too_long", error: "Address fields must be 80 characters or fewer." }
  }
  if ([zone, woreda, kebele, houseNumber].some((field) => field.invalid)) {
    return { ok: false, code: "field_invalid", error: "Address fields contain invalid characters." }
  }

  const chartered = CHARTERED_CITIES.includes(region)
  if (!chartered && !zone.value) {
    return { ok: false, code: "zone_required", error: "Enter the zone for this regional state." }
  }
  if (!woreda.value) {
    return { ok: false, code: "woreda_required", error: "Enter the woreda." }
  }
  if (!kebele.value) {
    return { ok: false, code: "kebele_required", error: "Enter the kebele." }
  }
  if (houseNumber.value && !HOUSE_NUMBER_PATTERN.test(houseNumber.value)) {
    return { ok: false, code: "house_number_invalid", error: "Enter a valid house number." }
  }

  return {
    ok: true,
    address: {
      region,
      ...(chartered || !zone.value ? {} : { zone: zone.value }),
      woreda: woreda.value,
      kebele: kebele.value,
      ...(houseNumber.value ? { houseNumber: houseNumber.value } : {}),
    },
  }
}

/** Validates a full listing location payload (locality, street and Ethiopian address fields). */
export function parsePropertyLocation(input: unknown): PropertyLocationResult {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, code: "location_invalid", error: "Enter a valid location." }
  }
  const source = input as Record<string, unknown>

  const city = readText(source.city, 120)
  const subcity = readText(source.subcity, 120)
  const neighborhood = readText(source.neighborhood, 120)
  const address = readText(source.address, 200)

  if (!city.value || !subcity.value || !neighborhood.value) {
    return { ok: false, code: "locality_required", error: "City, sub-city and neighbourhood are required." }
  }
  if ([city, subcity, neighborhood, address].some((field) => field.tooLong)) {
    return { ok: false, code: "field_too_long", error: "Address fields are too long." }
  }
  if ([city, subcity, neighborhood, address].some((field) => field.invalid)) {
    return { ok: false, code: "field_invalid", error: "Address fields contain invalid characters." }
  }

  const ethiopian = parseEthiopianAddress(source)
  if (!ethiopian.ok || !ethiopian.address) {
    return { ok: false, code: ethiopian.code, error: ethiopian.error }
  }

  return {
    ok: true,
    location: {
      city: city.value,
      subcity: subcity.value,
      neighborhood: neighborhood.value,
      ...(address.value ? { address: address.value } : {}),
      ...ethiopian.address,
    },
  }
}

function uniqueParts(parts: Array<string | undefined>): string[] {
  const seen = new Set<string>()
  const result: string[] = []
  for (const part of parts) {
    const value = part?.trim()
    if (!value) continue
    const key = value.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    result.push(value)
  }
  return result
}

function withNumberPrefix(prefix: string, value: string): string {
  const trimmed = value.trim()
  return trimmed.toLowerCase().startsWith(prefix.toLowerCase()) ? trimmed : `${prefix} ${trimmed}`
}

/** Locality line used on cards and headings: neighbourhood, sub-city, city, region. */
export function formatEthiopianLocality(location: Partial<EthiopianAddressLocation>): string {
  const city = location.city?.trim()
  const region = location.region?.trim()
  const showRegion = region && region.toLowerCase() !== (city ?? "").toLowerCase() ? region : undefined
  return uniqueParts([location.neighborhood, location.subcity, city, showRegion]).join(", ")
}

/** Postal chain in Ethiopian order: house number, kebele, woreda, zone, region. */
export function formatEthiopianPostalAddress(location: Partial<EthiopianAddressLocation>): string {
  return uniqueParts([
    location.houseNumber ? withNumberPrefix("House No.", location.houseNumber) : undefined,
    location.kebele ? withNumberPrefix("Kebele", location.kebele) : undefined,
    location.woreda ? withNumberPrefix("Woreda", location.woreda) : undefined,
    location.zone,
    location.region,
  ]).join(", ")
}

/** One-line address combining the locality and the Ethiopian postal chain. */
export function formatEthiopianAddress(location: Partial<EthiopianAddressLocation>): string {
  const locality = formatEthiopianLocality(location)
  const postal = uniqueParts([
    location.houseNumber ? withNumberPrefix("House No.", location.houseNumber) : undefined,
    location.kebele ? withNumberPrefix("Kebele", location.kebele) : undefined,
    location.woreda ? withNumberPrefix("Woreda", location.woreda) : undefined,
    location.zone,
  ]).join(", ")
  return uniqueParts([locality, postal]).join(" · ")
}
