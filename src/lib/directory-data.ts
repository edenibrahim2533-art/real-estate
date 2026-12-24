import { IMG, listings, type Listing } from "@/lib/ee-data"

export interface DirectoryAgent {
  slug: string
  name: string
  title: string
  agencySlug: string
  agencyName: string
  avatar: string
  phone: string
  email: string
  areas: string[]
  languages: string[]
  rating: string
  reviews: number
  deals: number
  verified: boolean
  since: string
  about: string
  /** Exact agent names used on public listings */
  listingNames: string[]
}

export const directoryAgents: DirectoryAgent[] = [
  {
    slug: "mekdes-tesfaye",
    name: "Mekdes Tesfaye",
    title: "Senior Sales Agent",
    agencySlug: "abyssinia-realty",
    agencyName: "Abyssinia Realty",
    avatar: IMG.avatarAgent,
    phone: "+251 911 204 118",
    email: "mekdes@abyssinia.et",
    areas: ["Bole", "Kazanchis", "CMC"],
    languages: ["English", "አማርኛ"],
    rating: "4.9",
    reviews: 128,
    deals: 34,
    verified: true,
    since: "2021",
    about:
      "Mekdes specialises in Bole and Kazanchis apartments and penthouses, guiding buyers from first viewing through e-signature.",
    listingNames: ["Mekdes Tesfaye"],
  },
  {
    slug: "tsegay-mekonnen",
    name: "Tsegay Mekonnen",
    title: "Rental & Commercial Agent",
    agencySlug: "addis-prime-realty",
    agencyName: "Addis Prime Realty",
    avatar: IMG.avatarCustomer,
    phone: "+251 912 771 340",
    email: "tsegay@addisprime.et",
    areas: ["Kazanchis", "Mexico", "Bishoftu"],
    languages: ["English", "አማርኛ", "ትግርኛ"],
    rating: "4.8",
    reviews: 96,
    deals: 27,
    verified: true,
    since: "2019",
    about:
      "Tsegay handles rental apartments, commercial units and land plots, with deep knowledge of landlord-tenant rules and commercial leases.",
    listingNames: ["Tsegay M."],
  },
  {
    slug: "meron-kebede",
    name: "Meron Kebede",
    title: "Property Consultant",
    agencySlug: "sheba-homes",
    agencyName: "Sheba Homes",
    avatar: IMG.avatarAgent,
    phone: "+251 913 558 902",
    email: "meron@shebahomes.et",
    areas: ["Ayat", "Bole Medhanealem", "Yeka"],
    languages: ["English", "አማርኛ"],
    rating: "4.8",
    reviews: 87,
    deals: 22,
    verified: true,
    since: "2020",
    about:
      "Meron works with families looking for villas, duplexes and larger apartments, and helps first-time buyers understand every document.",
    listingNames: ["Meron K."],
  },
  {
    slug: "selam-alemayehu",
    name: "Selam Alemayehu",
    title: "Sales & Rental Expert",
    agencySlug: "abyssinia-realty",
    agencyName: "Abyssinia Realty",
    avatar: IMG.avatarAgent,
    phone: "+251 914 662 015",
    email: "selam@abyssinia.et",
    areas: ["Yeka", "Old Airport", "Ayat"],
    languages: ["English", "አማርኛ"],
    rating: "4.8",
    reviews: 74,
    deals: 19,
    verified: true,
    since: "2022",
    about:
      "Selam covers Yeka, Old Airport and Ayat with a focus on family homes and serviced apartments.",
    listingNames: ["Selam A."],
  },
  {
    slug: "tigist-bekele",
    name: "Tigist Bekele",
    title: "Certified Real Estate Agent",
    agencySlug: "abyssinia-realty",
    agencyName: "Abyssinia Realty",
    avatar: IMG.avatarAgent,
    phone: "+251 911 880 401",
    email: "tigist@abyssinia.et",
    areas: ["Bole", "CMC", "Ayat"],
    languages: ["English", "አማርኛ"],
    rating: "4.9",
    reviews: 326,
    deals: 48,
    verified: true,
    since: "2018",
    about:
      "Tigist leads the Abyssinia Realty resale desk and mentors the agency's junior agents. She is the top-rated agent on EthioEstate this year.",
    listingNames: [],
  },
  {
    slug: "bereket-tadesse",
    name: "Bereket Tadesse",
    title: "Buyer Agent",
    agencySlug: "addis-prime-realty",
    agencyName: "Addis Prime Realty",
    avatar: IMG.avatarCustomer,
    phone: "+251 915 330 774",
    email: "bereket@addisprime.et",
    areas: ["Bole", "Kazanchis", "Gerji"],
    languages: ["English", "አማርኛ"],
    rating: "4.8",
    reviews: 211,
    deals: 31,
    verified: true,
    since: "2020",
    about:
      "Bereket represents buyers and tenants, running shortlisting, viewings and offer negotiation from first call to keys.",
    listingNames: [],
  },
  {
    slug: "ethiobuild-developments",
    name: "EthioBuild Developments",
    title: "Developer Sales Desk",
    agencySlug: "ethiobuild-developments",
    agencyName: "EthioBuild Developments",
    avatar: IMG.avatarOwner,
    phone: "+251 916 440 900",
    email: "sales@ethiobuild.et",
    areas: ["Bole", "Gelan", "Addis Ababa"],
    languages: ["English", "አማርኛ"],
    rating: "4.8",
    reviews: 64,
    deals: 120,
    verified: true,
    since: "2017",
    about:
      "The EthioBuild sales desk handles off-plan launches, unit selection, payment plans and handover for EthioBuild developments.",
    listingNames: ["EthioBuild"],
  },
]

export function findAgent(slug: string) {
  return directoryAgents.find((agent) => agent.slug === slug)
}

export function listingsForAgent(agent: DirectoryAgent): Listing[] {
  return listings.filter((listing) => agent.listingNames.includes(listing.agent.name))
}

export interface DirectoryAgency {
  slug: string
  name: string
  tagline: string
  about: string
  areas: string[]
  agents: number
  listings: number
  rating: string
  reviews: number
  verified: boolean
  plan: string
  phone: string
  email: string
  since: string
  cover: string
  specialties: string[]
  team: Array<{ name: string; role: string; avatar: string; agentSlug?: string }>
}

export const directoryAgencies: DirectoryAgency[] = [
  {
    slug: "abyssinia-realty",
    name: "Abyssinia Realty",
    tagline: "Boutique brokerage for Bole, CMC and Ayat homes",
    about:
      "Abyssinia Realty is a verified full-service brokerage specialising in resale apartments, villas and penthouses across Addis Ababa. Every listing is KYC-checked and Carta-verified before it goes live.",
    areas: ["Bole", "CMC", "Ayat", "Kazanchis"],
    agents: 8,
    listings: 28,
    rating: "4.8",
    reviews: 216,
    verified: true,
    plan: "Professional",
    phone: "+251 911 000 220",
    email: "hello@abyssinia.et",
    since: "2019",
    cover: IMG.apartment,
    specialties: ["Resale apartments", "Villas & penthouses", "Buyer representation"],
    team: [
      { name: "Tigist Bekele", role: "Managing Partner", avatar: IMG.avatarAgent, agentSlug: "tigist-bekele" },
      { name: "Mekdes Tesfaye", role: "Senior Sales Agent", avatar: IMG.avatarAgent, agentSlug: "mekdes-tesfaye" },
      { name: "Selam Alemayehu", role: "Sales & Rental Expert", avatar: IMG.avatarAgent, agentSlug: "selam-alemayehu" },
    ],
  },
  {
    slug: "addis-prime-realty",
    name: "Addis Prime Realty",
    tagline: "Full-service agency for sales, rentals and commercial space",
    about:
      "Addis Prime Realty represents owners, developers and corporate tenants. The agency runs a dedicated buyer-agent desk and a commercial leasing team covering Kazanchis and Mexico.",
    areas: ["Kazanchis", "Bole", "Gerji", "Mexico"],
    agents: 14,
    listings: 46,
    rating: "4.9",
    reviews: 342,
    verified: true,
    plan: "Enterprise",
    phone: "+251 912 000 340",
    email: "hello@addisprime.et",
    since: "2017",
    cover: IMG.office,
    specialties: ["Commercial leasing", "Corporate housing", "Buyer agency"],
    team: [
      { name: "Bereket Tadesse", role: "Buyer Agent Lead", avatar: IMG.avatarCustomer, agentSlug: "bereket-tadesse" },
      { name: "Tsegay Mekonnen", role: "Rental & Commercial Agent", avatar: IMG.avatarCustomer, agentSlug: "tsegay-mekonnen" },
      { name: "Samuel Tadesse", role: "Commercial Broker", avatar: IMG.avatarCustomer },
    ],
  },
  {
    slug: "sheba-homes",
    name: "Sheba Homes",
    tagline: "Family homes and off-plan guidance in Ayat and Yeka",
    about:
      "Sheba Homes focuses on villas, duplexes and residential plots in Ayat, Yeka and Bole Medhanealem, and helps buyers evaluate off-plan payment plans.",
    areas: ["Ayat", "Yeka", "Bole Medhanealem"],
    agents: 6,
    listings: 21,
    rating: "4.7",
    reviews: 154,
    verified: true,
    plan: "Professional",
    phone: "+251 913 000 670",
    email: "hello@shebahomes.et",
    since: "2020",
    cover: IMG.villa,
    specialties: ["Villas & duplexes", "Residential plots", "Off-plan advice"],
    team: [
      { name: "Meron Kebede", role: "Property Consultant", avatar: IMG.avatarAgent, agentSlug: "meron-kebede" },
      { name: "Meri Solomon", role: "Sales & Rental Expert", avatar: IMG.avatarAgent },
    ],
  },
  {
    slug: "skyline-properties",
    name: "Skyline Properties",
    tagline: "Apartment rentals with fast online viewings",
    about:
      "Skyline Properties manages a portfolio of serviced and unfurnished apartments, with virtual tours and online reservations for tenants relocating to Addis Ababa.",
    areas: ["Bole", "Sarbet", "Old Airport"],
    agents: 3,
    listings: 11,
    rating: "4.6",
    reviews: 88,
    verified: true,
    plan: "Starter",
    phone: "+251 914 000 512",
    email: "hello@skyline.et",
    since: "2022",
    cover: IMG.interior,
    specialties: ["Serviced apartments", "Virtual viewings", "Tenant screening"],
    team: [{ name: "Hanna Mengesha", role: "Rental Agent", avatar: IMG.avatarAgent }],
  },
  {
    slug: "ethiobuild-developments",
    name: "EthioBuild Developments",
    tagline: "Registered developer of EthioTower Residence",
    about:
      "EthioBuild Developments builds large-scale residential and mixed-use projects in Addis Ababa. The agency arm handles direct sales, unit reservations and owner relations for delivered towers.",
    areas: ["Bole", "Gelan", "Addis Ababa"],
    agents: 10,
    listings: 18,
    rating: "4.8",
    reviews: 64,
    verified: true,
    plan: "Enterprise",
    phone: "+251 916 000 900",
    email: "sales@ethiobuild.et",
    since: "2016",
    cover: IMG.tower,
    specialties: ["Off-plan developments", "Commercial floors", "Handover & after-sales"],
    team: [{ name: "EthioBuild Sales Desk", role: "Developer Sales", avatar: IMG.avatarOwner, agentSlug: "ethiobuild-developments" }],
  },
  {
    slug: "nile-properties",
    name: "Nile Properties",
    tagline: "Commercial and rental properties in Adama",
    about:
      "Nile Properties brokers shops, offices and rental homes in Adama and the eastern corridor. Verification of their business licence is in progress.",
    areas: ["Adama", "Bishoftu"],
    agents: 2,
    listings: 6,
    rating: "4.3",
    reviews: 19,
    verified: false,
    plan: "Starter",
    phone: "+251 917 000 303",
    email: "hello@nileproperties.et",
    since: "2023",
    cover: IMG.land,
    specialties: ["Commercial shops", "Rental homes"],
    team: [{ name: "Nile Properties Desk", role: "Agency Desk", avatar: IMG.avatarOwner }],
  },
]

export function findAgency(slug: string) {
  return directoryAgencies.find((agency) => agency.slug === slug)
}

export interface DirectoryDeveloper {
  slug: string
  name: string
  tagline: string
  about: string
  hq: string
  founded: string
  verified: boolean
  deliveredUnits: number
  unitsPipeline: number
  licenses: string[]
  phone: string
  email: string
  cover: string
  /** Slugs from the public projects dataset */
  projectSlugs: string[]
  agencySlug?: string
}

export const directoryDevelopers: DirectoryDeveloper[] = [
  {
    slug: "ethiobuild-developments",
    name: "EthioBuild Development PLC",
    tagline: "Developer of EthioTower Residence",
    about:
      "EthioBuild Development PLC designs and delivers residential towers and mixed-use buildings in Bole and surrounding districts. Its flagship EthioTower Residence brings 360 apartments across three towers.",
    hq: "Bole, Addis Ababa",
    founded: "2016",
    verified: true,
    deliveredUnits: 420,
    unitsPipeline: 360,
    licenses: ["Addis Ababa building permit · Bole sub-city", "Registered developer · AA-DEV-014", "Escrow account at CBE"],
    phone: "+251 916 440 900",
    email: "sales@ethiobuild.et",
    cover: IMG.tower,
    projectSlugs: ["ethiotower-residence"],
    agencySlug: "ethiobuild-developments",
  },
  {
    slug: "sheba-developments",
    name: "Sheba Realty",
    tagline: "Developer of Sheba Heights Residences",
    about:
      "Sheba Realty develops high-rise residences in Bole Rwanda with a focus on amenities and staged delivery. Sheba Heights is delivered in phases with a 30/70 payment plan.",
    hq: "Bole Rwanda, Addis Ababa",
    founded: "2018",
    verified: true,
    deliveredUnits: 180,
    unitsPipeline: 180,
    licenses: ["Addis Ababa building permit · Bole sub-city", "Registered developer · AA-DEV-027"],
    phone: "+251 911 880 502",
    email: "sales@shebadevelopments.et",
    cover: IMG.apartment,
    projectSlugs: ["sheba-heights"],
    agencySlug: "sheba-homes",
  },
  {
    slug: "entoto-estates",
    name: "Entoto Estates",
    tagline: "Developer of Entoto Green Villas",
    about:
      "Entoto Estates is building forty gated villas on the Entoto hillside. Permits for the pre-construction phase are under verification by EthioEstate.",
    hq: "Gullele, Addis Ababa",
    founded: "2022",
    verified: false,
    deliveredUnits: 0,
    unitsPipeline: 40,
    licenses: ["Permit application submitted · Gullele sub-city"],
    phone: "+251 919 330 771",
    email: "hello@entotoestates.et",
    cover: IMG.villa,
    projectSlugs: ["entoto-green-villas"],
  },
  {
    slug: "kazanchis-partners",
    name: "Kazanchis Mixed-Use Partners",
    tagline: "Developer of Kazanchis Business Suites",
    about:
      "Kazanchis Mixed-Use Partners completed the Kazanchis Business Suites, combining serviced apartments and two floors of Grade-A offices, fully delivered and handed over.",
    hq: "Kazanchis, Addis Ababa",
    founded: "2015",
    verified: true,
    deliveredUnits: 60,
    unitsPipeline: 0,
    licenses: ["Completion certificate · Kirkos sub-city", "Registered developer · AA-DEV-006"],
    phone: "+251 911 220 650",
    email: "info@kazanchispartners.et",
    cover: IMG.office,
    projectSlugs: ["kazanchis-business-suites"],
  },
]

export function findDeveloper(slug: string) {
  return directoryDevelopers.find((developer) => developer.slug === slug)
}

export interface DirectoryOwner {
  id: string
  name: string
  kind: "Individual owner" | "Corporate owner"
  avatar: string
  verified: boolean
  since: string
  properties: number
  areas: string[]
  about: string
}

export const directoryOwners: DirectoryOwner[] = [
  {
    id: "abebe-kebede",
    name: "Abebe Kebede",
    kind: "Individual owner",
    avatar: IMG.avatarOwner,
    verified: true,
    since: "2024",
    properties: 7,
    areas: ["Bole", "Old Airport", "Gerji"],
    about:
      "Verified owner with completed KYC and Carta checks across all titles. Works with three delegated agents and responds to offers within a day.",
  },
  {
    id: "sunrise-real-estate",
    name: "Sunrise Real Estate",
    kind: "Corporate owner",
    avatar: IMG.avatarOwner,
    verified: true,
    since: "2023",
    properties: 12,
    areas: ["Bole", "Kazanchis", "CMC"],
    about:
      "Corporate owner and property manager with a portfolio of apartments and offices. All titles verified and every lease e-contracted.",
  },
  {
    id: "meron-tadesse",
    name: "Meron Tadesse",
    kind: "Individual owner",
    avatar: IMG.avatarAgent,
    verified: true,
    since: "2025",
    properties: 4,
    areas: ["Old Airport", "Ayat"],
    about:
      "Verified owner focused on long-term residential rentals. Properties are Carta-verified with maintenance handled through the platform.",
  },
  {
    id: "ethio-homes",
    name: "Ethio Homes PLC",
    kind: "Corporate owner",
    avatar: IMG.avatarCustomer,
    verified: true,
    since: "2024",
    properties: 9,
    areas: ["Gelan", "CMC", "Yeka"],
    about:
      "Corporate portfolio of villas, homes and land. Ethio Homes PLC works with four agencies and sells strictly through EthioEstate e-contracts.",
  },
  {
    id: "tesfaye-girma",
    name: "Tesfaye Girma",
    kind: "Individual owner",
    avatar: IMG.avatarOwner,
    verified: false,
    since: "2026",
    properties: 2,
    areas: ["Bishoftu", "Ayat"],
    about:
      "New owner with two listings. KYC and Carta verification are currently under review by the EthioEstate compliance team.",
  },
]
