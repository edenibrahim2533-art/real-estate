export interface PropertyLocation {
  city: string
  subcity: string
  neighborhood: string
  address?: string
}

export interface PropertyAgent {
  id: string
  name: string
  agency: string
  phone: string
  email: string
}

export interface Property {
  id: string
  title: string
  description: string
  purpose: "sale" | "rent"
  propertyType: "house" | "apartment" | "condo" | "land" | "commercial" | "villa"
  status: "published" | "pending_review" | "sold" | "rented" | "rejected"
  priceEtb: number
  priceUsd?: number
  location: PropertyLocation
  bedrooms: number
  bathrooms: number
  areaSqm: number
  yearBuilt?: number
  images: string[]
  amenities: string[]
  featured: boolean
  cartaVerified: boolean
  cartaId?: string
  viewsCount: number
  createdAt: string
  updatedAt: string
  ownerId: string
  agent: PropertyAgent
}

export interface Inquiry {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  message: string
  status: "new" | "contacted" | "appointment_scheduled" | "closed"
  createdAt: string
}

export interface Appointment {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  userPhone: string
  date: string
  timeSlot: string
  type: "in-person" | "virtual-tour"
  status: "pending" | "confirmed" | "completed" | "cancelled"
  createdAt: string
}

export interface KycSubmission {
  id: string
  userId: string
  userName: string
  userRole: string
  idType: "national_id" | "passport" | "resident_id"
  idNumber: string
  documentUrl: string
  status: "pending" | "verified" | "rejected"
  submittedAt: string
  reviewedAt?: string
  notes?: string
}

export interface DeveloperProject {
  id: string
  developerUserId: string
  name: string
  description: string
  location: PropertyLocation
  totalUnits: number
  unitsSold: number
  unitsAvailable: number
  priceFromEtb: number
  completionDate: string
  status: "pre-construction" | "under-construction" | "completed"
  images: string[]
  createdAt: string
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  role: "buyer" | "owner" | "agent" | "developer" | "admin"
  isVerified: boolean
  kycStatus: "none" | "pending" | "verified" | "rejected"
  agency?: string
  createdAt: string
}

export interface UserRecord extends User {
  password: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  kind: "inquiry" | "appointment" | "kyc" | "system"
  read: boolean
  createdAt: string
}

export interface AuditLog {
  id: string
  actorId: string
  actorName: string
  action: string
  target: string
  createdAt: string
}

/* -------------------------------------------------------------------------- */
/*                                   helpers                                  */
/* -------------------------------------------------------------------------- */

let counter = 1000
export function nextId(prefix: string): string {
  counter += 1
  return `${prefix}-${counter}`
}

const now = () => new Date().toISOString()
const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString()

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`

/* -------------------------------------------------------------------------- */
/*                                    users                                   */
/* -------------------------------------------------------------------------- */

export const users: UserRecord[] = [
  {
    id: "u-buyer",
    name: "Abebe Kebede",
    email: "buyer@demo.com",
    phone: "+251 911 234 567",
    role: "buyer",
    isVerified: true,
    kycStatus: "verified",
    createdAt: daysAgo(120),
    password: "demo123",
  },
  {
    id: "u-owner",
    name: "Meron Tadesse",
    email: "owner@demo.com",
    phone: "+251 912 345 678",
    role: "owner",
    isVerified: true,
    kycStatus: "verified",
    createdAt: daysAgo(200),
    password: "demo123",
  },
  {
    id: "u-agent",
    name: "Samuel Tadesse",
    email: "agent@demo.com",
    phone: "+251 913 456 789",
    role: "agent",
    isVerified: true,
    kycStatus: "verified",
    agency: "Addis Prime Realty",
    createdAt: daysAgo(300),
    password: "demo123",
  },
  {
    id: "u-developer",
    name: "Yohannes Bekele",
    email: "developer@demo.com",
    phone: "+251 914 567 890",
    role: "developer",
    isVerified: true,
    kycStatus: "verified",
    agency: "Sheba Developments",
    createdAt: daysAgo(400),
    password: "demo123",
  },
  {
    id: "u-admin",
    name: "Admin User",
    email: "admin@demo.com",
    phone: "+251 900 000 000",
    role: "admin",
    isVerified: true,
    kycStatus: "verified",
    createdAt: daysAgo(500),
    password: "demo123",
  },
]

const globalSessionStore = globalThis as typeof globalThis & {
  __ethioEstateSessions?: Map<string, string>
}

export const sessions = globalSessionStore.__ethioEstateSessions ??
  (globalSessionStore.__ethioEstateSessions = new Map<string, string>())

export function publicUser(record: UserRecord): User {
  const { password: _password, ...rest } = record
  return rest
}

export function findUserByEmail(email: string): UserRecord | undefined {
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase())
}

export function findUserById(id: string): UserRecord | undefined {
  return users.find((user) => user.id === id)
}

export function userFromToken(token?: string | null): UserRecord | undefined {
  if (!token) return undefined
  const userId = sessions.get(token)
  if (!userId) return undefined
  return findUserById(userId)
}

export function userFromRequest(request: Request): UserRecord | undefined {
  const authorization = request.headers.get("authorization")
  const token = authorization?.startsWith("Bearer ") ? authorization.slice(7) : null
  return userFromToken(token)
}

/* -------------------------------------------------------------------------- */
/*                                 properties                                 */
/* -------------------------------------------------------------------------- */

const agent = (id: string, name: string, agency: string, phone: string, email: string): PropertyAgent => ({
  id,
  name,
  agency,
  phone,
  email,
})

export const properties: Property[] = [
  {
    id: "p-1",
    title: "Luxury 4-Bedroom Villa with Garden",
    description:
      "A stunning contemporary villa in the heart of Bole Atlas. Featuring floor-to-ceiling windows, a private landscaped garden, a chef's kitchen and a rooftop terrace with skyline views. Fully serviced compound with 24/7 security and backup generator.",
    purpose: "sale",
    propertyType: "villa",
    status: "published",
    priceEtb: 42_000_000,
    priceUsd: 320_000,
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Bole Atlas", address: "Atlas Road" },
    bedrooms: 4,
    bathrooms: 4,
    areaSqm: 420,
    yearBuilt: 2021,
    images: [img("photo-1613490493576-7fde63acd811"), img("photo-1600596542815-ffad4c1539a9"), img("photo-1600607687939-ce8a6c25118c")],
    amenities: ["Private garden", "24/7 security", "Backup generator", "Parking", "Gym", "Smart home"],
    featured: true,
    cartaVerified: true,
    cartaId: "CARTA-AA-10234",
    viewsCount: 1284,
    createdAt: daysAgo(12),
    updatedAt: daysAgo(2),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-2",
    title: "Modern 2-Bedroom Apartment in Kazanchis",
    description:
      "Bright and airy apartment on the 8th floor with panoramic city views. Open-plan living, imported finishes, and a shared rooftop lounge. Walking distance to the UNECA and Kazanchis business district.",
    purpose: "rent",
    propertyType: "apartment",
    status: "published",
    priceEtb: 65_000,
    priceUsd: 1_150,
    location: { city: "Addis Ababa", subcity: "Kirkos", neighborhood: "Kazanchis" },
    bedrooms: 2,
    bathrooms: 2,
    areaSqm: 118,
    yearBuilt: 2019,
    images: [img("photo-1522708323590-d24dbb6b0267"), img("photo-1502672260266-1c1ef2d93688")],
    amenities: ["Elevator", "Rooftop lounge", "Parking", "Furnished", "Gym"],
    featured: true,
    cartaVerified: true,
    cartaId: "CARTA-AA-20871",
    viewsCount: 942,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(4),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-3",
    title: "Family House in CMC with Large Compound",
    description:
      "Spacious G+1 family home on a 500 sqm compound in CMC. Four bedrooms, a study, a maid's room and a mature garden. Quiet residential street with easy access to Ring Road and top international schools.",
    purpose: "sale",
    propertyType: "house",
    status: "published",
    priceEtb: 28_500_000,
    priceUsd: 215_000,
    location: { city: "Addis Ababa", subcity: "Yeka", neighborhood: "CMC" },
    bedrooms: 4,
    bathrooms: 3,
    areaSqm: 310,
    yearBuilt: 2015,
    images: [img("photo-1568605114967-8130f3a36994"), img("photo-1570129477492-45c003edd2be")],
    amenities: ["Large compound", "Garden", "Parking", "Servant quarter", "Water tank"],
    featured: false,
    cartaVerified: true,
    cartaId: "CARTA-AA-30112",
    viewsCount: 611,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(9),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-4",
    title: "Penthouse Condo in Bole Medhanealem",
    description:
      "Two-storey penthouse with a private plunge pool and 180° views over Bole. Delivered with premium European appliances, underfloor heating and two parking bays. 40/60 payment plan available.",
    purpose: "sale",
    propertyType: "condo",
    status: "published",
    priceEtb: 36_000_000,
    priceUsd: 275_000,
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Bole Medhanealem" },
    bedrooms: 3,
    bathrooms: 3,
    areaSqm: 260,
    yearBuilt: 2023,
    images: [img("photo-1512917774080-9991f1c4c750"), img("photo-1600585154340-be6161a56a0c")],
    amenities: ["Private pool", "Concierge", "Two parking bays", "Underfloor heating", "Gym", "Sauna"],
    featured: true,
    cartaVerified: false,
    cartaId: "CARTA-AA-40998",
    viewsCount: 1502,
    createdAt: daysAgo(6),
    updatedAt: daysAgo(1),
    ownerId: "u-developer",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-5",
    title: "Commercial Office Floor in Kazanchis",
    description:
      "Grade-A office floor of 480 sqm in a landmark tower. Column-free layout, raised flooring, dedicated fibre and four elevators. Ideal for corporate headquarters or a tech campus.",
    purpose: "rent",
    propertyType: "commercial",
    status: "published",
    priceEtb: 480_000,
    priceUsd: 8_500,
    location: { city: "Addis Ababa", subcity: "Kirkos", neighborhood: "Kazanchis" },
    bedrooms: 0,
    bathrooms: 4,
    areaSqm: 480,
    yearBuilt: 2020,
    images: [img("photo-1497366216548-37526070297c"), img("photo-1497366811353-6870744d04b2")],
    amenities: ["Fibre internet", "Four elevators", "Backup power", "Security", "Cafeteria"],
    featured: false,
    cartaVerified: true,
    cartaId: "CARTA-AA-50123",
    viewsCount: 388,
    createdAt: daysAgo(45),
    updatedAt: daysAgo(15),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-6",
    title: "Serviced 1-Bedroom Apartment in Sarbet",
    description:
      "Fully serviced one-bedroom apartment with weekly housekeeping, high-speed internet and a shared co-working lounge. Perfect for young professionals and short stays.",
    purpose: "rent",
    propertyType: "apartment",
    status: "published",
    priceEtb: 38_000,
    priceUsd: 680,
    location: { city: "Addis Ababa", subcity: "Kirkos", neighborhood: "Sarbet" },
    bedrooms: 1,
    bathrooms: 1,
    areaSqm: 62,
    yearBuilt: 2022,
    images: [img("photo-1560448204-e02f11c3d0e2"), img("photo-1493809842364-78817add7ffb")],
    amenities: ["Furnished", "Housekeeping", "Co-working lounge", "Internet", "Laundry"],
    featured: false,
    cartaVerified: true,
    cartaId: "CARTA-AA-60234",
    viewsCount: 274,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(3),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-7",
    title: "Residential Plot in Ayat (500 sqm)",
    description:
      "Clean, ready-to-build residential plot in Ayat with a valid carta and access road. Utilities available on the street. Ideal for a private villa or a small apartment building.",
    purpose: "sale",
    propertyType: "land",
    status: "published",
    priceEtb: 9_800_000,
    priceUsd: 74_000,
    location: { city: "Addis Ababa", subcity: "Yeka", neighborhood: "Ayati" },
    bedrooms: 0,
    bathrooms: 0,
    areaSqm: 500,
    images: [img("photo-1500382017468-9049fed747ef")],
    amenities: ["Carta ready", "Access road", "Utilities on street"],
    featured: false,
    cartaVerified: true,
    cartaId: "CARTA-AA-70345",
    viewsCount: 199,
    createdAt: daysAgo(60),
    updatedAt: daysAgo(20),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-8",
    title: "G+2 Apartment Building in Gerji",
    description:
      "Income-generating G+2 building with six two-bedroom units, all currently rented. Strong rental yield in a high-demand neighbourhood close to Gerji Mebrat Hail.",
    purpose: "sale",
    propertyType: "apartment",
    status: "published",
    priceEtb: 52_000_000,
    priceUsd: 395_000,
    location: { city: "Addis Ababa", subcity: "Yeka", neighborhood: "Gerji" },
    bedrooms: 12,
    bathrooms: 8,
    areaSqm: 720,
    yearBuilt: 2018,
    images: [img("photo-1545324418-cc1a3fa10c00"), img("photo-1460317442991-0ec209397118")],
    amenities: ["Six rented units", "Parking", "Water tank", "Generator"],
    featured: false,
    cartaVerified: true,
    cartaId: "CARTA-AA-80456",
    viewsCount: 455,
    createdAt: daysAgo(75),
    updatedAt: daysAgo(25),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-9",
    title: "Garden Apartment in Old Airport",
    description:
      "Ground-floor garden apartment with a private patio in a quiet, leafy compound. Recently renovated kitchen and bathrooms. Two parking spaces included.",
    purpose: "rent",
    propertyType: "apartment",
    status: "pending_review",
    priceEtb: 55_000,
    priceUsd: 980,
    location: { city: "Addis Ababa", subcity: "Nifas Silk-Lafto", neighborhood: "Old Airport" },
    bedrooms: 2,
    bathrooms: 2,
    areaSqm: 105,
    yearBuilt: 2012,
    images: [img("photo-1502005229762-cf1b2da7c5d6")],
    amenities: ["Private patio", "Garden", "Parking", "Renovated"],
    featured: false,
    cartaVerified: false,
    viewsCount: 12,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
  {
    id: "p-10",
    title: "Duplex in Summit with Roof Terrace",
    description:
      "Three-bedroom duplex in a gated community in Summit. Includes a roof terrace, a shared playground and a community clubhouse. Ideal for growing families.",
    purpose: "sale",
    propertyType: "house",
    status: "pending_review",
    priceEtb: 24_000_000,
    priceUsd: 182_000,
    location: { city: "Addis Ababa", subcity: "Yeka", neighborhood: "Summit" },
    bedrooms: 3,
    bathrooms: 3,
    areaSqm: 240,
    yearBuilt: 2020,
    images: [img("photo-1580587771525-78b9dba3b914")],
    amenities: ["Roof terrace", "Gated community", "Playground", "Clubhouse"],
    featured: false,
    cartaVerified: false,
    viewsCount: 8,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
    ownerId: "u-owner",
    agent: agent("u-agent", "Samuel Tadesse", "Addis Prime Realty", "+251 913 456 789", "agent@demo.com"),
  },
]

/* -------------------------------------------------------------------------- */
/*                                  projects                                  */
/* -------------------------------------------------------------------------- */

export const projects: DeveloperProject[] = [
  {
    id: "pr-1",
    developerUserId: "u-developer",
    name: "Sheba Heights Residences",
    description:
      "A 24-storey residential tower in Bole with 180 apartments, a sky lounge, infinity pool and a private park. Delivery in phases with a flexible 30/70 payment plan.",
    location: { city: "Addis Ababa", subcity: "Bole", neighborhood: "Bole Rwanda" },
    totalUnits: 180,
    unitsSold: 112,
    unitsAvailable: 68,
    priceFromEtb: 18_500_000,
    completionDate: "2027-06-30",
    status: "under-construction",
    images: [img("photo-1545324418-cc1a3fa10c00"), img("photo-1486406146926-c627a92ad1ab")],
    createdAt: daysAgo(150),
  },
  {
    id: "pr-2",
    developerUserId: "u-developer",
    name: "Entoto Green Villas",
    description:
      "Forty gated villas on the Entoto hillside with panoramic views, private gardens and solar-ready roofs. A rare low-density community minutes from the city centre.",
    location: { city: "Addis Ababa", subcity: "Gullele", neighborhood: "Entoto" },
    totalUnits: 40,
    unitsSold: 9,
    unitsAvailable: 31,
    priceFromEtb: 32_000_000,
    completionDate: "2026-12-15",
    status: "pre-construction",
    images: [img("photo-1600596542815-ffad4c1539a9"), img("photo-1600607687920-4e2a09cf159d")],
    createdAt: daysAgo(60),
  },
  {
    id: "pr-3",
    developerUserId: "u-developer",
    name: "Kazanchis Business Suites",
    description:
      "A mixed-use development combining 60 serviced apartments with two floors of Grade-A offices and a retail arcade. Completed and ready for handover.",
    location: { city: "Addis Ababa", subcity: "Kirkos", neighborhood: "Kazanchis" },
    totalUnits: 60,
    unitsSold: 60,
    unitsAvailable: 0,
    priceFromEtb: 21_000_000,
    completionDate: "2024-09-01",
    status: "completed",
    images: [img("photo-1497366216548-37526070297c")],
    createdAt: daysAgo(400),
  },
]

/* -------------------------------------------------------------------------- */
/*                              leads + activity                              */
/* -------------------------------------------------------------------------- */

export const inquiries: Inquiry[] = [
  {
    id: "i-1",
    propertyId: "p-1",
    propertyTitle: "Luxury 4-Bedroom Villa with Garden",
    userId: "u-buyer",
    userName: "Abebe Kebede",
    userEmail: "buyer@demo.com",
    userPhone: "+251 911 234 567",
    message: "I would like to arrange a viewing this weekend. Is the price negotiable?",
    status: "new",
    createdAt: daysAgo(1),
  },
  {
    id: "i-2",
    propertyId: "p-2",
    propertyTitle: "Modern 2-Bedroom Apartment in Kazanchis",
    userId: "u-buyer",
    userName: "Abebe Kebede",
    userEmail: "buyer@demo.com",
    userPhone: "+251 911 234 567",
    message: "Is the apartment still available for a 12-month lease?",
    status: "contacted",
    createdAt: daysAgo(4),
  },
]

export const appointments: Appointment[] = [
  {
    id: "a-1",
    propertyId: "p-1",
    propertyTitle: "Luxury 4-Bedroom Villa with Garden",
    userId: "u-buyer",
    userName: "Abebe Kebede",
    userEmail: "buyer@demo.com",
    userPhone: "+251 911 234 567",
    date: new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10),
    timeSlot: "10:00 - 11:00",
    type: "in-person",
    status: "pending",
    createdAt: daysAgo(1),
  },
]

export const notifications: Notification[] = [
  {
    id: "n-1",
    userId: "u-owner",
    title: "New inquiry received",
    message: "Abebe Kebede asked about Luxury 4-Bedroom Villa with Garden.",
    kind: "inquiry",
    read: false,
    createdAt: daysAgo(1),
  },
  {
    id: "n-2",
    userId: "u-owner",
    title: "Viewing request",
    message: "A viewing has been requested for your villa in Bole Atlas.",
    kind: "appointment",
    read: false,
    createdAt: daysAgo(1),
  },
  {
    id: "n-3",
    userId: "u-buyer",
    title: "Welcome to EthioEstate",
    message: "Complete your KYC to unlock faster offers and secure messaging.",
    kind: "system",
    read: false,
    createdAt: daysAgo(10),
  },
  {
    id: "n-4",
    userId: "u-admin",
    title: "2 listings awaiting review",
    message: "Two new listings are pending moderation.",
    kind: "system",
    read: false,
    createdAt: daysAgo(1),
  },
]

export const kycSubmissions: KycSubmission[] = [
  {
    id: "k-1",
    userId: "u-buyer",
    userName: "Abebe Kebede",
    userRole: "buyer",
    idType: "national_id",
    idNumber: "ET-3920-1188",
    documentUrl: "https://example.com/kyc/abebe-national-id.pdf",
    status: "verified",
    submittedAt: daysAgo(100),
    reviewedAt: daysAgo(98),
    notes: "Verified against national registry.",
  },
]

export const auditLogs: AuditLog[] = [
  {
    id: "l-1",
    actorId: "u-admin",
    actorName: "Admin User",
    action: "kyc.verified",
    target: "Abebe Kebede",
    createdAt: daysAgo(98),
  },
  {
    id: "l-2",
    actorId: "u-admin",
    actorName: "Admin User",
    action: "listing.published",
    target: "Luxury 4-Bedroom Villa with Garden",
    createdAt: daysAgo(11),
  },
]

/* -------------------------------------------------------------------------- */
/*                                  mutations                                 */
/* -------------------------------------------------------------------------- */

export function createAudit(actor: UserRecord | null, action: string, target: string) {
  auditLogs.unshift({
    id: nextId("l"),
    actorId: actor?.id ?? "system",
    actorName: actor?.name ?? "System",
    action,
    target,
    createdAt: now(),
  })
}

export function notify(userId: string, title: string, message: string, kind: Notification["kind"]) {
  notifications.unshift({
    id: nextId("n"),
    userId,
    title,
    message,
    kind,
    read: false,
    createdAt: now(),
  })
}

export function createProperty(input: Omit<Property, "id" | "createdAt" | "updatedAt" | "viewsCount">): Property {
  const property: Property = {
    ...input,
    id: nextId("p"),
    viewsCount: 0,
    createdAt: now(),
    updatedAt: now(),
  }
  properties.unshift(property)
  return property
}

export function updateProperty(id: string, patch: Partial<Property>): Property | undefined {
  const property = properties.find((item) => item.id === id)
  if (!property) return undefined
  Object.assign(property, patch, { updatedAt: now() })
  return property
}

export function deleteProperty(id: string): boolean {
  const index = properties.findIndex((item) => item.id === id)
  if (index === -1) return false
  properties.splice(index, 1)
  return true
}

export function createUser(input: {
  name: string
  email: string
  phone?: string
  password: string
  role: User["role"]
}): UserRecord {
  const record: UserRecord = {
    id: nextId("u"),
    name: input.name,
    email: input.email,
    phone: input.phone,
    role: input.role,
    isVerified: false,
    kycStatus: "none",
    createdAt: now(),
    password: input.password,
  }
  users.push(record)
  return record
}

export function createSession(userId: string): string {
  const token = `tok-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`
  sessions.set(token, userId)
  return token
}

/* -------------------------------------------------------------------------- */
/*                         offers + saved properties                          */
/* -------------------------------------------------------------------------- */

export type OfferStatus = "submitted" | "countered" | "accepted" | "declined" | "withdrawn"

export interface Offer {
  id: string
  propertyId: string
  propertyTitle: string
  userId: string
  userName: string
  userEmail: string
  amountEtb: number
  financing: "cash" | "mortgage" | "installment"
  message: string
  status: OfferStatus
  createdAt: string
}

export const offers: Offer[] = []

export function createOffer(input: {
  propertyId: string
  propertyTitle: string
  user: UserRecord
  amountEtb: number
  financing: Offer["financing"]
  message: string
}): Offer {
  const offer: Offer = {
    id: nextId("o"),
    propertyId: input.propertyId,
    propertyTitle: input.propertyTitle,
    userId: input.user.id,
    userName: input.user.name,
    userEmail: input.user.email,
    amountEtb: input.amountEtb,
    financing: input.financing,
    message: input.message,
    status: "submitted",
    createdAt: now(),
  }
  offers.unshift(offer)
  notify(input.user.id, "Offer submitted", `Your offer on ${input.propertyTitle} has been sent to the listing agent.`, "inquiry")
  return offer
}

// Saved property keys per user. Stored on globalThis so the map survives dev hot reloads.
const favoritesStore = globalThis as typeof globalThis & {
  __ethioEstateFavorites?: Map<string, Set<string>>
}

export const savedProperties =
  favoritesStore.__ethioEstateFavorites ?? (favoritesStore.__ethioEstateFavorites = new Map<string, Set<string>>())

export function getSavedProperties(userId: string): string[] {
  return Array.from(savedProperties.get(userId) ?? [])
}

export function isPropertySaved(userId: string, propertyId: string): boolean {
  return savedProperties.get(userId)?.has(propertyId) ?? false
}

export function saveProperty(userId: string, propertyId: string): string[] {
  const set = savedProperties.get(userId) ?? new Set<string>()
  set.add(propertyId)
  savedProperties.set(userId, set)
  return Array.from(set)
}

export function unsaveProperty(userId: string, propertyId: string): string[] {
  const set = savedProperties.get(userId) ?? new Set<string>()
  set.delete(propertyId)
  savedProperties.set(userId, set)
  return Array.from(set)
}
