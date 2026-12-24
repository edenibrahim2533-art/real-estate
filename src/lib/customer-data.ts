import { IMG, etb } from "@/lib/ee-data"

export const customerFavorites = [
  { slug: "luxury-villa-ayat", title: "4 Bedroom House", location: "Lebu, Addis Ababa", price: etb(28_500_000), image: IMG.villa },
  { slug: "3-bedroom-apartment-bole", title: "2 Bedroom Apartment", location: "Bole, Addis Ababa", price: etb(15_800_000), image: IMG.apartment },
  { slug: "modern-apartment-gerji", title: "Luxury Villa", location: "Gerji, Addis Ababa", price: etb(48_000_000), image: IMG.interior },
  { slug: "ethiotower-residence-offplan", title: "Off-plan Apartment", location: "Ayat, Addis Ababa", price: "From ETB 9,500,000", image: IMG.tower },
]

export const customerSavedSearches = [
  { name: "Apartments in Bole", meta: "Buy · 2–4 Beds · ETB 10M – 30M", updates: "12 new listings today", active: true },
  { name: "Houses for Rent", meta: "Rent · Addis Ababa · ETB 50K – 150K", updates: "5 new listings", active: true },
  { name: "Off-plan Projects", meta: "Buy · Under Construction", updates: "2 updates", active: false },
]

export const customerLeads = [
  { id: "LD-1056", property: "3BR Apartment (Bole)", status: "Interested", tone: "green" as const, next: "Dec 24, 2026", agent: "Mekdes T.", budget: 18_000_000 },
  { id: "LD-1049", property: "Villa (Gerji)", status: "Follow-up", tone: "gold" as const, next: "Dec 26, 2026", agent: "Bereket T.", budget: 46_000_000 },
  { id: "LD-1042", property: "Off-plan Unit (Ayat)", status: "Qualified", tone: "green" as const, next: "Dec 27, 2026", agent: "Meri S.", budget: 12_000_000 },
  { id: "LD-1037", property: "Serviced Apartment (Sarbet)", status: "New", tone: "blue" as const, next: "Dec 28, 2026", agent: "Mekdes T.", budget: 40_000 },
  { id: "LD-1031", property: "Garden Apartment (Old Airport)", status: "Viewing booked", tone: "gold" as const, next: "Dec 29, 2026", agent: "Hanna M.", budget: 55_000 },
  { id: "LD-1024", property: "Penthouse Condo (Bole)", status: "Interested", tone: "green" as const, next: "Dec 30, 2026", agent: "Bereket T.", budget: 36_000_000 },
]

export const customerViewings = [
  {
    id: "V-301",
    date: "Tue, Dec 29, 2026",
    time: "10:00 AM – 11:00 AM",
    title: "3 Bedroom Apartment",
    location: "Bole, Addis Ababa",
    agent: "Mekdes T.",
    agentAvatar: IMG.avatarAgent,
    mode: "In-person" as const,
    status: "Confirmed",
  },
  {
    id: "V-296",
    date: "Wed, Dec 31, 2026",
    time: "2:00 PM – 2:30 PM",
    title: "Luxury Apartment",
    location: "Kazanchis, Addis Ababa",
    agent: "Bereket T.",
    agentAvatar: IMG.avatarCustomer,
    mode: "Virtual tour" as const,
    status: "Confirmed",
  },
  {
    id: "V-291",
    date: "Sat, Jan 03, 2027",
    time: "11:00 AM – 11:45 AM",
    title: "Luxury Villa",
    location: "Gerji, Addis Ababa",
    agent: "Meri S.",
    agentAvatar: IMG.avatarAgent,
    mode: "In-person" as const,
    status: "Pending",
  },
]

export const customerOffer = {
  title: "Luxury Apartment",
  location: "Kazanchis, Addis Ababa",
  image: IMG.interior,
  yourOffer: 34_000_000,
  sellerCounter: 36_500_000,
  status: "In Negotiation",
  validUntil: "Dec 28, 2026",
  steps: ["Offer", "Counter", "Discussion", "Agreement"],
}

export const customerReservations = [
  { ref: "RS-1088", property: "Sunrise Residence – Unit A-504", agent: "Mekdes T.", deposit: 500_000, status: "Confirmed", date: "Dec 18, 2026" },
  { ref: "RS-1071", property: "EthioTower Residence – 2BR", agent: "Meri S.", deposit: 250_000, status: "Awaiting agreement", date: "Dec 20, 2026" },
]

export const customerTransactions = [
  { label: "Reservation – Unit A-504", amount: 500_000, status: "Confirmed", tone: "green" as const, date: "Dec 18, 2026", method: "Telebirr" },
  { label: "Offer Deposit – Bole Apt.", amount: 1_000_000, status: "Paid", tone: "green" as const, date: "Dec 10, 2026", method: "CBE Birr" },
  { label: "Commission Payment", amount: 120_000, status: "Completed", tone: "blue" as const, date: "Nov 28, 2026", method: "Chapa" },
  { label: "Reservation – EthioTower 2BR", amount: 250_000, status: "Paid", tone: "green" as const, date: "Nov 20, 2026", method: "Telebirr" },
]

export const customerReviews = [
  { property: "Bole Skyline Residence", rating: 5, text: "Great location, professional agent and smooth process.", date: "Nov 2026", image: IMG.apartment },
  { property: "Luxury Villa – Gerji", rating: 4, text: "Beautiful home and a very patient agent during the viewing.", date: "Oct 2026", image: IMG.villa },
  { property: "Serviced Apartment – Sarbet", rating: 5, text: "Exactly as listed. Check-in and paperwork were easy.", date: "Sep 2026", image: IMG.interior },
]

export const customerMessagesPreview = [
  { name: "Mekdes T.", role: "Agent", preview: "The owner is open to a counter offer…", time: "10:24 AM", unread: 2, avatar: IMG.avatarAgent },
  { name: "Sunrise Real Estate", role: "Owner", preview: "Viewing confirmed for Dec 29, 10:00 AM.", time: "Yesterday", unread: 0, avatar: IMG.avatarOwner },
]
