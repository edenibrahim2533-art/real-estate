import { IMG, etb, listings } from "@/lib/ee-data"

export const agentApplications = [
  { name: "Mulugeta Tesfaye", role: "Independent Agent", applied: "Applied 2 hours ago", status: "Pending Review", avatar: IMG.avatarOwner },
  { name: "Hana Belay", role: "Independent Agent", applied: "Applied 5 hours ago", status: "Pending Review", avatar: IMG.avatarAgent },
  { name: "Dejene Worku", role: "Freelance Agent", applied: "Applied 1 day ago", status: "Verify & Approve", avatar: IMG.avatarCustomer },
  { name: "Selamawit Fikru", role: "Independent Agent", applied: "Applied 2 days ago", status: "Pending Review", avatar: IMG.avatarAgent },
]

export const agentOwnerApprovals = [
  { title: "Bole Apartment", applicant: "Hana Belay", tags: ["For Sale", "Owner Approval"], image: IMG.apartment },
  { title: "Ayat Villa", applicant: "Mulugeta T.", tags: ["For Rent", "Pending"], image: IMG.villa },
  { title: "Kazanchis Office Floor", applicant: "Dejene W.", tags: ["For Rent", "Owner Approval"], image: IMG.office },
]

export const agentCollaborations = [
  { title: "Cross-Company Deal", parties: "EthioHomes ↔ Skyline Properties", property: "3 Bedroom Apartment · Bole", status: "Active", tone: "green" as const, image: IMG.townhouse },
  { title: "Co-Listing Agreement", parties: "Addis Prime Realty ↔ Sheba Homes", property: "Luxury Villa · Ayat", status: "Negotiating split", tone: "gold" as const, image: IMG.villa },
  { title: "Referral Partner", parties: "Independent · Mekdes T.", property: "Penthouse Condo · Bole Medhanealem", status: "Closed", tone: "grey" as const, image: IMG.tower },
]

export const agentDispatchSteps = [
  { label: "New Lead", time: "10:24 AM", done: true },
  { label: "Dispatching", time: "10:26 AM", done: true },
  { label: "Assigned", time: "10:27 AM", done: true },
  { label: "On-site", time: "11:05 AM", active: true },
  { label: "Completed", time: "—", done: false },
]

export const agentAvailability = [
  { name: "Samuel Kebede", distance: "2.3 km · Bole", status: "Available", avatar: IMG.avatarCustomer, tone: "green" as const },
  { name: "Lidiya Tadesse", distance: "3.1 km · CMC", status: "Available", avatar: IMG.avatarAgent, tone: "green" as const },
  { name: "Bereket Assefa", distance: "4.5 km · Yeka", status: "On Viewing", avatar: IMG.avatarOwner, tone: "gold" as const },
  { name: "Ruth Mengistu", distance: "6.2 km · Bisrate", status: "Available", avatar: IMG.avatarAgent, tone: "green" as const },
  { name: "Yonas Alemu", distance: "7.8 km · Kazanchis", status: "Busy", avatar: IMG.avatarCustomer, tone: "grey" as const },
]

export const agentLead = {
  ref: "L-7862",
  name: "Abel Tesfaye",
  type: "Buyer · Verified",
  phone: "+251 912 345 678",
  email: "abel.t@ethionet.et",
  preference: "Buy",
  budget: 18_000_000,
  location: "Bole, Addis Ababa",
  avatar: IMG.avatarCustomer,
  status: "Active",
}

export const agentTimeline = [
  { title: "Lead Created", time: "Today, 10:24 AM" },
  { title: "Agent Assigned (Samuel K.)", time: "Today, 10:27 AM" },
  { title: "GPS Check-in (On-site)", time: "Today, 11:05 AM", highlight: true },
  { title: "Follow-up Scheduled", time: "Tomorrow, 2:00 PM" },
]

export const agentCrmLeads = [
  { id: "L-7862", client: "Abel Tesfaye", property: "3 Bedroom Apartment · Bole", stage: "Viewing", value: 18_000_000, next: "Tomorrow, 2:00 PM", tone: "gold" as const },
  { id: "L-7857", client: "Meron Girma", property: "Luxury Villa · Ayat", stage: "Offer", value: 46_000_000, next: "Today, 5:00 PM", tone: "green" as const },
  { id: "L-7849", client: "Yonas Bekele", property: "Penthouse Condo · Bole", stage: "Contacted", value: 36_000_000, next: "Dec 26", tone: "grey" as const },
  { id: "L-7841", client: "Helina Desta", property: "Serviced Apartment · Sarbet", stage: "New", value: 38_000, next: "Today", tone: "blue" as const },
  { id: "L-7833", client: "Samuel Haile", property: "G+2 Building · Gerji", stage: "Won", value: 52_000_000, next: "Closed Dec 21", tone: "green" as const },
]

export const agentViewings = [
  { id: "V-301", date: "Dec 24, 2026", time: "2:30 PM", property: "3 Bedroom Apartment · Bole", client: "Abel Tesfaye", mode: "In-person", status: "Confirmed" },
  { id: "V-299", date: "Dec 26, 2026", time: "11:00 AM", property: "Luxury Villa · Ayat", client: "Meron Girma", mode: "In-person", status: "Pending" },
  { id: "V-296", date: "Dec 29, 2026", time: "10:00 AM", property: "Penthouse Condo · Bole", client: "Yonas Bekele", mode: "Virtual tour", status: "Confirmed" },
  { id: "V-291", date: "Dec 22, 2026", time: "4:00 PM", property: "Garden Apartment · Old Airport", client: "Helina Desta", mode: "In-person", status: "Completed" },
]

export const agentOffers = [
  { ref: "OF-1057", property: "3 Bedroom Apartment · Bole", client: "Mekdes T.", amount: 19_000_000, status: "Under Review", tone: "gold" as const, validUntil: "Dec 27, 2026" },
  { ref: "OF-1054", property: "Luxury Villa · Ayat", client: "Helina D.", amount: 45_000_000, status: "Negotiation", tone: "gold" as const, validUntil: "Dec 29, 2026" },
  { ref: "OF-1048", property: "Penthouse Condo · Bole", client: "Yonas B.", amount: 35_000_000, status: "Counter Sent", tone: "blue" as const, validUntil: "Dec 30, 2026" },
  { ref: "OF-1041", property: "G+2 Building · Gerji", client: "Samuel H.", amount: 52_000_000, status: "Accepted", tone: "green" as const, validUntil: "Closed" },
]

export const agentListings = listings.slice(0, 5).map((listing, index) => ({
  ...listing,
  status: index === 4 ? "Pending Review" : "Published",
  views: [2840, 1960, 1420, 980, 640][index] ?? 420,
  inquiries: [42, 28, 19, 11, 6][index] ?? 4,
}))

export const agentReferrals = [
  { ref: "Ref-1042", by: "Hana Belay", amount: "ETB 72,000", status: "Pending", tone: "gold" as const },
  { ref: "Ref-1039", by: "Samuel K.", amount: "ETB 48,000", status: "Approved", tone: "green" as const },
  { ref: "Ref-1036", by: "Mulugeta T.", amount: "ETB 96,000", status: "Paid", tone: "green" as const },
  { ref: "Ref-1031", by: "Lidiya T.", amount: "ETB 60,000", status: "Paid", tone: "green" as const },
]

export const agentCommissionSteps = [
  { label: "Reservation", pct: "10%", amount: 48_000, done: true, active: false },
  { label: "Contract", pct: "30%", amount: 144_000, done: true, active: true },
  { label: "Handover", pct: "40%", amount: 192_000, done: false, active: false },
  { label: "Final Settlement", pct: "20%", amount: 96_000, done: false, active: false },
]

export const agentCommissionDistribution = [
  { label: "Owner", amount: 192_000, pct: "40%" },
  { label: "Listing Agent", amount: 96_000, pct: "20%" },
  { label: "Buyer Agent", amount: 96_000, pct: "20%" },
  { label: "Platform (EthioEstate)", amount: 96_000, pct: "20%" },
]

export const agentCommissions = [
  { ref: "CM-5021", property: "3 Bedroom Villa · Sarbet", total: 480_000, share: 96_000, milestone: "Contract", status: "In progress", date: "Dec 22, 2026" },
  { ref: "CM-5018", property: "G+2 Building · Gerji", total: 1_200_000, share: 240_000, milestone: "Final settlement", status: "Paid", date: "Dec 18, 2026" },
  { ref: "CM-5014", property: "Garden Apartment · Old Airport", total: 55_000, share: 27_500, milestone: "Handover", status: "Paid", date: "Dec 06, 2026" },
]

export const agentLeases = [
  { id: "APT-204 – 2BR Apartment", location: "Bole, Addis Ababa", rent: "ETB 45,000 / month", due: "Next Due: Jan 05, 2027", image: IMG.apartment, status: "Active" },
  { id: "VIL-01 – Villa", location: "Ayat, Addis Ababa", rent: "ETB 120,000 / month", due: "Next Due: Jan 10, 2027", image: IMG.villa, status: "Active" },
  { id: "OFF-301 – Office Space", location: "Kazanchis, Addis Ababa", rent: "ETB 85,000 / month", due: "Expires: Feb 28, 2027", image: IMG.office, status: "Expiring Soon" },
]

export const agentSchedule = [
  { date: "Dec 05, 2026", amount: 45_000, status: "Paid", tone: "green" as const },
  { date: "Jan 05, 2027", amount: 45_000, status: "Due in 14 days", tone: "gold" as const },
  { date: "Feb 05, 2027", amount: 45_000, status: "Upcoming", tone: "grey" as const },
  { date: "Mar 05, 2027", amount: 45_000, status: "Upcoming", tone: "grey" as const },
]

export const agentPlans = [
  { name: "Starter", price: 1990, audience: "For individual agents", features: ["Up to 10 listings", "50 lead credits / month", "Standard visibility", "Basic reports"], current: false, cta: "Choose Plan" },
  { name: "Professional", price: 4990, audience: "For growing agencies", features: ["Up to 50 listings", "200 lead credits / month", "Featured boost (5 properties)", "Advanced reports & analytics", "Priority support"], current: true, cta: "Current Plan" },
  { name: "Enterprise", price: 9990, audience: "For large agencies", features: ["Unlimited listings", "500+ lead credits / month", "Featured boosts (20 properties)", "Team & role management", "Custom reports & API access"], current: false, cta: "Contact Sales" },
]

export const agentBoosts = [
  { name: "Featured Listing", detail: "Top placement for 7 days", price: "ETB 5,000" },
  { name: "Highlight Listing", detail: "Stand out in search results", price: "ETB 3,000" },
  { name: "Urgent Badge", detail: "Attract immediate inquiries", price: "ETB 1,500" },
]

export const agentCreditLedger = [
  { date: "Dec 22, 2026", reason: "Unlocked lead · L-7862", credits: -1, balance: 350 },
  { date: "Dec 20, 2026", reason: "Monthly plan allocation", credits: 200, balance: 351 },
  { date: "Dec 18, 2026", reason: "Premium inquiry · Penthouse Condo", credits: -5, balance: 151 },
  { date: "Dec 15, 2026", reason: "Referral bonus · Ref-1039", credits: 25, balance: 156 },
  { date: "Dec 01, 2026", reason: "Monthly plan allocation", credits: 200, balance: 131 },
]

export const agentReportCards = [
  ["Leads", "342", "+24%"],
  ["Inquiries", "114", "+37%"],
  ["Listings Views", "18,460", "+62%"],
  ["Conversions", "21", "+40%"],
] as const

export const agentTopProperties = [
  { title: "3 Bedroom Apartment – Bole", price: etb(18_500_000), views: 2840, inquiries: 42, image: IMG.apartment },
  { title: "Luxury Villa – Gelan", price: etb(45_000_000), views: 1960, inquiries: 28, image: IMG.villa },
  { title: "Office Space – Kazanchis", price: etb(28_000_000), views: 1420, inquiries: 19, image: IMG.office },
]
