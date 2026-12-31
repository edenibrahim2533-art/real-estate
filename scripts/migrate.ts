import { existsSync, readFileSync } from "node:fs"

// tsx does not load Next.js env files automatically, so pull them in before importing the db client.
for (const file of [".env.development.local", ".env.local", ".env"]) {
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/)
    if (!match) continue
    const key = match[1]
    let value = match[2].trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

/**
 * Idempotent schema management. Every statement must be safe to re-run so the
 * same script can initialise a fresh Neon database or upgrade an existing one.
 */
const statements: string[] = [
  /* --------------------------- Owner account types ------------------------------ */
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS account_type text NOT NULL DEFAULT 'individual'`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name text`,
  /* ----------------------------- Phase 1 extensions ----------------------------- */
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_enabled boolean NOT NULL DEFAULT false`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_secret text`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS mfa_recovery_codes jsonb`,
  `ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by_code text`,
  `ALTER TABLE properties ADD COLUMN IF NOT EXISTS fingerprint text`,
  `CREATE INDEX IF NOT EXISTS properties_fingerprint_idx ON properties (fingerprint)`,
  `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS seq bigserial`,
  `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS prev_hash text`,
  `ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS hash text`,
  `CREATE INDEX IF NOT EXISTS audit_logs_seq_idx ON audit_logs (seq)`,
  `CREATE TABLE IF NOT EXISTS password_reset_tokens (
    token_hash text PRIMARY KEY,
    user_id text NOT NULL,
    expires_at text NOT NULL,
    used_at text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS password_reset_user_idx ON password_reset_tokens (user_id)`,

  /* --------------------------- Rental management (Phase 2) ---------------------- */
  `CREATE TABLE IF NOT EXISTS leases (
    id text PRIMARY KEY,
    property_id text NOT NULL,
    property_title text NOT NULL,
    unit_label text NOT NULL,
    tenant_id text NOT NULL,
    tenant_name text NOT NULL,
    owner_id text NOT NULL,
    owner_name text NOT NULL DEFAULT '',
    agent_user_id text,
    agent_name text,
    rent_etb bigint NOT NULL,
    deposit_etb bigint NOT NULL,
    start_date text NOT NULL,
    end_date text NOT NULL,
    notice_days integer NOT NULL DEFAULT 60,
    renewal_option text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'active',
    created_at text NOT NULL,
    updated_at text NOT NULL DEFAULT ''
  )`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS owner_name text NOT NULL DEFAULT ''`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS agent_user_id text`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS agent_name text`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS notice_days integer NOT NULL DEFAULT 60`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS renewal_option text NOT NULL DEFAULT ''`,
  `ALTER TABLE leases ADD COLUMN IF NOT EXISTS updated_at text NOT NULL DEFAULT ''`,
  `CREATE INDEX IF NOT EXISTS leases_tenant_idx ON leases (tenant_id, status)`,
  `CREATE INDEX IF NOT EXISTS leases_owner_idx ON leases (owner_id, status)`,
  `CREATE INDEX IF NOT EXISTS leases_agent_idx ON leases (agent_user_id, status)`,
  `CREATE TABLE IF NOT EXISTS lease_payments (
    id text PRIMARY KEY,
    lease_id text NOT NULL,
    period text NOT NULL,
    due_date text NOT NULL,
    amount_etb bigint NOT NULL,
    kind text NOT NULL DEFAULT 'rent',
    status text NOT NULL DEFAULT 'due',
    paid_at text,
    method text,
    receipt text,
    reminder_sent_at text,
    created_at text NOT NULL
  )`,
  `ALTER TABLE lease_payments ADD COLUMN IF NOT EXISTS reminder_sent_at text`,
  `CREATE INDEX IF NOT EXISTS lease_payments_lease_idx ON lease_payments (lease_id, due_date)`,

  /* --------------------- Agent availability & check-ins ------------------------- */
  `CREATE TABLE IF NOT EXISTS agent_availability (
    user_id text PRIMARY KEY,
    status text NOT NULL DEFAULT 'offline',
    areas jsonb NOT NULL DEFAULT '[]'::jsonb,
    lat double precision,
    lng double precision,
    last_check_in_at text,
    updated_at text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS agent_checkins (
    id text PRIMARY KEY,
    agent_user_id text NOT NULL,
    property_id text,
    lat double precision,
    lng double precision,
    accuracy_m double precision,
    kind text NOT NULL DEFAULT 'gps',
    note text NOT NULL DEFAULT '',
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS agent_checkins_agent_idx ON agent_checkins (agent_user_id, created_at)`,

  /* ------------------------------ Referrals ------------------------------------- */
  `CREATE TABLE IF NOT EXISTS referrals (
    id text PRIMARY KEY,
    code text NOT NULL UNIQUE,
    owner_user_id text NOT NULL,
    owner_name text NOT NULL,
    label text NOT NULL DEFAULT '',
    clicks integer NOT NULL DEFAULT 0,
    signups integer NOT NULL DEFAULT 0,
    conversions integer NOT NULL DEFAULT 0,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS referrals_owner_idx ON referrals (owner_user_id)`,
  `CREATE TABLE IF NOT EXISTS referral_events (
    id text PRIMARY KEY,
    referral_code text NOT NULL,
    kind text NOT NULL,
    actor_user_id text,
    lead_id text,
    value_etb bigint,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS referral_events_code_idx ON referral_events (referral_code)`,

  /* -------------------- Wallets & commission ledger ----------------------------- */
  `CREATE TABLE IF NOT EXISTS wallets (
    user_id text PRIMARY KEY,
    balance_etb bigint NOT NULL DEFAULT 0,
    pending_etb bigint NOT NULL DEFAULT 0,
    updated_at text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS wallet_transactions (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    kind text NOT NULL,
    amount_etb bigint NOT NULL,
    status text NOT NULL DEFAULT 'posted',
    reference text,
    memo text NOT NULL DEFAULT '',
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS wallet_tx_user_idx ON wallet_transactions (user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS commission_splits (
    id text PRIMARY KEY,
    deal_id text NOT NULL,
    property_id text,
    property_title text NOT NULL,
    gross_etb bigint NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    created_at text NOT NULL,
    settled_at text
  )`,
  `CREATE TABLE IF NOT EXISTS commission_entries (
    id text PRIMARY KEY,
    split_id text NOT NULL,
    party_user_id text,
    party_name text NOT NULL,
    role text NOT NULL,
    percent double precision NOT NULL,
    amount_etb bigint NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    wallet_tx_id text
  )`,
  `CREATE INDEX IF NOT EXISTS commission_entries_split_idx ON commission_entries (split_id)`,

  /* ------------------------------ Reservations ---------------------------------- */
  `CREATE TABLE IF NOT EXISTS reservations (
    id text PRIMARY KEY,
    unit_id text,
    property_id text,
    project_id text,
    property_title text NOT NULL,
    unit_label text NOT NULL DEFAULT '',
    user_id text NOT NULL,
    user_name text NOT NULL,
    amount_etb bigint NOT NULL DEFAULT 0,
    status text NOT NULL DEFAULT 'held',
    expires_at text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS reservations_user_idx ON reservations (user_id, status)`,

  /* ----------------------------- Monetisation ----------------------------------- */
  `CREATE TABLE IF NOT EXISTS subscriptions (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    plan text NOT NULL,
    status text NOT NULL DEFAULT 'active',
    price_etb bigint NOT NULL,
    period text NOT NULL DEFAULT 'monthly',
    started_at text NOT NULL,
    renews_at text NOT NULL,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS subscriptions_user_idx ON subscriptions (user_id, status)`,
  `CREATE TABLE IF NOT EXISTS boosts (
    id text PRIMARY KEY,
    property_id text NOT NULL,
    property_title text NOT NULL,
    user_id text NOT NULL,
    tier text NOT NULL,
    days integer NOT NULL,
    amount_etb bigint NOT NULL,
    status text NOT NULL DEFAULT 'active',
    starts_at text NOT NULL,
    expires_at text NOT NULL,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS boosts_user_idx ON boosts (user_id, status)`,
  `CREATE TABLE IF NOT EXISTS credit_ledger (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    delta integer NOT NULL,
    reason text NOT NULL,
    reference text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS credit_ledger_user_idx ON credit_ledger (user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS user_badges (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    badge text NOT NULL,
    granted_by text,
    granted_at text NOT NULL,
    expires_at text
  )`,
  `CREATE INDEX IF NOT EXISTS user_badges_user_idx ON user_badges (user_id)`,

  /* -------------------------------- Reviews ------------------------------------- */
  `CREATE TABLE IF NOT EXISTS reviews (
    id text PRIMARY KEY,
    target_type text NOT NULL,
    target_id text NOT NULL,
    author_user_id text NOT NULL,
    author_name text NOT NULL,
    rating integer NOT NULL,
    title text NOT NULL DEFAULT '',
    body text NOT NULL,
    status text NOT NULL DEFAULT 'pending',
    moderated_by text,
    moderated_at text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS reviews_target_idx ON reviews (target_type, target_id, status)`,

  /* ----------------------------- Masked chat ------------------------------------ */
  `CREATE TABLE IF NOT EXISTS conversations (
    id text PRIMARY KEY,
    property_id text,
    property_title text,
    subject text NOT NULL DEFAULT '',
    participant_a text NOT NULL,
    participant_b text NOT NULL,
    aliases jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at text NOT NULL,
    last_message_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS conversations_a_idx ON conversations (participant_a)`,
  `CREATE INDEX IF NOT EXISTS conversations_b_idx ON conversations (participant_b)`,
  `CREATE TABLE IF NOT EXISTS messages (
    id text PRIMARY KEY,
    conversation_id text NOT NULL,
    sender_id text NOT NULL,
    body text NOT NULL,
    read boolean NOT NULL DEFAULT false,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS messages_conversation_idx ON messages (conversation_id, created_at)`,

  /* ------------------------- Payment intents (Phase 2) -------------------------- */
  `CREATE TABLE IF NOT EXISTS payment_intents (
    id text PRIMARY KEY,
    provider text NOT NULL,
    reference text NOT NULL UNIQUE,
    idempotency_key text NOT NULL UNIQUE,
    user_id text NOT NULL,
    amount_etb bigint NOT NULL,
    currency text NOT NULL DEFAULT 'ETB',
    status text NOT NULL DEFAULT 'pending',
    purpose text NOT NULL DEFAULT 'general',
    checkout_url text,
    webhook_payload jsonb,
    created_at text NOT NULL,
    updated_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS payment_intents_user_idx ON payment_intents (user_id, created_at)`,
  `ALTER TABLE payment_intents ADD COLUMN IF NOT EXISTS purpose text NOT NULL DEFAULT 'general'`,

  /* --------------------- Payment gateway credential vault ---------------------- */
  `CREATE TABLE IF NOT EXISTS payment_gateway_credentials (
    provider text NOT NULL,
    env_name text NOT NULL,
    ciphertext text NOT NULL,
    iv text NOT NULL,
    auth_tag text NOT NULL,
    hint text NOT NULL,
    updated_by text,
    updated_at text NOT NULL,
    PRIMARY KEY (provider, env_name)
  )`,

  /* ------------------- Electronic contracts (e-signature) ---------------------- */
  `CREATE TABLE IF NOT EXISTS contracts (
    id text PRIMARY KEY,
    reservation_id text,
    property_id text,
    property_slug text NOT NULL DEFAULT '',
    title text NOT NULL,
    location text NOT NULL DEFAULT '',
    image text NOT NULL DEFAULT '',
    beds integer NOT NULL DEFAULT 0,
    baths integer NOT NULL DEFAULT 0,
    area_sqm double precision NOT NULL DEFAULT 0,
    seller text NOT NULL DEFAULT '',
    owner_id text NOT NULL,
    listing_agent_id text,
    buyer_id text NOT NULL,
    buyer_name text NOT NULL,
    buyer_phone text NOT NULL DEFAULT '',
    buyer_email text NOT NULL DEFAULT '',
    buyer_id_type text NOT NULL DEFAULT 'National ID',
    buyer_identity_verified boolean NOT NULL DEFAULT false,
    price_etb bigint NOT NULL,
    reservation_etb bigint NOT NULL DEFAULT 0,
    amount_due_etb bigint NOT NULL,
    payment_type text NOT NULL DEFAULT 'Sale agreement',
    contract_date text NOT NULL,
    completion_date text NOT NULL,
    commission jsonb NOT NULL,
    status text NOT NULL DEFAULT 'review',
    signature_method text,
    signature_image text,
    signer_name text,
    signed_at text,
    payment_method text,
    payment_amount_etb bigint,
    payment_reference text,
    paid_at text,
    payment_due_at text,
    otp_hash text,
    otp_expires_at text,
    otp_attempts integer NOT NULL DEFAULT 0,
    created_at text NOT NULL,
    updated_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS contracts_buyer_idx ON contracts (buyer_id, status)`,
  `CREATE INDEX IF NOT EXISTS contracts_owner_idx ON contracts (owner_id, status)`,
  `CREATE INDEX IF NOT EXISTS contracts_agent_idx ON contracts (listing_agent_id, status)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS contracts_reservation_idx ON contracts (reservation_id) WHERE reservation_id IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS contract_events (
    id text PRIMARY KEY,
    contract_id text NOT NULL,
    at text NOT NULL,
    actor text NOT NULL,
    label text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS contract_events_contract_idx ON contract_events (contract_id, at)`,
  `CREATE TABLE IF NOT EXISTS call_sessions (
    id text PRIMARY KEY,
    conversation_id text NOT NULL,
    caller_id text NOT NULL,
    callee_id text NOT NULL,
    kind text NOT NULL DEFAULT 'video',
    status text NOT NULL DEFAULT 'ringing',
    offer jsonb,
    answer jsonb,
    caller_candidates jsonb NOT NULL DEFAULT '[]'::jsonb,
    callee_candidates jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_at text NOT NULL,
    accepted_at text,
    ended_at text,
    end_reason text
  )`,
  `CREATE INDEX IF NOT EXISTS call_sessions_caller_idx ON call_sessions (caller_id, status)`,
  `CREATE INDEX IF NOT EXISTS call_sessions_callee_idx ON call_sessions (callee_id, status)`,
  `CREATE INDEX IF NOT EXISTS call_sessions_conversation_idx ON call_sessions (conversation_id, created_at)`,
  /* ------------------------- Offer negotiation + attribution ------------------------- */
  `ALTER TABLE offers ADD COLUMN IF NOT EXISTS counter_amount_etb bigint`,
  `ALTER TABLE offers ADD COLUMN IF NOT EXISTS updated_at text`,
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS agent_user_id text`,
  `ALTER TABLE leads ADD COLUMN IF NOT EXISTS referral_code text`,
  /* --------------------------- Off-plan construction tracking ------------------------- */
  `CREATE TABLE IF NOT EXISTS project_milestones (
    id text PRIMARY KEY,
    project_id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'planned',
    planned_date text,
    completed_at text,
    progress_percent integer NOT NULL DEFAULT 0,
    sort_order integer NOT NULL DEFAULT 0,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS project_milestones_project_idx ON project_milestones (project_id, sort_order)`,
  /* --------------------------- Ethiopian address fields --------------------------- */
  // Structured address fields live in the existing location JSONB. Legacy rows only get the
  // region inferred from the city they already carry; woreda/kebele stay for the owner to add.
  `UPDATE properties
     SET location = location || jsonb_build_object('region', 'Addis Ababa')
   WHERE location->>'region' IS NULL
     AND lower(trim(location->>'city')) = 'addis ababa'`,
  `UPDATE properties
     SET location = location || jsonb_build_object('region', 'Dire Dawa')
   WHERE location->>'region' IS NULL
     AND lower(trim(location->>'city')) = 'dire dawa'`,
  /* ------------------------ Contract types · push · dispatch ----------------------- */
  `ALTER TABLE contracts ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'sale'`,
  `ALTER TABLE contracts ADD COLUMN IF NOT EXISTS meta jsonb`,
  `CREATE TABLE IF NOT EXISTS app_settings (
    key text PRIMARY KEY,
    value text NOT NULL,
    updated_at text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS push_subscriptions (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    endpoint text NOT NULL UNIQUE,
    p256dh text NOT NULL,
    auth text NOT NULL,
    user_agent text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS push_subscriptions_user_idx ON push_subscriptions (user_id)`,
  `CREATE TABLE IF NOT EXISTS dispatch_tasks (
    id text PRIMARY KEY,
    property_id text NOT NULL,
    lead_id text,
    candidate_ids jsonb NOT NULL DEFAULT '[]'::jsonb,
    current_index integer NOT NULL DEFAULT 0,
    fallback_minutes integer NOT NULL DEFAULT 10,
    status text NOT NULL DEFAULT 'pending',
    created_by text NOT NULL,
    accepted_by text,
    next_escalation_at text,
    history jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_at text NOT NULL,
    updated_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS dispatch_tasks_status_idx ON dispatch_tasks (status, next_escalation_at)`,
  /* ----------------------------- Sent.dm SMS · OTP ------------------------------ */
  `CREATE TABLE IF NOT EXISTS sms_messages (
    id text PRIMARY KEY,
    provider text NOT NULL DEFAULT 'sentdm',
    provider_message_id text,
    to_phone text NOT NULL,
    template text NOT NULL,
    language text NOT NULL DEFAULT 'en',
    body text NOT NULL,
    status text NOT NULL DEFAULT 'queued',
    error text,
    last_event text,
    dedupe_key text UNIQUE,
    sandbox boolean NOT NULL DEFAULT false,
    created_at text NOT NULL,
    updated_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS sms_messages_provider_id_idx ON sms_messages (provider_message_id)`,
  `CREATE INDEX IF NOT EXISTS sms_messages_created_idx ON sms_messages (created_at)`,
  `CREATE TABLE IF NOT EXISTS sms_webhook_events (
    id text PRIMARY KEY,
    event text,
    message_id text,
    created_at text NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS otp_codes (
    id text PRIMARY KEY,
    user_id text NOT NULL,
    phone text NOT NULL,
    purpose text NOT NULL,
    code_hash text NOT NULL,
    expires_at text NOT NULL,
    attempts integer NOT NULL DEFAULT 0,
    consumed_at text,
    created_at text NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS otp_codes_user_idx ON otp_codes (user_id, purpose, created_at)`,
  /* ------------------------- Milestone commission releases ------------------------- */
  `ALTER TABLE commission_entries ADD COLUMN IF NOT EXISTS paid_etb bigint NOT NULL DEFAULT 0`,
  `UPDATE commission_entries SET paid_etb = amount_etb WHERE status = 'settled' AND paid_etb = 0`,
]

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set")
  }
  const { pool } = await import("../src/lib/db")

  for (const statement of statements) {
    await pool.query(statement)
  }

  const { rows } = await pool.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
  )
  console.log(`migrate complete — ${rows.length} tables: ${rows.map((row) => row.table_name).join(", ")}`)
  await pool.end()
  process.exit(0)
}

main().catch((error) => {
  console.error("migrate failed", error)
  process.exit(1)
})
