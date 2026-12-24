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

export interface TenantRequest {
  id: string
  code: string
  title: string
  unit: string
  submitted: string
  status: "In Progress" | "Resolved" | "Closed" | "Acknowledged"
  priority: "High" | "Medium" | "Low"
  image: string
  description: string
  assignee: string
  timeline: Array<{ label: string; time: string; state: "done" | "active" | "pending" }>
}

export const tenantRequests: TenantRequest[] = [
  {
    id: "MR-2045",
    code: "#MR-2045",
    title: "Water Leakage",
    unit: "Bole Apartment – Unit 302",
    submitted: "Dec 23, 2026 · 10:24 AM",
    status: "In Progress",
    priority: "High",
    image: IMG.maintenance,
    description: "Water is leaking from the kitchen sink and needs urgent repair.",
    assignee: "Tekele Plumbing · dispatched 11:10 AM",
    timeline: [
      { label: "Submitted", time: "Dec 23, 10:24 AM", state: "done" },
      { label: "Acknowledged", time: "Dec 23, 11:10 AM", state: "done" },
      { label: "In Progress", time: "Technician assigned", state: "active" },
      { label: "Resolved", time: "Awaiting confirmation", state: "pending" },
    ],
  },
  {
    id: "MR-2042",
    code: "#MR-2042",
    title: "Electrical Issue",
    unit: "Bole Apartment – Unit 302",
    submitted: "Dec 20, 2026 · 08:40 AM",
    status: "Resolved",
    priority: "Medium",
    image: IMG.interior,
    description: "Bedroom socket stopped working after a power cut.",
    assignee: "Girmay Electrical · completed Dec 21",
    timeline: [
      { label: "Submitted", time: "Dec 20, 08:40 AM", state: "done" },
      { label: "Acknowledged", time: "Dec 20, 09:15 AM", state: "done" },
      { label: "In Progress", time: "Technician on site", state: "done" },
      { label: "Resolved", time: "Confirmed by tenant", state: "done" },
    ],
  },
  {
    id: "MR-2038",
    code: "#MR-2038",
    title: "AC Not Working",
    unit: "Bole Apartment – Unit 302",
    submitted: "Dec 15, 2026 · 06:02 PM",
    status: "Closed",
    priority: "Low",
    image: IMG.apartment,
    description: "Living-room air conditioner was not cooling during a power test.",
    assignee: "Cool Air Services · closed Dec 17",
    timeline: [
      { label: "Submitted", time: "Dec 15, 06:02 PM", state: "done" },
      { label: "Acknowledged", time: "Dec 15, 06:30 PM", state: "done" },
      { label: "In Progress", time: "Filter cleaned", state: "done" },
      { label: "Resolved", time: "Closed Dec 17", state: "done" },
    ],
  },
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
