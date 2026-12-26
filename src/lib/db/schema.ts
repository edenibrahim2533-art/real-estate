import {
  bigint,
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
} from "drizzle-orm/pg-core"

/**
 * Dates are stored as ISO-8601 UTC text so application code can compare
 * expiry timers lexicographically and pass values straight to the client.
 */

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  role: text("role").notNull(),
  isVerified: boolean("is_verified").notNull().default(false),
  kycStatus: text("kyc_status").notNull().default("none"),
  agency: text("agency"),
  createdAt: text("created_at").notNull(),
  passwordHash: text("password_hash").notNull(),
  mfaEnabled: boolean("mfa_enabled").notNull().default(false),
  mfaSecret: text("mfa_secret"),
  mfaRecoveryCodes: jsonb("mfa_recovery_codes").$type<string[]>(),
})

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: text("user_id").notNull(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
})

export const properties = pgTable("properties", {
  id: text("id").primaryKey(),
  slug: text("slug").unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  purpose: text("purpose").notNull(),
  propertyType: text("property_type").notNull(),
  status: text("status").notNull(),
  priceEtb: bigint("price_etb", { mode: "number" }).notNull(),
  priceUsd: bigint("price_usd", { mode: "number" }),
  location: jsonb("location").$type<{ city: string; subcity: string; neighborhood: string }>().notNull(),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  areaSqm: doublePrecision("area_sqm").notNull().default(0),
  yearBuilt: integer("year_built"),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  amenities: jsonb("amenities").$type<string[]>().notNull().default([]),
  features: jsonb("features").$type<string[]>().notNull().default([]),
  media: jsonb("media").$type<Record<string, unknown> | null>(),
  detail: jsonb("detail").$type<Record<string, unknown> | null>(),
  featured: boolean("featured").notNull().default(false),
  cartaVerified: boolean("carta_verified").notNull().default(false),
  cartaId: text("carta_id"),
  viewsCount: integer("views_count").notNull().default(0),
  ownerId: text("owner_id").notNull(),
  agent: jsonb("agent").$type<{ name: string; phone?: string; email?: string; avatar?: string }>(),
  locationPrivacy: text("location_privacy").notNull().default("approximate"),
  lastVerifiedAt: text("last_verified_at"),
  proofOfLifeDueAt: text("proof_of_life_due_at"),
  duplicateOfId: text("duplicate_of_id"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

export const projects = pgTable("projects", {
  id: text("id").primaryKey(),
  slug: text("slug"),
  developerUserId: text("developer_user_id").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  location: jsonb("location").$type<{ city: string; subcity: string; neighborhood: string }>().notNull(),
  totalUnits: integer("total_units").notNull().default(0),
  unitsSold: integer("units_sold").notNull().default(0),
  unitsAvailable: integer("units_available").notNull().default(0),
  priceFromEtb: bigint("price_from_etb", { mode: "number" }).notNull(),
  completionDate: text("completion_date").notNull(),
  status: text("status").notNull(),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  createdAt: text("created_at").notNull(),
})

export const units = pgTable("units", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  block: text("block").notNull().default("A"),
  floor: integer("floor").notNull().default(1),
  unitNumber: text("unit_number").notNull(),
  unitType: text("unit_type").notNull(),
  bedrooms: integer("bedrooms").notNull().default(0),
  bathrooms: integer("bathrooms").notNull().default(0),
  areaSqm: doublePrecision("area_sqm").notNull().default(0),
  priceEtb: bigint("price_etb", { mode: "number" }).notNull(),
  status: text("status").notNull().default("available"),
  holdExpiresAt: text("hold_expires_at"),
  heldBy: text("held_by"),
  createdAt: text("created_at").notNull(),
})

export const inquiries = pgTable("inquiries", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  userPhone: text("user_phone").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
})

export const appointments = pgTable("appointments", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  userPhone: text("user_phone").notNull(),
  date: text("date").notNull(),
  timeSlot: text("time_slot").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
})

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  kind: text("kind").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: text("created_at").notNull(),
})

export const kycSubmissions = pgTable("kyc_submissions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userRole: text("user_role").notNull(),
  idType: text("id_type").notNull(),
  idNumber: text("id_number").notNull(),
  documentUrl: text("document_url").notNull(),
  status: text("status").notNull().default("pending"),
  submittedAt: text("submitted_at").notNull(),
  reviewedAt: text("reviewed_at"),
  notes: text("notes"),
})

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  actorId: text("actor_id").notNull(),
  actorName: text("actor_name").notNull(),
  action: text("action").notNull(),
  target: text("target").notNull(),
  detail: jsonb("detail").$type<Record<string, unknown> | null>(),
  createdAt: text("created_at").notNull(),
})

export const offers = pgTable("offers", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  userEmail: text("user_email").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  financing: text("financing").notNull(),
  message: text("message").notNull(),
  status: text("status").notNull().default("submitted"),
  createdAt: text("created_at").notNull(),
})

export const favorites = pgTable(
  "favorites",
  {
    userId: text("user_id").notNull(),
    propertyId: text("property_id").notNull(),
    createdAt: text("created_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.propertyId] })],
)

export const leads = pgTable("leads", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  source: text("source").notNull().default("website"),
  stage: text("stage").notNull().default("new"),
  propertyId: text("property_id"),
  propertyTitle: text("property_title"),
  ownerId: text("owner_id").notNull(),
  valueEtb: bigint("value_etb", { mode: "number" }),
  notes: text("notes").notNull().default(""),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

export const agentApplications = pgTable("agent_applications", {
  id: text("id").primaryKey(),
  agentUserId: text("agent_user_id").notNull(),
  agentName: text("agent_name").notNull(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  targetName: text("target_name").notNull(),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("pending"),
  decidedBy: text("decided_by"),
  decidedAt: text("decided_at"),
  createdAt: text("created_at").notNull(),
})

export const agentAssignments = pgTable("agent_assignments", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  agentUserId: text("agent_user_id").notNull(),
  agentName: text("agent_name").notNull(),
  ownerId: text("owner_id").notNull(),
  commissionPercent: doublePrecision("commission_percent"),
  status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull(),
})

export const collaborations = pgTable("collaborations", {
  id: text("id").primaryKey(),
  fromAgentId: text("from_agent_id").notNull(),
  fromAgentName: text("from_agent_name").notNull(),
  toAgentId: text("to_agent_id").notNull(),
  toAgentName: text("to_agent_name").notNull(),
  propertyId: text("property_id"),
  propertyTitle: text("property_title"),
  message: text("message").notNull().default(""),
  splitPercent: doublePrecision("split_percent").notNull().default(50),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
})
