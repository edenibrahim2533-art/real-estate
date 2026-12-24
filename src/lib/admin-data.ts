import { IMG, etb, moderationQueue } from "@/lib/ee-data"

export const adminCustomers = [
  { name: "Daniel Bekele", email: "buyer@demo.com", phone: "+251 911 234 567", kind: "Buyer & tenant", leads: 6, viewings: 3, kyc: "Verified", joined: "Mar 2026", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Helina Desta", email: "helina.d@ethionet.et", phone: "+251 912 880 114", kind: "Buyer", leads: 3, viewings: 2, kyc: "Verified", joined: "Jun 2026", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Yonas Bekele", email: "yonas.b@ethionet.et", phone: "+251 913 402 778", kind: "Buyer", leads: 2, viewings: 1, kyc: "Pending", joined: "Sep 2026", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Meron Girma", email: "meron.g@ethionet.et", phone: "+251 914 330 219", kind: "Tenant", leads: 1, viewings: 2, kyc: "Verified", joined: "Jan 2026", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Abel Tesfaye", email: "abel.t@ethionet.et", phone: "+251 915 118 402", kind: "Buyer", leads: 4, viewings: 1, kyc: "Verified", joined: "Aug 2026", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Selam Ayele", email: "selam.a@ethionet.et", phone: "+251 916 004 990", kind: "Tenant", leads: 0, viewings: 0, kyc: "None", joined: "Dec 2026", avatar: IMG.avatarAgent, status: "Restricted" },
]

export const adminOwners = [
  { name: "Abebe Kebede", email: "owner@demo.com", properties: 7, verified: true, kyc: "Verified", agents: 3, joined: "Mar 2026", avatar: IMG.avatarOwner, status: "Active" },
  { name: "Meron Tadesse", email: "meron.t@ethionet.et", properties: 4, verified: true, kyc: "Verified", agents: 2, joined: "May 2026", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Sunrise Real Estate", email: "ops@sunriserealestate.et", properties: 12, verified: true, kyc: "Verified", agents: 5, joined: "Jan 2026", avatar: IMG.avatarOwner, status: "Active" },
  { name: "Ethio Homes PLC", email: "hello@ethiohomes.et", properties: 9, verified: true, kyc: "Verified", agents: 4, joined: "Feb 2026", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Tesfaye Girma", email: "tesfaye.g@ethionet.et", properties: 2, verified: false, kyc: "Pending", agents: 0, joined: "Nov 2026", avatar: IMG.avatarOwner, status: "Under review" },
]

export const adminAgents = [
  { name: "Mekdes Tesfaye", agency: "Abyssinia Realty", license: "RE-AG-1182", listings: 9, deals: 14, rating: "4.9", kyc: "Verified", avatar: IMG.avatarAgent, status: "Active" },
  { name: "Bereket Tadesse", agency: "Abyssinia Realty", license: "RE-AG-1204", listings: 6, deals: 11, rating: "4.8", kyc: "Verified", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Samuel Tadesse", agency: "Addis Prime Realty", license: "RE-AG-1157", listings: 8, deals: 8, rating: "4.7", kyc: "Verified", avatar: IMG.avatarCustomer, status: "Active" },
  { name: "Hana Belay", agency: "Independent Agent", license: "Pending", listings: 0, deals: 0, rating: "—", kyc: "Pending", avatar: IMG.avatarAgent, status: "Pending approval" },
  { name: "Mulugeta Tesfaye", agency: "Independent Agent", license: "Pending", listings: 0, deals: 0, rating: "—", kyc: "Pending", avatar: IMG.avatarOwner, status: "Pending approval" },
  { name: "Meri Solomon", agency: "Sheba Homes", license: "RE-AG-1231", listings: 5, deals: 9, rating: "4.8", kyc: "Verified", avatar: IMG.avatarAgent, status: "On leave" },
]

export const adminAgencies = [
  { name: "Abyssinia Realty", slug: "abyssinia-realty", plan: "Professional", agents: 8, listings: 28, city: "Addis Ababa", verified: true, rating: "4.8", status: "Active" },
  { name: "Addis Prime Realty", slug: "addis-prime-realty", plan: "Enterprise", agents: 14, listings: 46, city: "Addis Ababa", verified: true, rating: "4.9", status: "Active" },
  { name: "Sheba Homes", slug: "sheba-homes", plan: "Professional", agents: 6, listings: 21, city: "Addis Ababa", verified: true, rating: "4.7", status: "Active" },
  { name: "Skyline Properties", slug: "skyline-properties", plan: "Starter", agents: 3, listings: 11, city: "Addis Ababa", verified: true, rating: "4.6", status: "Active" },
  { name: "EthioBuild Developments", slug: "ethiobuild-developments", plan: "Enterprise", agents: 10, listings: 18, city: "Addis Ababa", verified: true, rating: "4.8", status: "Active" },
  { name: "Nile Properties", slug: "nile-properties", plan: "Starter", agents: 2, listings: 6, city: "Adama", verified: false, rating: "4.3", status: "Under review" },
]

export const adminDevelopers = [
  { name: "EthioBuild Development PLC", slug: "ethiobuild-developments", projects: 3, units: 360, delivered: 120, city: "Addis Ababa", verified: true, status: "Active" },
  { name: "Sheba Realty", slug: "sheba-developments", projects: 1, units: 180, delivered: 112, city: "Addis Ababa", verified: true, status: "Active" },
  { name: "Entoto Estates", slug: "entoto-estates", projects: 1, units: 40, delivered: 9, city: "Addis Ababa", verified: false, status: "Permit review" },
  { name: "Kazanchis Mixed-Use Partners", slug: "kazanchis-partners", projects: 1, units: 60, delivered: 60, city: "Addis Ababa", verified: true, status: "Completed" },
]

export const adminListings = [
  ...moderationQueue.map((row) => ({
    id: row.id,
    title: row.title,
    purpose: row.type,
    category: "Property",
    location: row.location,
    price: row.price,
    owner: row.owner,
    ownerKind: row.ownerKind,
    status: row.status,
    views: 0,
    image: row.image,
    submitted: row.submitted,
  })),
  { id: "EE-12540", title: "3 Bedroom Apartment", purpose: "Sale", category: "Apartment", location: "Bole, Addis Ababa", price: etb(18_500_000), owner: "Abebe Kebede", ownerKind: "Owner", status: "Published", views: 2840, image: IMG.apartment, submitted: "Dec 12, 2026" },
  { id: "EE-12536", title: "Penthouse Condo", purpose: "Sale", category: "Condo", location: "Bole Medhanealem", price: etb(36_000_000), owner: "Yohannes Bekele", ownerKind: "Developer", status: "Published", views: 1502, image: IMG.tower, submitted: "Dec 02, 2026" },
  { id: "EE-12529", title: "Office Floor, Kazanchis", purpose: "Rent", category: "Commercial", location: "Kazanchis, Addis Ababa", price: "ETB 480,000 /mo", owner: "Sunrise Real Estate", ownerKind: "Company", status: "Published", views: 388, image: IMG.office, submitted: "Nov 28, 2026" },
  { id: "EE-12512", title: "Residential Plot, Ayat", purpose: "Sale", category: "Land", location: "Ayat, Addis Ababa", price: etb(9_800_000), owner: "Abebe Kebede", ownerKind: "Owner", status: "Rejected", views: 0, image: IMG.land, submitted: "Nov 30, 2026" },
  { id: "EE-12498", title: "Garden Apartment", purpose: "Rent", category: "Apartment", location: "Old Airport, Addis Ababa", price: "ETB 55,000 /mo", owner: "Meron Tadesse", ownerKind: "Owner", status: "Paused", views: 388, image: IMG.interior, submitted: "Nov 24, 2026" },
]

export const adminKyc = [
  { name: "Tesfaye Girma", role: "Owner", doc: "National ID", idType: "national_id", number: "•••• 4821", submitted: "Dec 23, 2026", status: "Pending", avatar: IMG.avatarOwner },
  { name: "Hana Belay", role: "Agent", doc: "Passport", idType: "passport", number: "EP •••• 991", submitted: "Dec 23, 2026", status: "Pending", avatar: IMG.avatarAgent },
  { name: "Mulugeta Tesfaye", role: "Agent", doc: "National ID", idType: "national_id", number: "•••• 1170", submitted: "Dec 22, 2026", status: "Pending", avatar: IMG.avatarOwner },
  { name: "Yonas Bekele", role: "Buyer", doc: "Resident ID", idType: "resident_id", number: "•••• 3304", submitted: "Dec 20, 2026", status: "Verified", avatar: IMG.avatarCustomer },
  { name: "Nile Properties", role: "Agency", doc: "Business licence", idType: "business", number: "AA-BUS-8821", submitted: "Dec 18, 2026", status: "Under review", avatar: IMG.avatarAgent },
]

export const adminFunnel = [
  { label: "New Leads", value: 1286, width: 100 },
  { label: "Contacted", value: 842, width: 84 },
  { label: "Viewing Scheduled", value: 318, width: 66 },
  { label: "Offer Received", value: 148, width: 50 },
  { label: "Reserved", value: 126, width: 40 },
  { label: "Contracted (Won)", value: 87, width: 32 },
]

export const adminLeads = [
  { id: "L-7862", client: "Abel Tesfaye", property: "3 Bedroom Apartment · Bole", agent: "Samuel K.", stage: "Viewing", value: 18_000_000, updated: "Today, 11:05 AM", tone: "gold" as const },
  { id: "L-7861", client: "Meron Girma", property: "Luxury Villa · Ayat", agent: "Mekdes T.", stage: "Offer", value: 46_000_000, updated: "Today, 10:42 AM", tone: "green" as const },
  { id: "L-7858", client: "Yonas Bekele", property: "Penthouse Condo · Bole", agent: "Bereket T.", stage: "Contacted", value: 36_000_000, updated: "Today, 09:18 AM", tone: "grey" as const },
  { id: "L-7852", client: "Helina Desta", property: "Serviced Apartment · Sarbet", agent: "Meri S.", stage: "New", value: 38_000, updated: "Today, 08:50 AM", tone: "blue" as const },
  { id: "L-7849", client: "Samuel Haile", property: "G+2 Building · Gerji", agent: "Samuel K.", stage: "Contracted", value: 52_000_000, updated: "Dec 21, 2026", tone: "green" as const },
]

export const adminAppointments = [
  { id: "AP-4412", date: "Dec 24, 2026", time: "2:30 PM", property: "3 Bedroom Apartment · Bole", client: "Abel Tesfaye", agent: "Samuel K.", mode: "In-person", status: "Confirmed" },
  { id: "AP-4408", date: "Dec 24, 2026", time: "4:00 PM", property: "Luxury Villa · Ayat", client: "Meron Girma", agent: "Mekdes T.", mode: "In-person", status: "Pending" },
  { id: "AP-4403", date: "Dec 26, 2026", time: "11:00 AM", property: "Penthouse Condo · Bole", client: "Yonas Bekele", agent: "Bereket T.", mode: "Virtual tour", status: "Confirmed" },
  { id: "AP-4398", date: "Dec 27, 2026", time: "10:00 AM", property: "Serviced Apartment · Sarbet", client: "Helina Desta", agent: "Meri S.", mode: "In-person", status: "Confirmed" },
  { id: "AP-4390", date: "Dec 22, 2026", time: "4:00 PM", property: "Garden Apartment · Old Airport", client: "Hana Girma", agent: "Hanna M.", mode: "In-person", status: "Completed" },
]

export const adminOffers = [
  { ref: "OF-1057", title: "3BR Apartment", area: "Bole", client: "Mekdes T.", type: "Offer", amount: etb(19_000_000), status: "Under Review", tone: "gold" as const },
  { ref: "RS-1088", title: "Villa", area: "Ayat", client: "Abel K.", type: "Reservation", amount: etb(500_000), status: "Wallet Held", tone: "green" as const },
  { ref: "OF-1054", title: "Apartment", area: "CMC", client: "Helina D.", type: "Offer", amount: etb(12_500_000), status: "Negotiation", tone: "gold" as const },
  { ref: "RS-1086", title: "House", area: "Gerji", client: "Yonas B.", type: "Reservation", amount: etb(300_000), status: "Confirmed", tone: "green" as const },
  { ref: "OF-1048", title: "Penthouse Condo", area: "Bole", client: "Yonas B.", type: "Offer", amount: etb(35_000_000), status: "Counter Sent", tone: "blue" as const },
]

export const adminContracts = [
  { title: "Sale Agreement – RS-1088", meta: "Bole, Addis Ababa · OTP Verified · E-Signed", status: "Completed", tone: "green" as const, image: IMG.apartment, value: 18_500_000 },
  { title: "Lease Agreement – LA-633", meta: "Gerji, Addis Ababa · OTP Verified · E-Signed", status: "Pending", tone: "gold" as const, image: IMG.townhouse, value: 65_000 },
  { title: "Sale Agreement – RS-1086", meta: "Ayat, Addis Ababa · Awaiting signature", status: "Awaiting signature", tone: "blue" as const, image: IMG.villa, value: 45_000_000 },
  { title: "Lease Agreement – LA-628", meta: "Kazanchis, Addis Ababa · Payment pending", status: "Payment pending", tone: "gold" as const, image: IMG.office, value: 480_000 },
]

export const adminPaymentMethods = [
  { name: "Telebirr", amount: 4_860_000, status: "Successful" },
  { name: "CBE Birr", amount: 3_250_000, status: "Successful" },
  { name: "Chapa", amount: 1_780_000, status: "Successful" },
  { name: "SantimPay", amount: 940_000, status: "Pending" },
]

export const adminPayouts = [
  { ref: "TX-90881", party: "Abebe Kebede · Owner", desc: "Milestone payout · ET-PR-10492", method: "CBE Birr", amount: 3_700_000, direction: "Out", status: "Paid", date: "Dec 08, 2026" },
  { ref: "TX-90877", party: "Daniel Bekele · Buyer", desc: "Reservation deposit · RS-1088", method: "Telebirr", amount: 500_000, direction: "In", status: "Held", date: "Dec 22, 2026" },
  { ref: "TX-90870", party: "Mekdes Tesfaye · Agent", desc: "Commission payout · CM-5021", method: "Telebirr", amount: 96_000, direction: "Out", status: "Paid", date: "Dec 21, 2026" },
  { ref: "TX-90865", party: "Abyssinia Realty · Agency", desc: "Subscription · Dec 2026", method: "Chapa", amount: 4_990, direction: "In", status: "Paid", date: "Dec 01, 2026" },
]

export const adminCommissionSplit = [
  { label: "Owner (40%)", amount: 400_000, color: "#14523c" },
  { label: "Listing Agent (25%)", amount: 250_000, color: "#1f7a4d" },
  { label: "Buyer Agent (25%)", amount: 250_000, color: "#d6a441" },
  { label: "Platform (10%)", amount: 100_000, color: "#cfe3d7" },
]

export const adminCommissionPayouts = [
  { ref: "CM-5021", property: "3 Bedroom Villa · Sarbet", agent: "Mekdes T.", total: 480_000, share: 96_000, status: "In progress", date: "Dec 22, 2026", tone: "gold" as const },
  { ref: "CM-5018", property: "G+2 Building · Gerji", agent: "Samuel K.", total: 1_200_000, share: 240_000, status: "Paid", date: "Dec 18, 2026", tone: "green" as const },
  { ref: "CM-5014", property: "Garden Apartment · Old Airport", agent: "Hanna M.", total: 55_000, share: 27_500, status: "Paid", date: "Dec 06, 2026", tone: "green" as const },
]

export const adminReferrals = [
  { ref: "Ref-1042", by: "Hana Belay", property: "3BR Apartment · Bole", bonus: 72_000, status: "Pending", tone: "gold" as const },
  { ref: "Ref-1039", by: "Samuel K.", property: "Garden Apartment", bonus: 48_000, status: "Approved", tone: "green" as const },
  { ref: "Ref-1036", by: "Mulugeta T.", property: "Penthouse Condo", bonus: 96_000, status: "Paid", tone: "green" as const },
]

export const adminLeases = [
  { id: "L-1043", tenant: "Meron Bekele", property: "Bole Vista – Unit B-201", monthlyRent: 65_000, status: "Active", ends: "May 31, 2027", deposit: 130_000 },
  { id: "L-1039", tenant: "Abel Tesfaye", property: "Garden Apartment – Old Airport", monthlyRent: 55_000, status: "Active", ends: "Aug 31, 2027", deposit: 110_000 },
  { id: "L-1027", tenant: "Hanna Girma", property: "Sunrise Residence – Unit A-304", monthlyRent: 48_000, status: "Expiring soon", ends: "Feb 28, 2027", deposit: 96_000 },
  { id: "L-1022", tenant: "Yonas Bekele", property: "Bole Apartment – Unit 302", monthlyRent: 35_000, status: "Active", ends: "May 31, 2027", deposit: 70_000 },
]

export const adminMaintenanceTickets = [
  { id: "MT-427", issue: "Plumbing leak – Bole Apt #302", unit: "Bole Apartment – Unit 302", tenant: "Selam Bekele", priority: "High", tone: "red" as const, status: "In Progress", assignee: "Tekele Plumbing", updated: "Dec 23, 2026" },
  { id: "MT-426", issue: "Power issue – Gerji Villa", unit: "Gerji Villa", tenant: "Yonas B.", priority: "Medium", tone: "gold" as const, status: "Assigned", assignee: "Girmay Electrical", updated: "Dec 22, 2026" },
  { id: "MT-424", issue: "AC service – CMC Apt #5A", unit: "CMC Apt – Unit 5A", tenant: "Helina D.", priority: "Medium", tone: "gold" as const, status: "In Progress", assignee: "Cool Air Services", updated: "Dec 21, 2026" },
  { id: "MT-421", issue: "Paint touch-up – Ayat House", unit: "Ayat House", tenant: "Meron Bekele", priority: "Low", tone: "green" as const, status: "Resolved", assignee: "In-house", updated: "Dec 18, 2026" },
]

export const adminSubscriptionPlans = [
  { name: "Starter", price: 1990, subscribers: 412, revenue: 819_880 },
  { name: "Professional", price: 4990, subscribers: 168, revenue: 838_320 },
  { name: "Enterprise", price: 9990, subscribers: 24, revenue: 239_760 },
]

export const adminSubscribers = [
  { name: "Abyssinia Realty", plan: "Professional", since: "Feb 2026", next: "Jan 01, 2027", amount: 4990, status: "Active" },
  { name: "Addis Prime Realty", plan: "Enterprise", since: "Jan 2026", next: "Jan 01, 2027", amount: 9990, status: "Active" },
  { name: "Sheba Homes", plan: "Professional", since: "Apr 2026", next: "Jan 01, 2027", amount: 4990, status: "Active" },
  { name: "Skyline Properties", plan: "Starter", since: "Aug 2026", next: "Jan 01, 2027", amount: 1990, status: "Active" },
  { name: "Nile Properties", plan: "Starter", since: "Nov 2026", next: "—", amount: 1990, status: "Past due" },
]

export const adminAuditLogs = [
  { actor: "Eden Ibrahim", action: "Approved listing", target: "EE-12540 · 3 Bedroom Apartment", time: "Today, 11:20 AM" },
  { actor: "Eden Ibrahim", action: "Rejected listing", target: "EE-12512 · Residential Plot, Ayat", time: "Today, 10:55 AM" },
  { actor: "System", action: "Duplicate screening flagged", target: "EE-12470 vs EE-12540", time: "Today, 09:12 AM" },
  { actor: "Mesfin Alemu", action: "Verified KYC submission", target: "Yonas Bekele · Buyer", time: "Yesterday, 04:40 PM" },
  { actor: "System", action: "Payout released", target: "TX-90881 · Abebe Kebede", time: "Dec 08, 2026" },
]

export const adminRoles = [
  { role: "Super Admin", users: 2, scope: "Full access · settings · payouts" },
  { role: "Moderator", users: 6, scope: "Listings · KYC approvals" },
  { role: "Finance", users: 4, scope: "Payments · refunds · payouts" },
  { role: "Support", users: 12, scope: "Messages · tickets · read-only records" },
  { role: "Analyst", users: 5, scope: "Reports · exports" },
  { role: "Developer", users: 3, scope: "API keys · webhooks" },
  { role: "Auditor", users: 3, scope: "Read-only audit logs" },
]

export const adminReportCards = [
  ["Sales Report", "ETB 78.4M"],
  ["Rental Report", "ETB 12.6M"],
  ["Commission", "ETB 7.8M"],
  ["Lead Performance", "3,946"],
] as const
