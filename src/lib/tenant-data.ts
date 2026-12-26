import { IMG } from "@/lib/ee-data"

export const tenantLease = {
  id: "L-1043",
  propertyTitle: "2 Bedroom Apartment",
  unit: "Bole Apartment – Unit 302",
  location: "Bole, Addis Ababa",
  image: IMG.townhouse,
  monthlyRent: 35_000,
  deposit: 70_000,
  period: "Jun 01, 2026 – May 31, 2027",
  termProgress: 54,
  daysRemaining: 158,
  nextPayment: "Jan 05, 2027",
  landlord: "Ato Daniel Bekele",
  landlordResponse: "replies within a few hours",
  manager: "Abyssinia Realty",
  status: "Active",
  terms: [
    ["Monthly rent", "ETB 35,000 · due on the 5th"],
    ["Security deposit", "ETB 70,000 · held by EthioEstate"],
    ["Notice period", "60 days written notice"],
    ["Utilities", "Tenant pays electricity and water"],
    ["Repairs", "Landlord covers structural & major systems"],
    ["Renewal option", "12 months at market rate with 5% cap"],
  ],
}

export const tenantPayments = [
  { period: "Dec 2026", amount: 35_000, due: "Dec 05, 2026", status: "Paid", tone: "green" as const, receipt: "RCPT-2612-0184", method: "Telebirr" },
  { period: "Jan 2027", amount: 35_000, due: "Jan 05, 2027", status: "Due in 12 days", tone: "gold" as const, receipt: "—", method: "—" },
  { period: "Feb 2027", amount: 35_000, due: "Feb 05, 2027", status: "Upcoming", tone: "grey" as const, receipt: "—", method: "—" },
  { period: "Nov 2026", amount: 35_000, due: "Nov 05, 2026", status: "Paid", tone: "green" as const, receipt: "RCPT-2611-0150", method: "CBE Birr" },
  { period: "Oct 2026", amount: 35_000, due: "Oct 05, 2026", status: "Paid", tone: "green" as const, receipt: "RCPT-2610-0119", method: "Telebirr" },
]

export const tenantMarket = {
  area: "Bole, Addis Ababa",
  averageRent: 42_500,
  yourRent: 35_000,
  trend: [
    { month: "Jul", value: 38_000 },
    { month: "Aug", value: 39_200 },
    { month: "Sep", value: 40_100 },
    { month: "Oct", value: 41_000 },
    { month: "Nov", value: 41_800 },
    { month: "Dec", value: 42_500 },
  ],
  comparables: [
    { title: "2BR Apartment · Bole", rent: 45_000, area: 118, image: IMG.apartment, distance: "0.8 km" },
    { title: "2BR Apartment · Bole Atlas", rent: 48_000, area: 124, image: IMG.interior, distance: "1.2 km" },
    { title: "2BR Apartment · Bole Rwanda", rent: 40_000, area: 110, image: IMG.tower, distance: "1.9 km" },
  ],
}
