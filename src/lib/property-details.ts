import { IMG, listings, type Listing, type ListingType } from "./ee-data"
import { formatEthiopianLocality, type EthiopianAddressLocation } from "./ethiopian-address"
import type { Property } from "./data-store"

export type AmenityKey =
  | "bed"
  | "bath"
  | "living"
  | "kitchen"
  | "balcony"
  | "parking"
  | "elevator"
  | "gym"
  | "security"
  | "generator"
  | "water"
  | "internet"
  | "cctv"
  | "playground"
  | "garden"
  | "furnished"

export const AMENITY_LABELS: Record<AmenityKey, string> = {
  bed: "Bedrooms",
  bath: "Bathrooms",
  living: "Living Room",
  kitchen: "Kitchen",
  balcony: "Balcony",
  parking: "Parking",
  elevator: "Elevator",
  gym: "Gym",
  security: "24/7 Security",
  generator: "Generator Backup",
  water: "Water Tank",
  internet: "Fiber Internet",
  cctv: "CCTV",
  playground: "Children's Play Area",
  garden: "Green Area",
  furnished: "Furnished",
}

export interface PropertyPhoto {
  id: string
  room: string
  src: string
  alt: string
}

export interface PanoramaHotspot {
  id: string
  yaw: number
  pitch: number
  target: string
  label: string
}

export interface PanoramaScene {
  id: string
  label: string
  image: string
  hotspots: PanoramaHotspot[]
}

export interface VideoQuality {
  label: string
  src: string
  height: number
  sizeMb: number
}

export interface PropertyVideo {
  poster: string
  durationSeconds: number
  qualities: VideoQuality[]
}

export type RoomKind = "living" | "kitchen" | "bedroom" | "bath" | "hall" | "balcony"

export interface ModelRoom {
  id: string
  name: string
  kind: RoomKind
  size: string
  x: number
  z: number
  w: number
  d: number
}

export interface PropertyModel {
  width: number
  depth: number
  floorLabel: string
  buildingFloors: number
  rooms: ModelRoom[]
}

export type NearbyKind = "school" | "hospital" | "shopping" | "transport"

export interface NearbyPlace {
  name: string
  kind: NearbyKind
  lat: number
  lng: number
}

export interface AgentProfile {
  id: string
  name: string
  title: string
  agency: string
  avatar: string
  rating: number
  reviews: number
  verified: boolean
  available: boolean
  availabilityNote: string
  maskedPhone: string
  languages: string[]
}

export interface PropertyFeature {
  key: AmenityKey
  label: string
}

export interface PropertyDetail {
  description: string
  livingRooms: number
  floor: string
  yearBuilt?: number
  condition: string
  availability: string
  lastVerifiedAt: string
  cartaVerified: boolean
  cartaId?: string
  rating: number
  reviewCount: number
  photos: PropertyPhoto[]
  panoramas: PanoramaScene[]
  video?: PropertyVideo
  model?: PropertyModel
  features: PropertyFeature[]
  amenities: PropertyFeature[]
  agents: AgentProfile[]
  nearby: NearbyPlace[]
  locationPrivacy: "exact" | "approximate"
}

const defaultNearby: NearbyPlace[] = [
  { name: "Bole Secondary School", kind: "school", lat: 8.9986, lng: 38.7938 },
  { name: "Bole International Academy", kind: "school", lat: 8.9992, lng: 38.7825 },
  { name: "Bole Medhanialem Health Center", kind: "hospital", lat: 8.9979, lng: 38.7865 },
  { name: "Airport Medical Center", kind: "hospital", lat: 8.9881, lng: 38.7937 },
  { name: "Edna Mall", kind: "shopping", lat: 8.9924, lng: 38.7846 },
  { name: "Bole Road Shopping Strip", kind: "shopping", lat: 8.9902, lng: 38.7915 },
  { name: "Bole Atlas Transit Hub", kind: "transport", lat: 8.9921, lng: 38.788 },
  { name: "Bole International Airport (ADD)", kind: "transport", lat: 8.9779, lng: 38.7993 },
]

const boleApartmentModel: PropertyModel = {
  width: 11,
  depth: 10.6,
  floorLabel: "5th floor",
  buildingFloors: 12,
  rooms: [
    { id: "kitchen", name: "Kitchen", kind: "kitchen", size: "12 m²", x: 0, z: 0, w: 3.6, d: 3.6 },
    { id: "living", name: "Living & Dining", kind: "living", size: "34 m²", x: 3.6, z: 0, w: 7.4, d: 4.8 },
    { id: "hall", name: "Entry Hall", kind: "hall", size: "5 m²", x: 0, z: 3.6, w: 3.6, d: 1.6 },
    { id: "bed1", name: "Master Bedroom", kind: "bedroom", size: "16 m²", x: 0, z: 5.2, w: 4.2, d: 4 },
    { id: "bed2", name: "Bedroom 2", kind: "bedroom", size: "13 m²", x: 4.2, z: 4.8, w: 3.4, d: 3.9 },
    { id: "bed3", name: "Bedroom 3", kind: "bedroom", size: "11 m²", x: 7.6, z: 4.8, w: 3.4, d: 3.3 },
    { id: "bath1", name: "Bathroom 1", kind: "bath", size: "5 m²", x: 7.6, z: 8.1, w: 3.4, d: 1.8 },
    { id: "bath2", name: "Bathroom 2", kind: "bath", size: "4 m²", x: 4.2, z: 8.7, w: 3.4, d: 1.6 },
    { id: "balcony", name: "Balcony", kind: "balcony", size: "6 m²", x: 0, z: 9.2, w: 4.2, d: 1.4 },
  ],
}

const boleDetails: PropertyDetail = {
  description:
    "A light-filled three-bedroom apartment on the fifth floor of a boutique residence in Bole, one of Addis Ababa's most connected neighbourhoods. The living and dining room opens onto a wide balcony through floor-to-ceiling glazing, with a walnut media wall, cove lighting and a sculptural ring chandelier. A chef's kitchen with a quartz island sits beside a separate entry hall, while the master suite adds a walk-in wardrobe and en-suite bathroom. Residents share a gym, 24/7 security, backup power and lift access. Bole International Airport, Edna Mall and leading schools are minutes away.",
  livingRooms: 1,
  floor: "5th of 12",
  yearBuilt: 2022,
  condition: "Excellent",
  availability: "Available now",
  lastVerifiedAt: "December 22, 2026",
  cartaVerified: true,
  cartaId: "CARTA-AA-24817",
  rating: 4.8,
  reviewCount: 124,
  photos: [
    {
      id: "living-room",
      room: "Living & Dining",
      src: "/properties/bole/living-room.webp",
      alt: "Modern living room with beige sectional sofa, walnut TV wall and gold ring chandelier",
    },
    {
      id: "kitchen",
      room: "Kitchen",
      src: "/properties/bole/kitchen.webp",
      alt: "Chef's kitchen with white quartz waterfall island and walnut cabinetry",
    },
    {
      id: "bedroom",
      room: "Master Bedroom",
      src: "/properties/bole/bedroom.webp",
      alt: "Master bedroom with upholstered headboard, navy throw and city skyline view",
    },
    {
      id: "bathroom",
      room: "Bathroom",
      src: "/properties/bole/bathroom.webp",
      alt: "Bathroom with freestanding tub, marble tiles and glass walk-in shower",
    },
    {
      id: "balcony",
      room: "Balcony",
      src: "/properties/bole/balcony.webp",
      alt: "Balcony terrace at dusk overlooking the Addis Ababa skyline",
    },
    {
      id: "exterior",
      room: "Building Exterior",
      src: "/properties/bole/exterior.webp",
      alt: "Six-storey apartment building with landscaped courtyard in Bole at golden hour",
    },
  ],
  panoramas: [
    {
      id: "living",
      label: "Living & Dining",
      image: "/properties/bole/panorama-living.webp",
      hotspots: [
        { id: "living-to-bedroom", yaw: 40, pitch: -8, target: "bedroom", label: "Bedroom" },
        { id: "living-to-kitchen", yaw: -42, pitch: -9, target: "kitchen", label: "Kitchen" },
      ],
    },
    {
      id: "kitchen",
      label: "Kitchen",
      image: "/properties/bole/panorama-kitchen.webp",
      hotspots: [{ id: "kitchen-to-living", yaw: -36, pitch: -8, target: "living", label: "Living & Dining" }],
    },
    {
      id: "bedroom",
      label: "Master Bedroom",
      image: "/properties/bole/panorama-bedroom.webp",
      hotspots: [{ id: "bedroom-to-living", yaw: 36, pitch: -8, target: "living", label: "Living & Dining" }],
    },
  ],
  video: {
    poster: "/properties/bole/living-room.webp",
    durationSeconds: 23,
    qualities: [
      { label: "HD · 720p", src: "/properties/bole/tour-720.mp4", height: 720, sizeMb: 3.6 },
      { label: "Data saver · 360p", src: "/properties/bole/tour-360.mp4", height: 360, sizeMb: 1.0 },
    ],
  },
  model: boleApartmentModel,
  features: [
    { key: "bed", label: "3 Bedrooms" },
    { key: "bath", label: "2 Bathrooms" },
    { key: "living", label: "1 Living Room" },
    { key: "kitchen", label: "Kitchen" },
    { key: "balcony", label: "Balcony" },
    { key: "parking", label: "Parking" },
    { key: "elevator", label: "Elevator" },
    { key: "gym", label: "Gym" },
  ],
  amenities: [
    { key: "security", label: "24/7 Security" },
    { key: "generator", label: "Generator Backup" },
    { key: "water", label: "Water Tank" },
    { key: "internet", label: "Fiber Internet" },
    { key: "cctv", label: "CCTV" },
    { key: "playground", label: "Children's Play Area" },
    { key: "garden", label: "Green Area" },
    { key: "parking", label: "1 Parking Bay" },
  ],
  agents: [
    {
      id: "ag-mekdes",
      name: "Mekdes Tesfaye",
      title: "Licensed Agent",
      agency: "Abyssinia Realty",
      avatar: IMG.avatarAgent,
      rating: 4.9,
      reviews: 250,
      verified: true,
      available: true,
      availabilityNote: "Available today · replies in about 10 min",
      maskedPhone: "+251 911 000 100",
      languages: ["English", "Amharic"],
    },
    {
      id: "ag-yonas",
      name: "Yonas Alemu",
      title: "Co-listing Agent",
      agency: "Bole Prime Homes",
      avatar: IMG.avatarCustomer,
      rating: 4.8,
      reviews: 118,
      verified: true,
      available: false,
      availabilityNote: "Back online tomorrow at 8:30 AM",
      maskedPhone: "+251 911 000 140",
      languages: ["English", "Amharic", "Oromo"],
    },
  ],
  nearby: defaultNearby,
  locationPrivacy: "exact",
}

const agentDirectory: Record<string, Omit<AgentProfile, "name">> = {
  "Selam A.": {
    id: "ag-selam",
    title: "Licensed Agent",
    agency: "Abyssinia Realty",
    avatar: IMG.avatarAgent,
    rating: 4.8,
    reviews: 96,
    verified: true,
    available: true,
    availabilityNote: "Available today · replies in about 15 min",
    maskedPhone: "+251 911 000 200",
    languages: ["English", "Amharic"],
  },
  "Tsegay M.": {
    id: "ag-tsegay",
    title: "Property Consultant",
    agency: "Sheba Realty",
    avatar: IMG.avatarCustomer,
    rating: 4.7,
    reviews: 64,
    verified: true,
    available: true,
    availabilityNote: "Available today · replies in about 20 min",
    maskedPhone: "+251 911 000 260",
    languages: ["English", "Amharic"],
  },
  "Meron K.": {
    id: "ag-meron",
    title: "Sales & Rental Agent",
    agency: "Addis Prime Realty",
    avatar: IMG.avatarAgent,
    rating: 4.9,
    reviews: 141,
    verified: true,
    available: false,
    availabilityNote: "Back online tomorrow at 9:00 AM",
    maskedPhone: "+251 911 000 320",
    languages: ["English", "Amharic"],
  },
  EthioBuild: {
    id: "ag-ethiobuild",
    title: "Developer Sales Office",
    agency: "EthioBuild Development PLC",
    avatar: IMG.avatarOwner,
    rating: 4.6,
    reviews: 38,
    verified: true,
    available: true,
    availabilityNote: "Sales desk open 8:30 AM – 6:00 PM",
    maskedPhone: "+251 911 000 380",
    languages: ["English", "Amharic"],
  },
}

function agentProfile(name: string, avatar: string): AgentProfile {
  const known = agentDirectory[name]
  if (known) return { ...known, name, avatar }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
  return {
    id: `ag-${slug || "agent"}`,
    name,
    title: "Verified Agent",
    agency: "EthioEstate Partner Agency",
    avatar,
    rating: 4.7,
    reviews: 24,
    verified: true,
    available: true,
    availabilityNote: "Available today · replies in about 30 min",
    maskedPhone: "+251 911 000 420",
    languages: ["English", "Amharic"],
  }
}

function residentialFeatures(listing: Listing, livingRooms: number): PropertyFeature[] {
  const features: PropertyFeature[] = []
  if (listing.beds > 0) features.push({ key: "bed", label: `${listing.beds} Bedroom${listing.beds > 1 ? "s" : ""}` })
  if (listing.baths > 0) features.push({ key: "bath", label: `${listing.baths} Bathroom${listing.baths > 1 ? "s" : ""}` })
  if (livingRooms > 0) features.push({ key: "living", label: `${livingRooms} Living Room${livingRooms > 1 ? "s" : ""}` })
  if (listing.type === "Apartment" || listing.type === "Villa" || listing.type === "House") {
    features.push({ key: "kitchen", label: "Kitchen" })
  }
  return features
}

function defaultDetail(listing: Listing): PropertyDetail {
  const isLand = listing.type === "Land"
  const livingRooms = isLand || listing.type === "Commercial" ? 0 : 1
  return {
    description: `${listing.title} in ${listing.location}. Listed by ${listing.agent.name}, this ${listing.type.toLowerCase()} ${
      listing.purpose === "rent" ? "is available to rent" : "is for sale"
    } with ${listing.area} m² of space${
      listing.beds > 0 ? `, ${listing.beds} bedrooms and ${listing.baths} bathrooms` : ""
    }. EthioEstate has verified the ownership record and the listing details with the lister.`,
    livingRooms,
    floor: isLand ? "Ground" : "—",
    condition: "Good",
    availability: listing.offPlan ? "Off-plan · delivery in phases" : "Available now",
    lastVerifiedAt: listing.freshness,
    cartaVerified: listing.verified,
    rating: 4.6,
    reviewCount: 18,
    photos: [
      {
        id: listing.slug,
        room: isLand ? "Plot" : listing.type === "Commercial" ? "Premises" : "Exterior",
        src: listing.image,
        alt: listing.title,
      },
    ],
    panoramas: [],
    features: [
      ...residentialFeatures(listing, livingRooms),
      ...(listing.offPlan ? [] : [{ key: "parking" as const, label: "Parking" }]),
    ],
    amenities: [],
    agents: [agentProfile(listing.agent.name, listing.agent.avatar)],
    nearby: [],
    locationPrivacy: "approximate",
  }
}

export function getPropertyDetail(listing: Listing): PropertyDetail {
  if (listing.slug === "3-bedroom-apartment-bole") return boleDetails
  return defaultDetail(listing)
}

const TYPE_MAP: Record<Property["propertyType"], ListingType> = {
  house: "House",
  apartment: "Apartment",
  condo: "Apartment",
  land: "Land",
  commercial: "Commercial",
  villa: "Villa",
}

const NEIGHBOURHOOD_COORDS: Record<string, [number, number]> = {
  Bole: [8.995, 38.79],
  Kazanchis: [9.012, 38.765],
  CMC: [9.032, 38.82],
  Ayat: [9.047, 38.848],
  Gerji: [9.017, 38.815],
  Sarbet: [9.008, 38.752],
  "Old Airport": [9.0, 38.765],
  Summit: [9.06, 38.85],
}

export function listingFromProperty(property: Property): Listing {
  const coords = NEIGHBOURHOOD_COORDS[property.location.neighborhood] ?? [9.02, 38.79]
  const verifiedAt = property.lastVerifiedAt ?? property.updatedAt
  return {
    slug: property.slug ?? property.id,
    title: property.title,
    type: TYPE_MAP[property.propertyType],
    purpose: property.purpose,
    price: property.priceEtb,
    priceUsd: property.priceUsd ?? Math.round(property.priceEtb / 82),
    location: formatEthiopianLocality(property.location),
    neighborhood: property.location.neighborhood,
    beds: property.bedrooms,
    baths: property.bathrooms,
    area: property.areaSqm,
    image: property.images[0] ?? IMG.apartment,
    verified: property.status === "published" && property.cartaVerified,
    freshness: `Updated ${new Date(verifiedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
    tag: property.featured ? "Featured" : undefined,
    agent: { name: property.agent.name || "EthioEstate Team", avatar: IMG.avatarAgent },
    lat: property.lat ?? coords[0],
    lng: property.lng ?? coords[1],
  }
}

export function detailFromProperty(property: Property, listing: Listing): PropertyDetail {
  const livingRooms = property.bedrooms > 0 ? 1 : 0
  return {
    description: property.description,
    livingRooms,
    floor: property.propertyType === "land" ? "Ground" : "—",
    yearBuilt: property.yearBuilt,
    condition: "Good",
    availability: property.status === "published" ? "Available now" : property.status === "sold" ? "Sold" : "Under review",
    lastVerifiedAt: new Date(property.updatedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }),
    cartaVerified: property.cartaVerified,
    cartaId: property.cartaId,
    rating: 4.5,
    reviewCount: 12,
    photos: property.images.map((src, index) => ({
      id: `${property.id}-${index}`,
      room: index === 0 ? (property.propertyType === "land" ? "Plot" : "Exterior") : "Interior",
      src,
      alt: `${property.title} — photo ${index + 1}`,
    })),
    panoramas: [],
    features: residentialFeatures(listing, livingRooms),
    amenities: property.amenities.map((label) => ({ key: "furnished" as AmenityKey, label })),
    agents: [
      agentProfile(property.agent.name, IMG.avatarAgent),
      {
        id: `ag-owner-${property.ownerId}`,
        name: "Meron Tadesse",
        title: "Verified Owner",
        agency: "Private owner",
        avatar: IMG.avatarOwner,
        rating: 4.8,
        reviews: 21,
        verified: true,
        available: true,
        availabilityNote: "Available today · replies in about 1 hour",
        maskedPhone: "+251 911 000 470",
        languages: ["English", "Amharic"],
      },
    ],
    nearby: [],
    locationPrivacy: "approximate",
  }
}

export interface PropertyRecord {
  listing: Listing
  detail: PropertyDetail
  shareUrl: string
  address: EthiopianAddressLocation
}

/**
 * Builds the public detail record for a database listing. Rich media stored on
 * the row (panoramas, video, 3D model) overrides the generated defaults, and
 * curated details from the static catalogue are kept for seeded listings.
 */
export function recordFromProperty(property: Property): PropertyRecord {
  const listing = listingFromProperty(property)
  const seedListing = listings.find((item) => item.slug === listing.slug)
  const base = seedListing ? getPropertyDetail(seedListing) : detailFromProperty(property, listing)
  const stored = property.detail ?? null
  const media = property.media ?? {}
  const detail: PropertyDetail = {
    ...base,
    ...(stored ?? {}),
    photos: base.photos.length
      ? base.photos
      : property.images.map((src, index) => ({
          id: `${property.id}-${index}`,
          room: index === 0 ? "Exterior" : "Interior",
          src,
          alt: `${property.title} — photo ${index + 1}`,
        })),
    panoramas: media.panoramas ?? stored?.panoramas ?? base.panoramas,
    video: media.video ?? stored?.video ?? base.video,
    model: media.model ?? stored?.model ?? base.model,
    locationPrivacy: property.locationPrivacy ?? base.locationPrivacy,
  }
  return { listing, detail, shareUrl: `/properties/${listing.slug}`, address: property.location }
}

export function similarListings(listing: Listing, limit = 3): Listing[] {
  const sameType = listings.filter((item) => item.slug !== listing.slug && item.type === listing.type)
  const nearby = listings.filter(
    (item) => item.slug !== listing.slug && item.type !== listing.type && item.neighborhood === listing.neighborhood
  )
  const rest = listings.filter(
    (item) => item.slug !== listing.slug && item.type !== listing.type && item.neighborhood !== listing.neighborhood
  )
  return [...sameType, ...nearby, ...rest].slice(0, limit)
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180
  const earthRadius = 6_371_000
  const dLat = toRad(lat2 - lat1)
  const dLng = toRad(lng2 - lng1)
  const a =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
  return 2 * earthRadius * Math.asin(Math.sqrt(a))
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`
  return `${(meters / 1000).toFixed(1)} km`
}
