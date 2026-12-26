# EthioEstate — Handover Report

**Date:** 26 December 2026
**Baseline:** Real Estate Marketplace — Complete Software Development Proposal & System Requirements
(Website + Android + iOS, three phases). Tenant/maintenance portal is out of scope per client instruction.

## 1. What was delivered in this phase-completion pass

### Phase 1 — Marketplace foundation (completed except externally blocked items)

| Requirement | Outcome |
| --- | --- |
| Unified backend for web/Android/iOS | Single Next.js API + Neon Postgres (41 tables). |
| Password reset | Token-based reset (`/forgot-password`, `/reset-password`, `/api/auth/password/*`), SHA-256-at-rest tokens, 30-min expiry, session revocation. |
| MFA | TOTP authenticator enrolment/verification/disable + 8 recovery codes; login MFA challenge; Settings panel UI. |
| Immutable audit | Hash-chained `audit_logs` with advisory-locked appends and live verification on `GET /api/audit`. |
| Duplicate-listing detection | Normalised title + price + **coordinates ≤75 m** + **image-set fingerprint** + listing fingerprint; all signals returned to moderator. |
| Freshness / proof-of-life scheduler | `vercel.json` cron schedules; `/api/cron/maintenance` covers proof-of-life, lease reminders, reservation expiry, boost expiry, session pruning. |
| File uploads | S3-compatible upload API (`/api/uploads`) with MIME/size allowlist (JPEG/PNG/WebP ≤5 MB, PDF ≤10 MB, MP4/WebM ≤60 MB), per-user keys and streaming GET with byte-range (`206`) support; bucket `ethioestate-uploads` provisioned. |
| 360° tours & video walkthroughs | Dashboard listing form uploads photos, equirectangular 360° panoramas, and a video walkthrough + poster (`listing` / `tour` / `video` categories), saved into `properties.media` on create and update; public viewers expose the 360° and Video Tour tabs from uploaded media. |
| Offline / low-bandwidth | Service worker (`public/sw.js`), offline page, production registration. |
| Security headers | Existing headers + **enforcing, nonce-based CSP** issued per request in `src/middleware.ts` (`script-src 'self' 'nonce-…' 'strict-dynamic'`, no inline/eval in production); inline theme script receives the nonce; verified in a production build with zero violations. |
| Rate limiting | Login, register, forgot/reset, MFA, uploads, referrals. |
| Ethiopian calendar & bilingual | Ethiopian date shown alongside Gregorian across live panels. EN/AM dictionaries at full parity (546/546 keys), language persisted (`ee_lang` cookie + `localStorage`, `<html lang>` synced), Noto Sans Ethiopic fallback across font stacks; public header/footer, landing, hero search, listing cards, search, map, agents, projects, agencies and developers index pages localized. Long-form detail pages remain English-first fixture copy. |
| Carta registry verification | Remains moderator-approval only (external registry access **blocked**). |

### Phase 2 — Scale and finance

| Requirement | Outcome |
| --- | --- |
| Rental management | Leases API + generated monthly rent schedule + deposit, receipts, renewal requests, renewals (+5% default), reminders/overdue sweep; wired tenant, owner, agent and admin screens. |
| Agent availability, proximity dispatch, timed fallback, GPS check-in | Availability + service areas API, GPS check-ins, ranked dispatch plan with timed fallback; wired agent availability & dispatch pages. |
| Agent referrals, assignment history, performance | Referral codes/links with click/sign-up/deal attribution (registration + public tracking), weighted 0–100 performance score and league table; wired agent/admin pages. |
| Offers & reservations | Reservation holds with expiry, unit hold integration, conversion/cancellation; wired customer/agent/admin. |
| Reservation wallet & four-party commission split | Wallets with atomic movements and payouts; commission splits with largest-remainder integer rounding, one-time settlement crediting linked wallets; wired agent/admin commissions. |
| Monetisation | Subscription plans & lifecycle, listing boosts with expiry and featured placement, lead-credit packs and ledger, agent badges; wired agent/agency/admin pages. |
| Moderated reviews & ratings | Reviews API with one-per-author guard, moderation queue, rating summaries; wired customer/agency/admin screens. |
| Masked in-app chat | Conversations/messages API with hashed masked aliases, read tracking, notifications, polling inbox; wired all portal message pages + `/messages`. |
| Masked voice/video calls & live video co-touring | WebRTC calls inside masked conversations: `call_sessions` signalling store (`src/lib/call-store.ts`, row-locked, sanitised SDP/ICE), `/api/calls` + `/api/calls/[id]`, call overlay (mute, camera toggle, timer) on every message page, incoming/ongoing call banners, and live co-tour pages (`/customer/cotour`, `/agency/cotour`) with recent-call history. Media is peer-to-peer and never recorded; public STUN is used (add TURN for restrictive networks). |
| CRM analytics, reports, exports | Role-scoped summary + pipeline by stage, CSV exports for listings, leads, leases; wired admin/agency/agent/owner reports. |
| Bilingual e-signature contracts | Existing review → OTP → signature → payment flow retained; SMS OTP provider delivery remains external. |
| Payment gateways | Provider registry + idempotent intents + HMAC-SHA256 webhook verification, **fail-closed**; adapters report missing credentials. **Blocked on merchant credentials.** |

### Phase 3 — Intelligence and handover

| Requirement | Outcome |
| --- | --- |
| Price-per-m² valuation & rental-yield analytics | Computed from live listings: price/m², comparable median, ±10% estimate range, position vs market, gross/net yield, sub-city market summary; wired tenant/owner intelligence screens. |
| Post-lease tenant portal incl. maintenance | Out of scope — removed earlier at client instruction. |
| Testing & handover | 71 Vitest unit tests across 10 files, 36-check general smoke suite + 30-check calls smoke (`scripts/smoke-calls.mjs`), GitHub Actions CI (typecheck + tests + build), live two-session browser verification of calls, live portal/project page verification, and the documentation pack below. |

## 2. Documentation pack

| Document | Contents |
| --- | --- |
| `ARCHITECTURE.md` | System context, layers, auth/RBAC, domain modules, client architecture, env vars, quality gates. |
| `API_DOCUMENTATION.md` | All 76 route handlers grouped by domain with auth and payload notes. |
| `DATABASE_SCHEMA.md` | 41 tables, key columns, maintenance commands. |
| `RUN_PROJECT.md` | Local setup, seeding, demo accounts, mobile, cron, troubleshooting. |
| `DEPLOYMENT_GUIDE.md` | Pre-deploy checklist, deploy, post-deploy verification, cron, payments go-live, rollback. |
| `SECURITY_REPORT.md` | Implemented controls, verification, residual risks. |
| `USER_MANUAL.md` | End-user guide for buyers/tenants, owners, agents/agencies, admins. |
| `MOBILE_APPS.md` | Capacitor shell build instructions (existing). |
| `PROJECT_STATUS.md` / `TEST_REPORT.md` | Requirement register and validation evidence (updated). |

## 3. Validation summary

- `pnpm typecheck` — pass.
- `pnpm test` — 71/71 unit tests pass across 10 files (includes media validation, EN/AM locale, project math,
  parity, contract math and the new call helpers).
- Calls API smoke (`node scripts/smoke-calls.mjs`) — 30/30 pass: start, masked aliases, busy
  guard, third-user 404, offer/answer/candidate authorisation and sanitisation, decline, caller
  cancel, idempotent end, history.
- Calls browser verification (two isolated sessions, buyer + agent, stubbed camera): ringing →
  accept → **Live** on both sides with two-way video (480×360, advancing playback) → mute toggle →
  end call closes for the caller and flips the callee to "Ended" → history rows and 0:07 duration
  on `/customer/cotour` and `/agency/cotour`. Tenant `/tenant/market-intelligence` and owner
  `/owner/intelligence` re-checked live.
- `pnpm build` — production build passes; production server serves the strict nonce CSP
  (`script-src 'self' 'nonce-…' 'strict-dynamic'`, no `unsafe-eval`/`unsafe-inline`).
- End-to-end API smoke suite — 36/36 pass (auth, reset, MFA, uploads, leases, chat, reviews,
  availability/dispatch, referrals, wallets, commissions settle + double-settle guard, payment
  blocking + webhook refusal).
- Phase 1 media checks: photo/panorama/poster/video uploads (201), wrong MIME and wrong category
  rejected (400), unauthenticated upload rejected (401), uploads served with `Accept-Ranges` and
  `206 Partial Content` for byte ranges, listing created and updated with 360° + video media,
  public property page renders the 360° and Video Tour tabs from uploaded media.
- Browser verification under the enforcing CSP (production build, Chromium 1366×820): home,
  search/map, property viewer, language toggle and dashboard listing form run with zero CSP
  violations; EN↔አማ switching renders Amharic with Noto Sans Ethiopic and persists across reloads.
- All 31 new/updated page routes return 200 for their role with no error boundary output (earlier
  pass); audit chain verified valid after canonical-key hashing fix and re-chain.

## 4. Items still requiring external input

1. **Payment gateway merchant credentials** (Telebirr, CBE Birr, Chapa, SantimPay) — adapters are
   built and fail closed; live checkout redirect + webhook registration per provider follows
   once credentials are supplied.
2. **Email delivery** for password reset — Dev/preview echoes the reset link; production needs an
   email provider (e.g. Resend/SMTP) to send it.
3. **SMS OTP provider** for e-signature contract codes (currently demo code).
4. **Mobile store builds & signing** — Android Studio/JDK and macOS/Xcode or CI required.
5. **Carta / registry integration** — external authority access.
6. **Rate limiter at scale** — move in-memory limiter to shared store if running multiple instances.
7. **TURN relay for calls (optional)** — calls use public STUN; add a TURN service to
   `ICE_SERVERS` in `src/components/live/call-panel.tsx` if users behind symmetric NAT or strict
   corporate firewalls report one-way/no media.
8. **First-year support terms** — commercial item pending client agreement.

Resolved in the phase 1 completion pass: **CSP enforcement** — replaced the report-only policy
with a per-request nonce CSP set in `src/middleware.ts` and verified it against a production
build (see §1 and §3).

## 5. Recommended next steps

1. Supply payment credentials; implement provider checkout redirects; verify webhooks end to end.
2. Add a real email provider for reset links and transactional notifications.
3. Build and sign Android/iOS artefacts in CI; verify deep links.
4. Add Playwright happy-path tests (register → KYC → listing → approve → public; search → offer →
   reservation → contract; tenant lease → pay → renew).
5. Schedule a Neon restore drill and record the procedure.
6. Extend Amharic copy to the long-form detail pages (`/properties/[id]`, `/projects/[slug]`,
   agency/developer/agent profiles), which currently use curated English fixture text.
7. Note on CSP: per-request nonces require dynamic rendering (root layout reads `headers()` and
   cookies), so pages are regional function renders rather than edge-cached static HTML. Revisit
   with PPR if statically cached marketing HTML becomes a requirement.
