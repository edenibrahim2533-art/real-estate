export const etb = (value: number) => `ETB ${value.toLocaleString("en-US")}`

export const IMG = {
  hero: "/images/hero-skyline.png",
  apartment: "/images/apartment.png",
  villa: "/images/villa.png",
  interior: "/images/interior.png",
  tower: "/images/tower.png",
  townhouse: "/images/townhouse.png",
  land: "/images/land.png",
  office: "/images/office.png",
  maintenance: "/images/maintenance.png",
  avatarOwner: "/images/avatar-owner.png",
  avatarAgent: "/images/avatar-agent.png",
  avatarCustomer: "/images/avatar-customer.png",
}

export type ListingType = "Apartment" | "House" | "Villa" | "Commercial" | "Land"

export interface Listing {
  slug: string
  title: string
  type: ListingType
  purpose: "sale" | "rent"
  price: number
  priceUsd: number
  location: string
  neighborhood: string
  beds: number
  baths: number
  area: number
  image: string
  verified: boolean
  freshness: string
  tag?: string
  offPlan?: boolean
  agent: { name: string; avatar: string }
  lat: number
  lng: number
}

export const listings: Listing[] = [
  {
    slug: "3-bedroom-apartment-bole",
    title: "Modern 3 Bedroom Apartment in Bole",
    type: "Apartment",
    purpose: "sale",
    price: 8_500_000,
    priceUsd: 103_000,
    location: "Bole, Addis Ababa, Ethiopia",
    neighborhood: "Bole",
    beds: 3,
    baths: 2,
    area: 120,
    image: "/properties/bole/living-room.webp",
    verified: true,
    freshness: "Verified · 2 days ago",
    tag: "Featured",
    agent: { name: "Mekdes Tesfaye", avatar: IMG.avatarAgent },
    lat: 8.995,
    lng: 38.79,
  },
  {
    slug: "luxury-villa-ayat",
    title: "Luxury Villa in Ayat",
    type: "Villa",
    purpose: "sale",
    price: 46_000_000,
    priceUsd: 799_000,
    location: "Ayat, Addis Ababa",
    neighborhood: "Ayat",
    beds: 4,
    baths: 4,
    area: 320,
    image: IMG.villa,
    verified: true,
    freshness: "Fresh · 7 days ago",
    agent: { name: "Tsegay M.", avatar: IMG.avatarCustomer },
    lat: 9.05,
    lng: 38.85,
  },
  {
    slug: "modern-apartment-cmc",
    title: "Modern Apartment in CMC",
    type: "Apartment",
    purpose: "sale",
    price: 12_800_000,
    priceUsd: 222_000,
    location: "CMC, Addis Ababa",
    neighborhood: "CMC",
    beds: 2,
    baths: 2,
    area: 110,
    image: IMG.townhouse,
    verified: true,
    freshness: "Fresh · 4 days ago",
    agent: { name: "Meron K.", avatar: IMG.avatarAgent },
    lat: 9.032,
    lng: 38.82,
  },
  {
    slug: "family-house-gelan",
    title: "Family House in Gelan",
    type: "House",
    purpose: "sale",
    price: 28_500_000,
    priceUsd: 495_000,
    location: "Gelan, Addis Ababa",
    neighborhood: "Gelan",
    beds: 4,
    baths: 3,
    area: 260,
    image: IMG.villa,
    verified: true,
    freshness: "Fresh · 9 days ago",
    agent: { name: "Tsegay M.", avatar: IMG.avatarCustomer },
    lat: 8.99,
    lng: 38.88,
  },
  {
    slug: "ethiotower-residence-offplan",
    title: "EthioTower Residence (Off-Plan)",
    type: "Apartment",
    purpose: "sale",
    price: 9_800_000,
    priceUsd: 170_000,
    location: "CMC, Addis Ababa",
    neighborhood: "CMC",
    beds: 2,
    baths: 2,
    area: 118,
    image: IMG.tower,
    verified: true,
    freshness: "New project",
    offPlan: true,
    tag: "Off-Plan",
    agent: { name: "EthioBuild", avatar: IMG.avatarOwner },
    lat: 9.03,
    lng: 38.81,
  },
  {
    slug: "modern-apartment-gerji",
    title: "Modern Apartment in Gerji",
    type: "Apartment",
    purpose: "sale",
    price: 24_500_000,
    priceUsd: 425_000,
    location: "Gerji, Addis Ababa",
    neighborhood: "Gerji",
    beds: 3,
    baths: 2,
    area: 190,
    image: IMG.interior,
    verified: true,
    freshness: "Fresh · 10 days ago",
    agent: { name: "Meron K.", avatar: IMG.avatarAgent },
    lat: 9.017,
    lng: 38.815,
  },
  {
    slug: "commercial-shop-mexico",
    title: "Commercial Shop in Mexico",
    type: "Commercial",
    purpose: "rent",
    price: 320_000,
    priceUsd: 5_560,
    location: "Mexico, Addis Ababa",
    neighborhood: "Mexico",
    beds: 0,
    baths: 1,
    area: 140,
    image: IMG.office,
    verified: true,
    freshness: "Fresh · 6 days ago",
    agent: { name: "Selam A.", avatar: IMG.avatarAgent },
    lat: 9.006,
    lng: 38.755,
  },
  {
    slug: "land-plot-bishoftu",
    title: "Land Plot (500 m²) in Bishoftu",
    type: "Land",
    purpose: "sale",
    price: 6_800_000,
    priceUsd: 118_000,
    location: "Bishoftu, Oromia",
    neighborhood: "Bishoftu",
    beds: 0,
    baths: 0,
    area: 500,
    image: IMG.land,
    verified: true,
    freshness: "Fresh · 12 days ago",
    agent: { name: "Tsegay M.", avatar: IMG.avatarCustomer },
    lat: 8.751,
    lng: 38.98,
  },
  {
    slug: "2-bedroom-apartment-ayat",
    title: "2 Bedroom Apartment in Ayat",
    type: "Apartment",
    purpose: "sale",
    price: 9_800_000,
    priceUsd: 170_000,
    location: "Ayat, Addis Ababa",
    neighborhood: "Ayat",
    beds: 2,
    baths: 2,
    area: 98,
    image: IMG.apartment,
    verified: true,
    freshness: "Fresh · 5 days ago",
    agent: { name: "Selam A.", avatar: IMG.avatarAgent },
    lat: 9.047,
    lng: 38.848,
  },
  {
    slug: "modern-villa-kazanchis",
    title: "Modern Villa in Kazanchis",
    type: "Villa",
    purpose: "rent",
    price: 180_000,
    priceUsd: 3_130,
    location: "Kazanchis, Addis Ababa",
    neighborhood: "Kazanchis",
    beds: 5,
    baths: 4,
    area: 420,
    image: IMG.villa,
    verified: true,
    freshness: "Fresh · 2 days ago",
    agent: { name: "Meron K.", avatar: IMG.avatarAgent },
    lat: 9.012,
    lng: 38.765,
  },
  {
    slug: "apartment-yeka",
    title: "3 Bedroom Apartment in Yeka",
    type: "Apartment",
    purpose: "rent",
    price: 85_000,
    priceUsd: 1_480,
    location: "Yeka, Addis Ababa",
    neighborhood: "Yeka",
    beds: 3,
    baths: 2,
    area: 145,
    image: IMG.townhouse,
    verified: true,
    freshness: "Fresh · 8 days ago",
    agent: { name: "Selam A.", avatar: IMG.avatarAgent },
    lat: 9.04,
    lng: 38.83,
  },
  {
    slug: "office-space-kazanchis",
    title: "Office Space in Kazanchis",
    type: "Commercial",
    purpose: "rent",
    price: 250_000,
    priceUsd: 4_340,
    location: "Kazanchis, Addis Ababa",
    neighborhood: "Kazanchis",
    beds: 0,
    baths: 2,
    area: 310,
    image: IMG.office,
    verified: true,
    freshness: "Fresh · 11 days ago",
    agent: { name: "Meron K.", avatar: IMG.avatarAgent },
    lat: 9.014,
    lng: 38.768,
  },
]

export const mapPins = [
  { label: "ETB 28.5M", area: "Kazanchis", x: 27, y: 33 },
  { label: "ETB 19.2M", area: "Bole", x: 57, y: 36 },
  { label: "ETB 12.8M", area: "Merkato", x: 16, y: 52 },
  { label: "ETB 32.0M", area: "Yeka", x: 61, y: 53 },
  { label: "ETB 24.5M", area: "CMC", x: 27, y: 65 },
  { label: "ETB 18.9M", area: "Gerji", x: 57, y: 70 },
  { label: "ETB 9.8M", area: "Nifas Silk", x: 24, y: 82 },
]

export const featuredAgents = [
  { name: "Tigist Bekele", title: "Certified Real Estate Agent", rating: "4.9", reviews: 326, avatar: IMG.avatarAgent },
  { name: "Bereket Tadesse", title: "Property Consultant", rating: "4.8", reviews: 211, avatar: IMG.avatarCustomer },
  { name: "Meri Solomon", title: "Sales & Rental Expert", rating: "4.8", reviews: 189, avatar: IMG.avatarAgent },
]

export const trustItems = [
  { title: "Verified Properties", body: "Legally checked" },
  { title: "Trusted Agents", body: "Licensed & rated" },
  { title: "KYC & Carta", body: "Identity & title verified" },
  { title: "Secure Payments", body: "Telebirr, CBE & Chapa" },
  { title: "E-Contracts", body: "Digitally signed" },
  { title: "Commission Split", body: "Owner · Listing · Buyer · Platform" },
]

export interface Project {
  slug: string
  name: string
  location: string
  status: string
  priceFrom: number
  beds: string
  area: string
  image: string
  developer: string
  progress: number
  towers: number
  floors: number
  units: number
  description: string
}

export const projects: Project[] = [
  {
    slug: "ethiotower-residence",
    name: "EthioTower Residence",
    location: "Bole, Addis Ababa",
    status: "Off-Plan Project",
    priceFrom: 9_800_000,
    beds: "1 – 4 Beds",
    area: "52 – 210 m²",
    image: IMG.tower,
    developer: "EthioBuild Development PLC",
    progress: 42,
    towers: 3,
    floors: 18,
    units: 360,
    description:
      "EthioTower Residence is a modern residential development offering apartments, penthouses and lifestyle amenities, designed for comfortable living and high investment value in Bole, Addis Ababa.",
  },
  {
    slug: "sheba-heights",
    name: "Sheba Heights Residences",
    location: "Bole Rwanda, Addis Ababa",
    status: "Under Construction",
    priceFrom: 18_500_000,
    beds: "2 – 4 Beds",
    area: "96 – 240 m²",
    image: IMG.apartment,
    developer: "Sheba Realty",
    progress: 68,
    towers: 2,
    floors: 24,
    units: 180,
    description:
      "A 24-storey residential tower with a sky lounge, infinity pool and private park. Delivery in phases with a flexible 30/70 payment plan.",
  },
  {
    slug: "entoto-green-villas",
    name: "Entoto Green Villas",
    location: "Entoto, Addis Ababa",
    status: "Pre-Construction",
    priceFrom: 32_000_000,
    beds: "4 – 5 Beds",
    area: "280 – 420 m²",
    image: IMG.villa,
    developer: "Entoto Estates",
    progress: 12,
    towers: 0,
    floors: 2,
    units: 40,
    description:
      "Forty gated villas on the Entoto hillside with panoramic views, private gardens and solar-ready roofs.",
  },
]

export interface NotificationItem {
  title: string
  body: string
  time: string
  tone: "green" | "gold" | "blue" | "red"
  unread?: boolean
}

export const notifications: NotificationItem[] = [
  {
    title: "Viewing Confirmed",
    body: "Your viewing for 3 Bedroom Apartment is confirmed for Dec 24 at 2:30 PM.",
    time: "5 min ago",
    tone: "green",
    unread: true,
  },
  {
    title: "New Listings Match",
    body: '8 new properties match your saved search "Apartments in Bole".',
    time: "1 hour ago",
    tone: "gold",
    unread: true,
  },
  {
    title: "Agent Reply",
    body: "Meri Abebe replied to your inquiry about the Modern Villa.",
    time: "3 hours ago",
    tone: "green",
    unread: true,
  },
  {
    title: "Price Update",
    body: "A property in your favorites has a new price: ETB 19,500,000 → ETB 18,500,000.",
    time: "Yesterday",
    tone: "gold",
  },
]

export const viewings = [
  {
    day: "Thu",
    date: "Dec 24",
    time: "2:30 PM – 3:00 PM",
    title: "3 Bedroom Apartment",
    location: "Bole, Addis Ababa",
    agent: "Meri Abebe",
    status: "Confirmed",
    image: IMG.apartment,
  },
  {
    day: "Sat",
    date: "Dec 27",
    time: "11:00 AM – 11:30 AM",
    title: "Modern Villa",
    location: "Kazanchis, Addis Ababa",
    agent: "Tinase Demelash",
    status: "Pending",
    image: IMG.villa,
  },
]

export const savedSearches = [
  { name: "Apartments in Bole", meta: "Buy · 2–4 Beds · ETB 10M – 30M", updates: "12 new listings today", active: true },
  { name: "Houses for Rent", meta: "Rent · Addis Ababa · ETB 50K – 150K", updates: "5 new listings", active: true },
  { name: "Off-plan Projects", meta: "Buy · Under Construction", updates: "2 updates", active: false },
]

export const inquiries = [
  {
    title: "3 Bedroom Apartment",
    location: "Bole, Addis Ababa",
    status: "Replied",
    message: "Agent: The property is available. When would you like to view it?",
    time: "Today, 10:24 AM",
    image: IMG.interior,
  },
  {
    title: "Modern Villa",
    location: "Kazanchis, Addis Ababa",
    status: "Pending",
    message: "You: Is there parking and security?",
    time: "Yesterday, 4:18 PM",
    image: IMG.villa,
  },
  {
    title: "2 Bedroom Apartment",
    location: "Ayat, Addis Ababa",
    status: "Replied",
    message: "Agent: We can arrange a viewing this week.",
    time: "Dec 20, 2026",
    image: IMG.apartment,
  },
]

export const priceSeries = [
  { month: "Jul", value: 92_000 },
  { month: "Aug", value: 96_500 },
  { month: "Sep", value: 99_200 },
  { month: "Oct", value: 103_400 },
  { month: "Nov", value: 108_900 },
  { month: "Dec", value: 112_400 },
]

export const yieldSeries = [
  { month: "Jul", price: 9_200_000, yield: 7.9 },
  { month: "Aug", price: 11_800_000, yield: 8.1 },
  { month: "Sep", price: 13_400_000, yield: 8.2 },
  { month: "Oct", price: 15_100_000, yield: 8.4 },
  { month: "Nov", price: 17_200_000, yield: 8.5 },
  { month: "Dec", price: 19_200_000, yield: 8.6 },
]

export const leadConversionSeries = [
  { label: "Nov 22", leads: 18, conversions: 6 },
  { label: "Nov 27", leads: 34, conversions: 12 },
  { label: "Dec 2", leads: 28, conversions: 10 },
  { label: "Dec 7", leads: 46, conversions: 15 },
  { label: "Dec 12", leads: 38, conversions: 14 },
  { label: "Dec 17", leads: 55, conversions: 21 },
  { label: "Dec 22", leads: 62, conversions: 24 },
]

export const tenants = [
  { name: "Abebe Kebede", unit: "Bole Apartment – Unit 201", rent: "ETB 35,000 / month", status: "Active", avatar: IMG.avatarOwner },
  { name: "Selam Tesfaye", unit: "Bole Apartment – Unit 302", rent: "ETB 40,000 / month", status: "Active", avatar: IMG.avatarAgent },
  { name: "Meki Alemu", unit: "CMC Apartment – Unit 105", rent: "ETB 28,000 / month", status: "Active", avatar: IMG.avatarCustomer },
]

export const maintenanceRequests = [
  { title: "Water Leakage", unit: "Bole Apartment – Unit 302", id: "#MR-2045 · Dec 23, 2026", status: "In Progress", image: IMG.maintenance },
  { title: "Electrical Issue", unit: "Bole Apartment – Unit 302", id: "#MR-2042 · Dec 20, 2026", status: "Resolved", image: IMG.interior },
  { title: "AC Not Working", unit: "Bole Apartment – Unit 302", id: "#MR-2038 · Dec 15, 2026", status: "Closed", image: IMG.apartment },
]

export const moderationQueue = [
  {
    id: "EE-12548",
    title: "3 Bedroom Apartment",
    type: "Sale",
    location: "Bole, Addis Ababa",
    price: "ETB 18,500,000",
    owner: "Abebe Kebede",
    ownerKind: "Owner",
    avatar: IMG.avatarOwner,
    verified: ["KYC", "Carta"],
    submitted: "Dec 22, 2026 · 10:24 AM",
    status: "Pending",
    image: IMG.apartment,
  },
  {
    id: "EE-12547",
    title: "Luxury Villa",
    type: "Sale",
    location: "Gelan, Addis Ababa",
    price: "ETB 45,000,000",
    owner: "Ethio Homes PLC",
    ownerKind: "Company",
    avatar: IMG.avatarOwner,
    verified: ["KYC", "Carta"],
    submitted: "Dec 22, 2026 · 09:41 AM",
    status: "Pending",
    image: IMG.villa,
  },
  {
    id: "EE-12546",
    title: "Modern Apartment",
    type: "Rent",
    location: "CMC, Addis Ababa",
    price: "ETB 75,000 /mo",
    owner: "Hana Mengesha",
    ownerKind: "Agent",
    avatar: IMG.avatarAgent,
    verified: ["KYC"],
    submitted: "Dec 21, 2026 · 05:30 PM",
    status: "Pending",
    image: IMG.townhouse,
  },
  {
    id: "EE-12545",
    title: "Commercial Shop",
    type: "Rent",
    location: "Mexico, Addis Ababa",
    price: "ETB 320,000 /mo",
    owner: "Nile Properties",
    ownerKind: "Company",
    avatar: IMG.avatarOwner,
    verified: ["KYC", "Carta"],
    submitted: "Dec 21, 2026 · 03:18 PM",
    status: "Pending",
    image: IMG.office,
  },
  {
    id: "EE-12544",
    title: "Land Plot (500 m²)",
    type: "Sale",
    location: "Bishoftu",
    price: "ETB 6,800,000",
    owner: "Tesfaye Girma",
    ownerKind: "Owner",
    avatar: IMG.avatarCustomer,
    verified: ["KYC", "Carta"],
    submitted: "Dec 21, 2026 · 11:07 AM",
    status: "Pending",
    image: IMG.land,
  },
]
