import { IMG } from "@/lib/ee-data"

export type OwnerListingStatus = "Published" | "Pending Review" | "Action Required" | "Draft" | "Rejected"

export interface OwnerProperty {
  id: string
  title: string
  location: string
  district: string
  listingType: "Sale" | "Rent" | "Off-plan"
  category: string
  price: string
  priceValue: number
  status: OwnerListingStatus
  freshness: string
  next: string
  progress: number
  tone: "green" | "gold" | "red" | "grey"
  image: string
  beds: number
  baths: number
  area: number
  views: number
  inquiries: number
  description: string
  cartaStatus: "Verified" | "In Review" | "Missing" | "Invalid"
  publicSlug?: string
  submitted: string
  updated: string
  reviewerNote?: string
  duplicateOf?: string
  agent: string
}

export const ownerProperties: OwnerProperty[] = [
  {
    id: "ET-PR-10492",
    title: "3 Bedroom Apartment",
    location: "Bole, Addis Ababa",
    district: "Bole",
    listingType: "Sale",
    category: "Apartment",
    price: "ETB 18,500,000",
    priceValue: 18_500_000,
    status: "Published",
    freshness: "Updated 3 days ago",
    next: "Next update in 11 days",
    progress: 78,
    tone: "green",
    image: IMG.apartment,
    beds: 3,
    baths: 2,
    area: 135,
    views: 2840,
    inquiries: 42,
    description:
      "Bright three-bedroom apartment near Edna Mall with an open living area, covered parking, elevator and 24/7 security. Title deed and owner identity are fully verified.",
    cartaStatus: "Verified",
    publicSlug: "3-bedroom-apartment-bole",
    submitted: "Dec 10, 2026",
    updated: "Dec 21, 2026",
    agent: "Mekdes Tadesse",
  },
  {
    id: "ET-PR-10377",
    title: "Luxury Villa",
    location: "Ayat, Addis Ababa",
    district: "Ayat",
    listingType: "Rent",
    category: "Villa",
    price: "ETB 95,000 / month",
    priceValue: 95_000,
    status: "Pending Review",
    freshness: "Updated 20 days ago",
    next: "Next update in 10 days",
    progress: 46,
    tone: "gold",
    image: IMG.villa,
    beds: 5,
    baths: 4,
    area: 420,
    views: 640,
    inquiries: 11,
    description:
      "Furnished five-bedroom villa with a landscaped garden, standby generator and staff quarters in a gated Ayat compound.",
    cartaStatus: "In Review",
    submitted: "Dec 19, 2026",
    updated: "Dec 19, 2026",
    agent: "Samuel Tadesse",
  },
  {
    id: "ET-PR-10501",
    title: "3 Bedroom Apartment",
    location: "Bole, Addis Ababa",
    district: "Bole",
    listingType: "Sale",
    category: "Apartment",
    price: "ETB 18,400,000",
    priceValue: 18_400_000,
    status: "Action Required",
    freshness: "No update for 34 days",
    next: "Needs proof-of-life",
    progress: 8,
    tone: "red",
    image: IMG.townhouse,
    beds: 3,
    baths: 2,
    area: 132,
    views: 12,
    inquiries: 1,
    description:
      "Three-bedroom apartment in Bole with similar photos to ET-PR-10492. Listing is paused until the duplicate and proof-of-life checks are resolved.",
    cartaStatus: "Verified",
    submitted: "Nov 14, 2026",
    updated: "Nov 20, 2026",
    duplicateOf: "ET-PR-10492",
    reviewerNote:
      "This listing may duplicate ET-PR-10492 (similar title, location, price and photos). Confirm the ownership documents or update the photos to continue.",
    agent: "Mekdes Tadesse",
  },
  {
    id: "ET-PR-10488",
    title: "Penthouse Condo",
    location: "Bole Medhanealem, Addis Ababa",
    district: "Bole",
    listingType: "Sale",
    category: "Condo",
    price: "ETB 36,000,000",
    priceValue: 36_000_000,
    status: "Published",
    freshness: "Updated 2 days ago",
    next: "Next update in 12 days",
    progress: 92,
    tone: "green",
    image: IMG.tower,
    beds: 3,
    baths: 3,
    area: 260,
    views: 1502,
    inquiries: 19,
    description:
      "Two-storey penthouse with a private plunge pool, premium appliances and two parking bays. 40/60 payment plan available.",
    cartaStatus: "Verified",
    publicSlug: "modern-apartment-gerji",
    submitted: "Dec 02, 2026",
    updated: "Dec 22, 2026",
    agent: "Hanna Mengesha",
  },
  {
    id: "ET-PR-10470",
    title: "Garden Apartment",
    location: "Old Airport, Addis Ababa",
    district: "Nifas Silk-Lafto",
    listingType: "Rent",
    category: "Apartment",
    price: "ETB 55,000 / month",
    priceValue: 55_000,
    status: "Published",
    freshness: "Updated 18 days ago",
    next: "Next update in 4 days",
    progress: 62,
    tone: "gold",
    image: IMG.interior,
    beds: 2,
    baths: 2,
    area: 105,
    views: 388,
    inquiries: 7,
    description:
      "Ground-floor garden apartment with a private patio, recently renovated kitchen and two parking spaces.",
    cartaStatus: "Verified",
    publicSlug: "serviced-apartment-sarbet",
    submitted: "Nov 28, 2026",
    updated: "Dec 06, 2026",
    agent: "Samuel Tadesse",
  },
  {
    id: "ET-PR-10465",
    title: "G+2 Apartment Building",
    location: "Gerji, Addis Ababa",
    district: "Yeka",
    listingType: "Sale",
    category: "Apartment",
    price: "ETB 52,000,000",
    priceValue: 52_000_000,
    status: "Draft",
    freshness: "Draft created 6 days ago",
    next: "Complete media & documents",
    progress: 20,
    tone: "grey",
    image: IMG.office,
    beds: 12,
    baths: 8,
    area: 720,
    views: 0,
    inquiries: 0,
    description:
      "Income-generating G+2 building with six two-bedroom units, parking, water tank and generator. Draft awaiting media upload and title deed.",
    cartaStatus: "Missing",
    submitted: "—",
    updated: "Dec 18, 2026",
    agent: "—",
  },
  {
    id: "ET-PR-10441",
    title: "Residential Plot in Ayat",
    location: "Ayat, Addis Ababa",
    district: "Ayat",
    listingType: "Sale",
    category: "Land",
    price: "ETB 9,800,000",
    priceValue: 9_800_000,
    status: "Rejected",
    freshness: "Rejected 15 days ago",
    next: "Carta copy unclear",
    progress: 0,
    tone: "red",
    image: IMG.land,
    beds: 0,
    baths: 0,
    area: 500,
    views: 0,
    inquiries: 0,
    description:
      "500 sqm residential plot in Ayat with an access road. Re-submit with a legible scanned copy of the carta.",
    cartaStatus: "Invalid",
    submitted: "Nov 30, 2026",
    updated: "Dec 09, 2026",
    reviewerNote:
      "The uploaded carta scan is unreadable. Please upload a clear copy of pages 1–3 and confirm the plot number matches the deed.",
    agent: "—",
  },
]

export function findOwnerProperty(id: string) {
  return ownerProperties.find((property) => property.id.toLowerCase() === id.toLowerCase())
}

export const ownerPropertyTabs: Array<{ label: string; status?: OwnerListingStatus; count: number }> = [
  { label: "All", count: ownerProperties.length },
  { label: "Published", status: "Published", count: ownerProperties.filter((p) => p.status === "Published").length },
  { label: "Pending Review", status: "Pending Review", count: ownerProperties.filter((p) => p.status === "Pending Review").length },
  { label: "Action Required", status: "Action Required", count: ownerProperties.filter((p) => p.status === "Action Required").length },
  { label: "Drafts", status: "Draft", count: ownerProperties.filter((p) => p.status === "Draft").length },
  { label: "Rejected", status: "Rejected", count: ownerProperties.filter((p) => p.status === "Rejected").length },
]

export interface OwnerAgent {
  name: string
  role: string
  listings: number
  activeListings: number
  avatar: string
  status: "Active" | "Invited" | "Suspended"
  permissions: string[]
  lastActive: string
}

export const ownerAgents: OwnerAgent[] = [
  {
    name: "Mekdes Tadesse",
    role: "Independent Agent",
    listings: 4,
    activeListings: 3,
    avatar: IMG.avatarAgent,
    status: "Active",
    permissions: ["Manage listings", "Respond to inquiries", "Schedule viewings"],
    lastActive: "Today, 09:14 AM",
  },
  {
    name: "Samuel Tadesse",
    role: "Addis Prime Realty",
    listings: 3,
    activeListings: 2,
    avatar: IMG.avatarCustomer,
    status: "Active",
    permissions: ["Manage listings", "Respond to inquiries", "Schedule viewings", "View payouts"],
    lastActive: "Yesterday, 4:40 PM",
  },
  {
    name: "Hanna Mengesha",
    role: "Property Consultant",
    listings: 2,
    activeListings: 1,
    avatar: IMG.avatarAgent,
    status: "Invited",
    permissions: ["Respond to inquiries"],
    lastActive: "Invitation sent Dec 22, 2026",
  },
]

export const ownerTransactions = [
  { date: "Dec 22, 2026", desc: "Reservation – Unit A-304", method: "Telebirr", amount: 250_000, status: "Success" },
  { date: "Dec 15, 2026", desc: "Rent – Dec 2026", method: "CBE Birr", amount: 65_000, status: "Paid" },
  { date: "Dec 08, 2026", desc: "Sale deposit – ET-PR-10492", method: "Chapa", amount: 1_850_000, status: "Paid" },
  { date: "Nov 30, 2026", desc: "Commission Payout", method: "Chapa", amount: 540_000, status: "Paid" },
  { date: "Nov 05, 2026", desc: "Deposit – Lease #L-1043", method: "Telebirr", amount: 130_000, status: "Paid" },
]

export const ownerPaymentMethods = [
  { name: "Telebirr", desc: "Pay with Telebirr · Instant · No fee", active: true },
  { name: "CBE Birr", desc: "Commercial Bank of Ethiopia · Secure · Instant", active: false },
  { name: "Chapa", desc: "Pay online (Card/Wallet) · Fast · Secure", active: false },
  { name: "SantimPay", desc: "Local payment gateway · Instant · Reliable", active: false },
]

export const ownerPayoutMilestones = [
  { label: "Reservation", pct: "Reservation", amount: "ETB 250,000", state: "Paid", done: true, active: false },
  { label: "Contract Signing", pct: "20%", amount: "ETB 3,700,000", state: "Paid", done: true, active: false },
  { label: "Construction", pct: "40%", amount: "ETB 7,400,000", state: "In Progress", done: true, active: true },
  { label: "Handover", pct: "30%", amount: "ETB 5,550,000", state: "Pending", done: false, active: false },
  { label: "Final Settlement", pct: "10%", amount: "ETB 1,850,000", state: "Pending", done: false, active: false },
]

export const ownerPayouts = [
  { ref: "PO-2041", property: "ET-PR-10492 · 3 Bedroom Apartment", milestone: "Contract signing", amount: 3_700_000, status: "Paid", date: "Dec 08, 2026", method: "CBE Birr" },
  { ref: "PO-2039", property: "ET-PR-10488 · Penthouse Condo", milestone: "Reservation", amount: 250_000, status: "Released", date: "Dec 02, 2026", method: "Telebirr" },
  { ref: "PO-2036", property: "ET-PR-10470 · Garden Apartment", milestone: "Monthly rent", amount: 65_000, status: "Paid", date: "Dec 05, 2026", method: "CBE Birr" },
  { ref: "PO-2044", property: "ET-PR-10492 · 3 Bedroom Apartment", milestone: "Construction", amount: 7_400_000, status: "Scheduled", date: "Jan 15, 2027", method: "Bank transfer" },
]

export const ownerLeases = [
  {
    id: "L-1043",
    tenant: "Meron Bekele",
    property: "Bole Vista – Unit B-201",
    period: "Jun 01, 2026 – May 31, 2027",
    monthlyRent: 65_000,
    deposit: 130_000,
    status: "Active",
    renewalDue: "160 days (May 31, 2027)",
  },
  {
    id: "L-1039",
    tenant: "Abel Tesfaye",
    property: "Garden Apartment – Old Airport",
    period: "Sep 01, 2026 – Aug 31, 2027",
    monthlyRent: 55_000,
    deposit: 110_000,
    status: "Active",
    renewalDue: "251 days (Aug 31, 2027)",
  },
  {
    id: "L-1027",
    tenant: "Hanna Girma",
    property: "Sunrise Residence – Unit A-304",
    period: "Mar 01, 2026 – Feb 28, 2027",
    monthlyRent: 48_000,
    deposit: 96_000,
    status: "Expiring Soon",
    renewalDue: "66 days (Feb 28, 2027)",
  },
]

export const ownerRentalSchedule = [
  { period: "Dec 2026", amount: 65_000, due: "Dec 05, 2026", status: "Paid" },
  { period: "Jan 2027", amount: 65_000, due: "Jan 05, 2027", status: "Upcoming" },
  { period: "Feb 2027", amount: 65_000, due: "Feb 05, 2027", status: "Scheduled" },
  { period: "Mar 2027", amount: 65_000, due: "Mar 05, 2027", status: "Scheduled" },
]

export const ownerOffer = {
  property: "3 Bedroom Apartment",
  location: "Bole, Addis Ababa",
  buyer: "Daniel Bekele",
  buyerOffer: 17_800_000,
  counterOffer: 18_200_000,
  validUntil: "Dec 27, 2026",
}

export const ownerVerification = [
  { label: "KYC Verification", detail: "Identity, business and address verification", status: "Verified", tone: "green" as const, progress: 100 },
  { label: "Carta (Title Deed) Verification", detail: "Property ownership and title validation", status: "In Review", tone: "gold" as const, progress: 80 },
  { label: "Bank Account Verification", detail: "Payout account · CBE •••• 4821", status: "Verified", tone: "green" as const, progress: 100 },
  { label: "Proof of Address", detail: "Utility bill · Bole sub-city", status: "Verified", tone: "green" as const, progress: 100 },
]

export const ownerSecurityLog = [
  { label: "Last Backup", value: "Dec 23, 2026 at 02:30 AM", ok: true },
  { label: "Auto Backup", value: "Daily (02:00 AM)", ok: true },
  { label: "Two-Factor Authentication (MFA)", value: "Enabled · SMS OTP", ok: true },
  { label: "Login Activity", value: "3 new logins (this week)", ok: true },
  { label: "Data Security", value: "Encrypted & protected", ok: true },
]
