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
import type { EthiopianAddressLocation } from "../ethiopian-address"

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
  accountType: text("account_type").notNull().default("individual"),
  companyName: text("company_name"),
  createdAt: text("created_at").notNull(),
  passwordHash: text("password_hash").notNull(),
  mfaEnabled: boolean("mfa_enabled").notNull().default(false),
  mfaSecret: text("mfa_secret"),
  mfaRecoveryCodes: jsonb("mfa_recovery_codes").$type<string[]>(),
  referredByCode: text("referred_by_code"),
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
  location: jsonb("location").$type<EthiopianAddressLocation>().notNull(),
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
  fingerprint: text("fingerprint"),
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

export const projectMilestones = pgTable("project_milestones", {
  id: text("id").primaryKey(),
  projectId: text("project_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  status: text("status").notNull().default("planned"),
  plannedDate: text("planned_date"),
  completedAt: text("completed_at"),
  progressPercent: integer("progress_percent").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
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
  seq: bigint("seq", { mode: "number" }),
  prevHash: text("prev_hash"),
  hash: text("hash"),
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
  counterAmountEtb: bigint("counter_amount_etb", { mode: "number" }),
  updatedAt: text("updated_at"),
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
  agentUserId: text("agent_user_id"),
  referralCode: text("referral_code"),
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

/* -------------------------------------------------------------------------- */
/*                       Phase 1/2/3 extension tables                         */
/* -------------------------------------------------------------------------- */

export const leases = pgTable("leases", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  unitLabel: text("unit_label").notNull(),
  tenantId: text("tenant_id").notNull(),
  tenantName: text("tenant_name").notNull(),
  ownerId: text("owner_id").notNull(),
  ownerName: text("owner_name").notNull().default(""),
  agentUserId: text("agent_user_id"),
  agentName: text("agent_name"),
  rentEtb: bigint("rent_etb", { mode: "number" }).notNull(),
  depositEtb: bigint("deposit_etb", { mode: "number" }).notNull(),
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  noticeDays: integer("notice_days").notNull().default(60),
  renewalOption: text("renewal_option").notNull().default(""),
  status: text("status").notNull().default("active"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull().default(""),
})

export const leasePayments = pgTable("lease_payments", {
  id: text("id").primaryKey(),
  leaseId: text("lease_id").notNull(),
  period: text("period").notNull(),
  dueDate: text("due_date").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  kind: text("kind").notNull().default("rent"),
  status: text("status").notNull().default("due"),
  paidAt: text("paid_at"),
  method: text("method"),
  receipt: text("receipt"),
  reminderSentAt: text("reminder_sent_at"),
  createdAt: text("created_at").notNull(),
})

export const passwordResetTokens = pgTable("password_reset_tokens", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull(),
  expiresAt: text("expires_at").notNull(),
  usedAt: text("used_at"),
  createdAt: text("created_at").notNull(),
})

export const agentAvailability = pgTable("agent_availability", {
  userId: text("user_id").primaryKey(),
  status: text("status").notNull().default("offline"),
  areas: jsonb("areas").$type<string[]>().notNull().default([]),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  lastCheckInAt: text("last_check_in_at"),
  updatedAt: text("updated_at").notNull(),
})

export const agentCheckins = pgTable("agent_checkins", {
  id: text("id").primaryKey(),
  agentUserId: text("agent_user_id").notNull(),
  propertyId: text("property_id"),
  lat: doublePrecision("lat"),
  lng: doublePrecision("lng"),
  accuracyM: doublePrecision("accuracy_m"),
  kind: text("kind").notNull().default("gps"),
  note: text("note").notNull().default(""),
  createdAt: text("created_at").notNull(),
})

export const referrals = pgTable("referrals", {
  id: text("id").primaryKey(),
  code: text("code").notNull().unique(),
  ownerUserId: text("owner_user_id").notNull(),
  ownerName: text("owner_name").notNull(),
  label: text("label").notNull().default(""),
  clicks: integer("clicks").notNull().default(0),
  signups: integer("signups").notNull().default(0),
  conversions: integer("conversions").notNull().default(0),
  createdAt: text("created_at").notNull(),
})

export const referralEvents = pgTable("referral_events", {
  id: text("id").primaryKey(),
  referralCode: text("referral_code").notNull(),
  kind: text("kind").notNull(),
  actorUserId: text("actor_user_id"),
  leadId: text("lead_id"),
  valueEtb: bigint("value_etb", { mode: "number" }),
  createdAt: text("created_at").notNull(),
})

export const wallets = pgTable("wallets", {
  userId: text("user_id").primaryKey(),
  balanceEtb: bigint("balance_etb", { mode: "number" }).notNull().default(0),
  pendingEtb: bigint("pending_etb", { mode: "number" }).notNull().default(0),
  updatedAt: text("updated_at").notNull(),
})

export const walletTransactions = pgTable("wallet_transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  kind: text("kind").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  status: text("status").notNull().default("posted"),
  reference: text("reference"),
  memo: text("memo").notNull().default(""),
  createdAt: text("created_at").notNull(),
})

export const commissionSplits = pgTable("commission_splits", {
  id: text("id").primaryKey(),
  dealId: text("deal_id").notNull(),
  propertyId: text("property_id"),
  propertyTitle: text("property_title").notNull(),
  grossEtb: bigint("gross_etb", { mode: "number" }).notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: text("created_at").notNull(),
  settledAt: text("settled_at"),
})

export const commissionEntries = pgTable("commission_entries", {
  id: text("id").primaryKey(),
  splitId: text("split_id").notNull(),
  partyUserId: text("party_user_id"),
  partyName: text("party_name").notNull(),
  role: text("role").notNull(),
  percent: doublePrecision("percent").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  paidEtb: bigint("paid_etb", { mode: "number" }).notNull().default(0),
  status: text("status").notNull().default("pending"),
  walletTxId: text("wallet_tx_id"),
})

export const reservations = pgTable("reservations", {
  id: text("id").primaryKey(),
  unitId: text("unit_id"),
  propertyId: text("property_id"),
  projectId: text("project_id"),
  propertyTitle: text("property_title").notNull(),
  unitLabel: text("unit_label").notNull().default(""),
  userId: text("user_id").notNull(),
  userName: text("user_name").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull().default(0),
  status: text("status").notNull().default("held"),
  expiresAt: text("expires_at"),
  createdAt: text("created_at").notNull(),
})

export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  plan: text("plan").notNull(),
  status: text("status").notNull().default("active"),
  priceEtb: bigint("price_etb", { mode: "number" }).notNull(),
  period: text("period").notNull().default("monthly"),
  startedAt: text("started_at").notNull(),
  renewsAt: text("renews_at").notNull(),
  createdAt: text("created_at").notNull(),
})

export const boosts = pgTable("boosts", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  propertyTitle: text("property_title").notNull(),
  userId: text("user_id").notNull(),
  tier: text("tier").notNull(),
  days: integer("days").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  status: text("status").notNull().default("active"),
  startsAt: text("starts_at").notNull(),
  expiresAt: text("expires_at").notNull(),
  createdAt: text("created_at").notNull(),
})

export const creditLedger = pgTable("credit_ledger", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  delta: integer("delta").notNull(),
  reason: text("reason").notNull(),
  reference: text("reference"),
  createdAt: text("created_at").notNull(),
})

export const userBadges = pgTable("user_badges", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  badge: text("badge").notNull(),
  grantedBy: text("granted_by"),
  grantedAt: text("granted_at").notNull(),
  expiresAt: text("expires_at"),
})

export const reviews = pgTable("reviews", {
  id: text("id").primaryKey(),
  targetType: text("target_type").notNull(),
  targetId: text("target_id").notNull(),
  authorUserId: text("author_user_id").notNull(),
  authorName: text("author_name").notNull(),
  rating: integer("rating").notNull(),
  title: text("title").notNull().default(""),
  body: text("body").notNull(),
  status: text("status").notNull().default("pending"),
  moderatedBy: text("moderated_by"),
  moderatedAt: text("moderated_at"),
  createdAt: text("created_at").notNull(),
})

export const conversations = pgTable("conversations", {
  id: text("id").primaryKey(),
  propertyId: text("property_id"),
  propertyTitle: text("property_title"),
  subject: text("subject").notNull().default(""),
  participantA: text("participant_a").notNull(),
  participantB: text("participant_b").notNull(),
  aliases: jsonb("aliases").$type<Record<string, string>>().notNull().default({}),
  createdAt: text("created_at").notNull(),
  lastMessageAt: text("last_message_at").notNull(),
})

export const messages = pgTable("messages", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull(),
  senderId: text("sender_id").notNull(),
  body: text("body").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: text("created_at").notNull(),
})

export const paymentIntents = pgTable("payment_intents", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull(),
  reference: text("reference").notNull().unique(),
  idempotencyKey: text("idempotency_key").notNull().unique(),
  userId: text("user_id").notNull(),
  amountEtb: bigint("amount_etb", { mode: "number" }).notNull(),
  currency: text("currency").notNull().default("ETB"),
  status: text("status").notNull().default("pending"),
  purpose: text("purpose").notNull().default("general"),
  checkoutUrl: text("checkout_url"),
  webhookPayload: jsonb("webhook_payload").$type<Record<string, unknown> | null>(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

/** Admin-entered gateway credentials, sealed with AES-256-GCM by src/lib/payment-credentials.ts. */
export const paymentGatewayCredentials = pgTable(
  "payment_gateway_credentials",
  {
    provider: text("provider").notNull(),
    envName: text("env_name").notNull(),
    ciphertext: text("ciphertext").notNull(),
    iv: text("iv").notNull(),
    authTag: text("auth_tag").notNull(),
    hint: text("hint").notNull(),
    updatedBy: text("updated_by"),
    updatedAt: text("updated_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.provider, table.envName] })],
)

/** Sale agreements drafted from reservations and completed through the e-signature flow. */
export const contracts = pgTable("contracts", {
  id: text("id").primaryKey(),
  reservationId: text("reservation_id"),
  propertyId: text("property_id"),
  propertySlug: text("property_slug").notNull().default(""),
  title: text("title").notNull(),
  location: text("location").notNull().default(""),
  image: text("image").notNull().default(""),
  beds: integer("beds").notNull().default(0),
  baths: integer("baths").notNull().default(0),
  areaSqm: doublePrecision("area_sqm").notNull().default(0),
  seller: text("seller").notNull().default(""),
  ownerId: text("owner_id").notNull(),
  listingAgentId: text("listing_agent_id"),
  buyerId: text("buyer_id").notNull(),
  buyerName: text("buyer_name").notNull(),
  buyerPhone: text("buyer_phone").notNull().default(""),
  buyerEmail: text("buyer_email").notNull().default(""),
  buyerIdType: text("buyer_id_type").notNull().default("National ID"),
  buyerIdentityVerified: boolean("buyer_identity_verified").notNull().default(false),
  priceEtb: bigint("price_etb", { mode: "number" }).notNull(),
  reservationEtb: bigint("reservation_etb", { mode: "number" }).notNull().default(0),
  amountDueEtb: bigint("amount_due_etb", { mode: "number" }).notNull(),
  paymentType: text("payment_type").notNull().default("Sale agreement"),
  kind: text("kind").notNull().default("sale"),
  meta: jsonb("meta").$type<Record<string, unknown>>(),
  contractDate: text("contract_date").notNull(),
  completionDate: text("completion_date").notNull(),
  commission: jsonb("commission")
    .$type<{ ownerPct: number; listingAgentPct: number; buyerAgentPct: number; platformPct: number }>()
    .notNull(),
  status: text("status").notNull().default("review"),
  signatureMethod: text("signature_method"),
  signatureImage: text("signature_image"),
  signerName: text("signer_name"),
  signedAt: text("signed_at"),
  paymentMethod: text("payment_method"),
  paymentAmountEtb: bigint("payment_amount_etb", { mode: "number" }),
  paymentReference: text("payment_reference"),
  paidAt: text("paid_at"),
  paymentDueAt: text("payment_due_at"),
  otpHash: text("otp_hash"),
  otpExpiresAt: text("otp_expires_at"),
  otpAttempts: integer("otp_attempts").notNull().default(0),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

export const contractEvents = pgTable("contract_events", {
  id: text("id").primaryKey(),
  contractId: text("contract_id").notNull(),
  at: text("at").notNull(),
  actor: text("actor").notNull(),
  label: text("label").notNull(),
})

/**
 * Masked voice/video calls. Signalling (SDP + ICE candidates) is exchanged through
 * polling; the media itself flows directly between the two browsers over WebRTC.
 */
export const callSessions = pgTable("call_sessions", {
  id: text("id").primaryKey(),
  conversationId: text("conversation_id").notNull(),
  callerId: text("caller_id").notNull(),
  calleeId: text("callee_id").notNull(),
  kind: text("kind").notNull().default("video"),
  status: text("status").notNull().default("ringing"),
  offer: jsonb("offer").$type<Record<string, unknown> | null>(),
  answer: jsonb("answer").$type<Record<string, unknown> | null>(),
  callerCandidates: jsonb("caller_candidates").$type<Array<Record<string, unknown>>>().notNull().default([]),
  calleeCandidates: jsonb("callee_candidates").$type<Array<Record<string, unknown>>>().notNull().default([]),
  createdAt: text("created_at").notNull(),
  acceptedAt: text("accepted_at"),
  endedAt: text("ended_at"),
  endReason: text("end_reason"),
})

/** Small key/value store for server-generated secrets and runtime flags (e.g. VAPID keys). */
export const appSettings = pgTable("app_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: text("updated_at").notNull(),
})

/** Browser push subscriptions (one row per browser/device a user enabled). */
export const pushSubscriptions = pgTable("push_subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  endpoint: text("endpoint").notNull().unique(),
  p256dh: text("p256dh").notNull(),
  auth: text("auth").notNull(),
  userAgent: text("user_agent"),
  createdAt: text("created_at").notNull(),
})

/** Sent.dm SMS delivery records, updated by signed webhooks (message.delivered, message.failed, …). */
export const smsMessages = pgTable("sms_messages", {
  id: text("id").primaryKey(),
  provider: text("provider").notNull().default("sentdm"),
  providerMessageId: text("provider_message_id"),
  toPhone: text("to_phone").notNull(),
  template: text("template").notNull(),
  language: text("language").notNull().default("en"),
  body: text("body").notNull(),
  status: text("status").notNull().default("queued"),
  error: text("error"),
  lastEvent: text("last_event"),
  dedupeKey: text("dedupe_key").unique(),
  sandbox: boolean("sandbox").notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})

/** Processed Sent.dm webhook events; primary key is the `webhook-id` header for dedupe. */
export const smsWebhookEvents = pgTable("sms_webhook_events", {
  id: text("id").primaryKey(),
  event: text("event"),
  messageId: text("message_id"),
  createdAt: text("created_at").notNull(),
})

/** One-time codes sent by SMS (phone verification). */
export const otpCodes = pgTable("otp_codes", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  phone: text("phone").notNull(),
  purpose: text("purpose").notNull(),
  codeHash: text("code_hash").notNull(),
  expiresAt: text("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  consumedAt: text("consumed_at"),
  createdAt: text("created_at").notNull(),
})

/**
 * Timed agent dispatch: one row per property assignment request. The top-ranked candidate
 * is notified first; if they do not accept within `fallback_minutes` the cron escalates to
 * the next candidate in `candidate_ids` until someone accepts or the list is exhausted.
 */
export const dispatchTasks = pgTable("dispatch_tasks", {
  id: text("id").primaryKey(),
  propertyId: text("property_id").notNull(),
  leadId: text("lead_id"),
  candidateIds: jsonb("candidate_ids").$type<string[]>().notNull().default([]),
  currentIndex: integer("current_index").notNull().default(0),
  fallbackMinutes: integer("fallback_minutes").notNull().default(10),
  status: text("status").notNull().default("pending"),
  createdBy: text("created_by").notNull(),
  acceptedBy: text("accepted_by"),
  nextEscalationAt: text("next_escalation_at"),
  history: jsonb("history").$type<Array<{ at: string; event: string; agentUserId?: string }>>().notNull().default([]),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
})
