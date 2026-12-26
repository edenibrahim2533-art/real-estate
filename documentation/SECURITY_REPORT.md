# EthioEstate — Security Report

**Scope:** the Next.js application, API handlers and Neon Postgres backend in this repository.
**Last reviewed:** 26 December 2026.

## 1. Implemented controls

| Area | Control | Location |
| --- | --- | --- |
| Password storage | scrypt with per-user random salt, timing-safe comparison | `src/lib/password.ts` |
| Sessions | 256-bit opaque tokens, DB-backed, 30-day expiry, HttpOnly cookie, Bearer support, logout revocation | `src/lib/data-store.ts`, `src/lib/session-cookie.ts` |
| MFA | TOTP (RFC 6238) + 8 single-use recovery codes hashed with SHA-256; gate before session creation | `src/lib/mfa.ts`, `/api/auth/mfa`, `/api/auth/login` |
| Password reset | 32-byte token stored as SHA-256 digest, 30-minute expiry, single use, revokes sessions | `src/lib/security-store.ts`, `/api/auth/password/*` |
| Brute-force / abuse | Fixed-window rate limits on login (10/15 min/IP+email), register (20/15 min), forgot (5/15 min), reset (10/15 min), MFA enrol, uploads (30/10 min), referral clicks (60/min) | `src/lib/rate-limit.ts` |
| Authorization | Role guards on `/admin`, `/owner`, `/agent`, `/agency`, `/customer`, `/tenant` layouts; per-handler role + ownership checks | `src/lib/auth.ts`, `src/lib/api-helpers.ts` |
| Listing governance | Field allowlist on listing updates; only moderators can change `status`, `featured`, `cartaVerified`; content edits return listings to `pending_review`; public reads are published-only | `/api/properties/[id]`, `catalogue.ts` |
| Input validation | Type, length, range and cross-field validation on every mutating handler (amounts, dates, percentages summing to 100, co-ordinates, hold hours 1–168, etc.) | `/api/**` |
| SQL injection | Parameterised queries via Drizzle ORM / `sql` template parameters only | `src/lib/*-store.ts` |
| Uploads | MIME allowlist (JPEG/PNG/WebP/PDF), 5–10 MB caps, server-generated random keys, path traversal guard on GET | `src/lib/storage.ts`, `/api/uploads` |
| Payments | Idempotent intents by SHA-256 key; HMAC-SHA256 webhook verification with timing-safe compare; fail-closed when credentials absent; only verified webhooks can mark paid (once) | `src/lib/payments.ts` |
| Commissions & wallets | Advisory-lock serialised wallet movements; insufficient-balance rejection; one-time split settlement; largest-remainder integer rounding | `src/lib/finance-store.ts` |
| Audit trail | Hash-chained `audit_logs` (SHA-256 over canonical JSON, advisory-locked append), admin-only read, live chain verification | `src/lib/audit-chain.ts`, `/api/audit` |
| Chat privacy | Masked aliases derived from a SHA-256 of the user id; no email/phone exposed in conversations | `src/lib/chat-store.ts` |
| Headers | `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `X-Frame-Options`, `Permissions-Policy`, `Content-Security-Policy-Report-Only` | `next.config.ts` |
| Offline cache | Service worker caches only same-origin GET responses; excludes authenticated `/api/*` except public published catalogue | `public/sw.js` |
| Cron | `/api/cron/*` requires `Authorization: Bearer $CRON_SECRET` when configured | `/api/cron/*` |

## 2. Verification performed

- End-to-end smoke suite (36 checks): auth, password reset, MFA challenge/recovery, upload
  allow/deny, lease payment, chat, reviews + moderation, availability/check-ins, dispatch,
  referrals, wallet, commission create/settle/double-settle, blocked payments and webhook refusal.
- Unit tests (25): TOTP RFC 6238 vector and window, audit hash determinism + key-order
  independence, fingerprint/distance, commission rounding, rent schedule, performance score,
  valuation/yield math, rate limiter.
- Manual header inspection and role guards verified in previous TEST_REPORT sections.

## 3. Residual risks and open items

| Risk | Status | Recommendation |
| --- | --- | --- |
| CSP is report-only and permits `'unsafe-inline'`/`'unsafe-eval'` for Next.js dev ergonomics | Open | Move to nonce-based `script-src` and switch to enforcing `Content-Security-Policy` after reviewing reports. |
| Rate limiter is in-memory (per server instance) | Accepted for single instance | Back it with Upstash Redis or Vercel Firewall for multi-region/multi-instance. |
| Password reset email delivery | Dev returns the link; production needs provider | Connect Resend (or SMTP) and send the link instead of echoing it in non-production. |
| Payment provider adapters lack live checkout redirect logic | Blocked | Implement provider-specific redirect once credentials are supplied. |
| Contracts e-signature is not legally accredited; OTP delivery is demo-only | Known limitation | Integrate an SMS OTP provider and e-signature vendor before production use. |
| No RLS — authorization is application-level | By design on Neon + Drizzle | Ensure every new query uses `requireApiUser` and ownership filters; consider RLS if direct DB access is ever exposed. |
| Backups drill not documented | Partial | Neon point-in-time restore is enabled; document a quarterly restore drill. |

## 4. Secrets handling

No secrets are committed. Credentials are provided through Vercel project environment variables
(`DATABASE_URL`, `AWS_*`, payment provider variables, `CRON_SECRET`). The audit chain and the
demo seed never store credentials.
