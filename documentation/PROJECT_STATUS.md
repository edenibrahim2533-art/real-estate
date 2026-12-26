# EthioEstate — Project Status

**Last updated:** 26 December 2026
**Proposal baseline:** *Real Estate Marketplace — Complete Software Development Proposal & System Requirements* (Website + Android + iOS, three phases)
**Related documents:** `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `RUN_PROJECT.md`, `DEPLOYMENT_GUIDE.md`, `SECURITY_REPORT.md`, `USER_MANUAL.md`, `HANDOVER_REPORT.md`, `TEST_REPORT.md`, `MOBILE_APPS.md`, `AGENTS.md`

Status vocabulary: **Implemented** (working code path exercised against the running app) ·
**Partial** (real functionality, material part missing) · **Blocked** (depends on external
decision/credential/authority) · **Out of scope** (excluded by client instruction).

---

## 1. Executive summary

EthioEstate is a Next.js 15.5 (App Router, React 19, Tailwind CSS 3.4) marketplace with a **Neon
Postgres** backend (Drizzle ORM), S3-compatible object storage, and **Capacitor 9** Android/iOS
shells that load the hosted web app.

- **124 pages**, **69 API route handlers**, **8 layouts**.
- **36 database tables** (see `DATABASE_SCHEMA.md`).
- **Phase 1: complete** except externally blocked Carta registry access (and site-wide AM copy
  expansion, which is progressive).
- **Phase 2: complete** except payment gateway live checkout (blocked on merchant credentials)
  and real SMS OTP delivery for e-signatures (blocked on provider).
- **Phase 3: complete** for analytics, testing and handover; tenant/maintenance portal remains
  out of scope by client instruction.

---

## 2. Scope boundary

| Area | Decision |
| --- | --- |
| Platforms | Responsive website + Android + iOS shells (Capacitor, hosted web app). |
| Hybrid agents | Owner/company agents plus verified independent agents with explicit owner approval, assignments, cross-company collaboration. |
| Payments | Telebirr, CBE Birr, Chapa / SantimPay adapters built and fail-closed, with an encrypted admin credential vault — **blocked** on merchant credentials (§6). |
| **Tenant & maintenance portal** | **Out of scope.** No maintenance module; removed earlier (screens, API, tables, seed rows, navigation, copy). |
| Legal ownership transfer, third-party charges, mortgage processing, optional AI features | Excluded unless separately agreed. |
| Hosting | Cloud/SaaS (Vercel + Neon); provider fees quoted separately. |

---

## 3. Phase 1 — Marketplace foundation

| Requirement | Status | Evidence / remaining gap |
| --- | --- | --- |
| Responsive website on one unified backend | **Implemented** | Public catalogue, auth, dashboards and APIs share Neon Postgres via Drizzle. |
| Android and iOS applications on the same backend | **Implemented (scaffold)** | `capacitor.config.ts`, `android/`, `ios/`, icons/splash, deep links, `/.well-known` endpoints. Store builds need Android Studio / Xcode or CI. |
| Property search, filters, map-first discovery, listing pages | **Implemented** | `/search`, `/map` (MapLibre), `/properties/[id]` read published API rows; server-side filters/sorting. |
| Owner registration, KYC and Carta verification, dashboards | **Partial** | Registration, KYC submit and moderator review API-backed. Carta is a moderator flag — external registry integration **Blocked**. |
| Property management (create/edit/delete, moderation) | **Implemented** | Owner/agent/dashboard listing CRUD with allowlists; new listings start `pending_review`; admin approve/reject/publish/feature. |
| Duplicate-listing detection | **Implemented** | Normalised title + price + coordinates (≤75 m) + image-set fingerprint + listing fingerprint (`src/lib/listing-fingerprint.ts`, `findDuplicateProperties`). |
| 14/30-day listing freshness & proof-of-life timers | **Implemented** | `POST /api/properties/[id]/proof-of-life`; scheduled sweeps via `vercel.json` crons → `/api/cron/maintenance` and `/api/cron/proof-of-life`. |
| Bilingual UX (Amharic / English) | **Partial** | `I18nProvider` with EN/AM dictionaries; auth, dashboard, shell and live panels use it; older marketing pages remain English-only. |
| Ethiopian calendar & address compatibility | **Implemented** | `formatEthiopianDate` shown alongside Gregorian dates in all live panels; ETB/USD and sub-city vocabularies applied. |
| ETB / USD display | **Implemented** | `priceEtb`/`priceUsd` shown across listings. |
| Favorites, inquiries, viewing requests | **Implemented** | `/api/favorites`, `/api/inquiries`, `/api/appointments` with scoped mutations and duplicate-slot rejection. |
| Notifications | **Implemented** | `/api/notifications` written on lease, payment, reservation, review, chat, commission, subscription and agent events. |
| Basic CRM (leads, attribution) | **Implemented** | `/api/leads`, `/api/leads/[id]`, dashboard `LeadsPanel`, referral attribution on registration. |
| Hybrid agents: owner approval, assignments, collaboration | **Implemented** | `/api/agents/applications`, `/api/agents/assignments`, `/api/collaborations`, dashboard agent-network panel. |
| Developer & off-plan portal: unit inventory | **Implemented** | `/api/projects/[id]/units`, `/api/units/[id]`, dashboard `UnitInventory`; reservation holds integrated with inventory. |
| 360° tours & video walkthroughs | **Partial** | Real viewers work on bundled media; upload API exists (`/api/uploads`, category `tour`), listing media management still uses URLs. |
| Administration, RBAC, MFA, immutable audit logs | **Implemented** | Layout + API RBAC; **TOTP MFA** with recovery codes & login challenge; **hash-chained** `audit_logs` with live verification (`/api/audit`). |
| Password reset | **Implemented** | Token-based reset flow; production email delivery needs a provider (§6). |
| Security headers / CSP | **Implemented (report-only CSP)** | Headers in `next.config.ts`; CSP started report-only for safe rollout. |
| File uploads | **Implemented** | `/api/uploads` → S3-compatible bucket `ethioestate-uploads` (JPEG/PNG/WebP ≤5 MB, PDF ≤10 MB), served via `/api/uploads/<key>`. |
| Rate limiting | **Implemented** | Login, register, forgot/reset, MFA, uploads, referral clicks (in-memory fixed window). |
| Low-bandwidth / offline resilience | **Implemented** | Web manifest, native shells, service worker cache + offline page, network status toast. |

---

## 4. Phase 2 — Scale and finance

| Requirement | Status | Evidence / gap |
| --- | --- | --- |
| Rental management: leases, deposits, schedules, renewals, reminders | **Implemented** | `src/lib/rental-store.ts`, `/api/leases`, `/api/leases/[id]`, `/api/leases/payments`, cron reminders; wired `/tenant/lease`, `/tenant/payments`, `/owner/finance/leases`, `/agent/finance/leases`, `/admin/rentals`. |
| Agent availability, proximity dispatch, timed fallback, GPS check-in | **Implemented** | `/api/agents/availability`, `/api/agents/checkins`, `/api/agents/dispatch`; wired `/agent/availability`, `/agent/dispatch`. |
| Agent referrals, assignment history, performance | **Implemented** | `/api/referrals`, `/api/referrals/event`, `/api/agents/performance`; `/register?ref=CODE` attribution; wired `/agent/finance/referrals`, `/agent/reports`, `/admin/reports`. |
| Offers and reservations | **Implemented** | Offers API + modal; reservations with expiry, unit holds, convert/cancel (`/api/reservations`); wired `/customer/reservations`, `/agent/finance/reservations`. |
| Reservation holding wallet, milestone four-party commission split | **Implemented** | `src/lib/finance-store.ts`: wallets, transactions, payouts; largest-remainder split; one-time settlement; wired `/api/wallet`, `/agent/finance/payments`, `/agent/finance/commissions`, `/admin/commissions`. |
| Bilingual OTP / e-signature contracts | **Partial** | Review → OTP → drawn signature → payment window → completed with document hash + PDF (`/api/contracts`). Real SMS OTP delivery and legal accreditation **Blocked** externally. |
| CRM analytics, reports, exports | **Implemented** | `/api/reports` role-scoped summary + pipeline; CSV exports (listings, leads, leases); wired `/admin/reports`, `/agency/reports`, `/agent/reports`. |
| Monetisation: subscriptions, boosts, badges, lead credits | **Implemented** | `/api/subscriptions`, `/api/boosts`, `/api/credits`, `/api/badges`; wired agent/agency/admin pages. |
| Moderated reviews & ratings | **Implemented** | `/api/reviews` (+ PATCH moderation), `/api/reviews/summary` via query; wired `/customer/reviews`, `/agency/reviews`, `/admin/reviews`. |
| Masked in-app chat/calls, live video co-touring | **Partial** | Masked in-app chat **Implemented** (`/api/conversations*`, wired all message pages). Live video co-touring requires a video provider — **Blocked** externally. |
| Telebirr, CBE Birr, Chapa / SantimPay with verified callbacks | **Blocked** | Provider registry, idempotent intents, HMAC webhook verification, fail-closed (`src/lib/payments.ts`, `/api/payments`, webhook route). Admin setup UI at `/admin/payments` stores credentials in an AES-256-GCM vault (`/api/payments/credentials`, needs `PAYMENT_CREDENTIALS_ENCRYPTION_KEY`); env vars still work. Live checkout redirect needs merchant credentials. |

---

## 5. Phase 3 — Intelligence and handover

| Requirement | Status | Notes |
| --- | --- | --- |
| Price-per-m² valuation and rental-yield analytics | **Implemented** | `src/lib/valuation.ts`, `/api/valuation`: price/m², comparable median, ±10% range, market position, gross/net yield, sub-city summary; wired `/tenant/market-intelligence`, `/owner/intelligence`. |
| Post-lease tenant portal (incl. maintenance) | **Out of scope** | Removed at client instruction. |
| Final testing, deployment, training and handover | **Implemented** | 25 Vitest tests, 36-check smoke suite, CI workflow, documentation pack (8 new docs), updated `TEST_REPORT.md`. Store builds remain environment-dependent. |

---

## 6. Blockers and decisions required

1. **Payment gateways** — merchant approval and credentials (`TELEBIRR_*`, `CBE_BIRR_*`,
   `CHAPA_*`, `SANTIMPAY_*`) needed before live checkout and webhook registration. Set
   `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` and enter them at **Admin → Payments** (or as env vars).
   Adapters fail closed until then.
2. **Email provider** for password-reset delivery in production (dev/preview returns the link).
3. **SMS OTP provider** for e-signature contract verification codes.
4. **Carta / registry verification** — external authority access; moderator approval remains manual.
5. **Mobile store builds** — Android Studio/JDK and macOS/Xcode (or CI signing) not available in sandbox.
6. **Live video co-touring** — needs a WebRTC/video provider.
7. **Hosting and third-party fees** — domain, SMS, map tiles, gateway fees, cloud costs excluded.
8. **First-year support terms** — commercial item pending client agreement.

---

## 7. Change log

### 26 December 2026 — phase completion pass

- **Schema:** 37 tables; new `leases` columns, `lease_payments`, `password_reset_tokens`,
  `agent_availability`, `agent_checkins`, `referrals`, `referral_events`, `wallets`,
  `wallet_transactions`, `commission_splits`, `commission_entries`, `reservations`,
  `subscriptions`, `boosts`, `credit_ledger`, `user_badges`, `reviews`, `conversations`,
  `messages`, `payment_intents`, `payment_gateway_credentials`; `audit_logs` hash chain columns;
  `properties.fingerprint`; `users.referred_by_code`.
- **Phase 1:** TOTP MFA + recovery codes, password reset, hash-chained audit + verification,
  geo/image duplicate detection, cron maintenance endpoint + `vercel.json`, S3 uploads, service
  worker + offline page, rate limiting, report-only CSP, Ethiopian dates in live panels.
- **Phase 2:** rental management, availability/GPS/dispatch, referrals/performance, reservations,
  wallets + commission settlement, monetisation, reviews, masked chat, reports + CSV, payment
  adapter framework with signed webhooks.
- **Phase 3:** valuation & yield analytics, Vitest unit tests, CI workflow, documentation pack
  (`ARCHITECTURE`, `API_DOCUMENTATION`, `DATABASE_SCHEMA`, `RUN_PROJECT`, `DEPLOYMENT_GUIDE`,
  `SECURITY_REPORT`, `USER_MANUAL`, `HANDOVER_REPORT`), refreshed status/test docs.
- **Wired 31 screens** to live APIs via `src/components/live/*` panels.

### Earlier in the project

- Removed the out-of-scope tenant maintenance module; added Capacitor Android/iOS shells.
- Backend moved to Neon Postgres + Drizzle; added leads, unit inventory, hybrid-agent APIs,
  proof-of-life routes and API-backed public catalogue; hardened auth/RBAC and security headers.

---

## 8. How this status was produced

- `npx tsc --noEmit` (pass), `pnpm test` (25/25), end-to-end smoke suite (36/36), HTTP checks on
  all new page routes (200, no error markers), browser verification with screenshots, and live
  database inspection. Evidence is in `documentation/TEST_REPORT.md` §8.
