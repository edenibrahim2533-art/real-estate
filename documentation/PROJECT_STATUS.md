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
- **39 database tables** (see `DATABASE_SCHEMA.md`).
- **Phase 1: complete** except externally blocked Carta registry access. The public marketing
  and discovery surfaces are bilingual (EN/አማ) with full dictionary parity (546 keys), listing
  media (photos, 360° panoramas, video walkthroughs) is uploaded from the dashboard form, and
  the Content-Security-Policy is enforced with per-request nonces.
- **Phase 2: complete** except payment gateway live checkout (blocked on merchant credentials)
  and real SMS/email delivery of e-signature one-time codes (blocked on provider). E-contracts are
  persisted in Postgres (`contracts`, `contract_events`) and drafted from converted reservations.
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
| Bilingual UX (Amharic / English) | **Implemented** | `I18nProvider` with EN/AM dictionaries — **546/546 keys translated** (parity enforced by `tests/locales.test.ts`); language choice persists via `ee_lang` cookie + `localStorage` and sets `<html lang>`. Localized: site header/footer, landing page, hero search, listing cards, search, map, agents, projects, agencies and developers index pages, plus dashboard/auth panels. Long-form detail pages (`/properties/[id]`, `/projects/[slug]`, agency/developer/agent profiles) still render curated English fixture copy and user-entered listing content. Ethiopian glyphs fall back to Noto Sans Ethiopic across all font stacks. |
| Ethiopian calendar & address compatibility | **Implemented** | `formatEthiopianDate` shown alongside Gregorian dates in all live panels; ETB/USD and sub-city vocabularies applied. |
| ETB / USD display | **Implemented** | `priceEtb`/`priceUsd` shown across listings. |
| Favorites, inquiries, viewing requests | **Implemented** | `/api/favorites`, `/api/inquiries`, `/api/appointments` with scoped mutations and duplicate-slot rejection. |
| Notifications | **Implemented** | `/api/notifications` written on lease, payment, reservation, review, chat, commission, subscription and agent events. |
| Basic CRM (leads, attribution) | **Implemented** | `/api/leads`, `/api/leads/[id]`, dashboard `LeadsPanel`, referral attribution on registration. |
| Hybrid agents: owner approval, assignments, collaboration | **Implemented** | `/api/agents/applications`, `/api/agents/assignments`, `/api/collaborations`, dashboard agent-network panel. |
| Developer & off-plan portal: unit inventory | **Implemented** | `/api/projects/[id]/units`, `/api/units/[id]`, dashboard `UnitInventory`; reservation holds integrated with inventory. |
| 360° tours & video walkthroughs | **Implemented** | Dashboard listing form (`src/components/dashboard/media-manager.tsx`) uploads gallery photos (`listing`), 360° equirectangular panoramas (`tour`), and a video walkthrough + poster (`video`, MP4/WebM ≤60 MB) directly to `/api/uploads`; `media` is stored on create **and** update (`parseMediaInput` in `src/lib/property-media.ts`). `/api/uploads/<key>` streams storage objects with `Range`/`206` support so videos seek. Public viewers detect uploaded panoramas/video and expose the 360° and Video Tour tabs. |
| Administration, RBAC, MFA, immutable audit logs | **Implemented** | Layout + API RBAC; **TOTP MFA** with recovery codes & login challenge; **hash-chained** `audit_logs` with live verification (`/api/audit`). |
| Password reset | **Implemented** | Token-based reset flow; production email delivery needs a provider (§6). |
| Security headers / CSP | **Implemented (enforcing CSP)** | `src/middleware.ts` issues a per-request nonce and an enforcing `Content-Security-Policy`: `script-src 'self' 'nonce-…' 'strict-dynamic'` (production has no `unsafe-inline`/`unsafe-eval`; dev adds `'unsafe-eval'`/`ws:` for HMR), plus `img-src`, `media-src`, `connect-src`, `worker-src 'self' blob:`, `object-src 'none'`, `frame-ancestors 'self'`. The inline theme script receives the nonce via `x-nonce`. The report-only header was removed from `next.config.ts`. Verified in a production build in Chromium: hydration, language toggle, search/map and 360/video tabs all run with zero CSP violations. |
| File uploads | **Implemented** | `/api/uploads` → S3-compatible bucket `ethioestate-uploads` (JPEG/PNG/WebP ≤5 MB, PDF ≤10 MB, MP4/WebM video ≤60 MB; categories `listing`, `tour`, `video`, `kyc`, `contract`, `avatar`), served via streaming `/api/uploads/<key>` with byte-range support. |
| Rate limiting | **Implemented** | Login, register, forgot/reset, MFA, uploads, referral clicks (in-memory fixed window). |
| Low-bandwidth / offline resilience | **Implemented** | Web manifest, native shells, service worker cache + offline page, network status toast. |

---

## 4. Phase 2 — Scale and finance

| Requirement | Status | Evidence / gap |
| --- | --- | --- |
| Rental management: leases, deposits, schedules, renewals, reminders | **Implemented** | `src/lib/rental-store.ts`, `/api/leases`, `/api/leases/[id]`, `/api/leases/payments`, cron reminders; wired `/tenant/lease`, `/tenant/payments`, `/owner/finance/leases`, `/agent/finance/leases`, `/admin/rentals`. |
| Agent availability, proximity dispatch, timed fallback, GPS check-in | **Implemented** | `/api/agents/availability`, `/api/agents/checkins`, `/api/agents/dispatch`; wired `/agent/availability`, `/agent/dispatch`. |
| Agent referrals, assignment history, performance | **Implemented** | `/api/referrals`, `/api/referrals/event`, `/api/agents/performance`; `/register?ref=CODE` attribution; wired `/agent/finance/referrals`, `/agent/reports`, `/admin/reports`. |
| Offers and reservations | **Implemented** | Offers API + modal; reservations with expiry, unit holds, convert/cancel (`/api/reservations`); converting a hold drafts a sale contract; wired `/customer/reservations`, `/agent/finance/reservations`. |
| Reservation holding wallet, milestone four-party commission split | **Implemented** | `src/lib/finance-store.ts`: wallets, transactions, payouts; largest-remainder split; one-time settlement; wired `/api/wallet`, `/agent/finance/payments`, `/agent/finance/commissions`, `/admin/commissions`. |
| OTP / e-signature contracts | **Partial** | Postgres-persisted (`contracts`, `contract_events`, `src/lib/contract-store.ts`); drafted from a converted reservation, then review → signature (drawn or one-time code) → payment window → completed, with document hash + PDF (`/api/contracts`). Pages scoped to session users; `/admin/contracts` lists every contract live. One-time code delivery (SMS/email) and legal accreditation **Blocked** externally: production refuses to issue codes that cannot be delivered, drawn signature works. |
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
| Final testing, deployment, training and handover | **Implemented** | 50 Vitest tests across 8 files, 36-check smoke suite, CI workflow, documentation pack (8 new docs), updated `TEST_REPORT.md`. Store builds remain environment-dependent. |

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

### 26 December 2026 — contract persistence pass

- **Schema:** +2 tables (`contracts`, `contract_events`, 39 total). `contracts` replaces the
  in-memory state machine: property/buyer terms, four-party commission split, status, signature
  and payment fields, hashed OTP challenge with expiry/attempts. `contract_events` is the
  per-contract timeline. Keyset indexes on buyer/owner/listing agent and a unique index on
  `reservation_id`.
- **Contract store (`src/lib/contract-store.ts`):** all reads/writes through Drizzle; pure helpers
  moved to `src/lib/contract-math.ts` (`maskPhone`, `defaultCommission`, `commissionAmounts`,
  `draftAmounts`). `createContractFromReservation` drafts a contract from a held/reserved
  reservation (property or unit), credits the deposit against the price, assigns commission
  (95/2/1/2 with a listing agent, 97/0/1/2 without), is idempotent per reservation, notifies the
  buyer and writes an audit entry. Status transitions are conditional updates so concurrent
  actions cannot double-sign or double-pay.
- **Reservations → contracts:** `PATCH /api/reservations/[id]` `{action:"convert"}` now drafts the
  contract first and returns its id; the live reservations panel links to the new contract.
- **E-signature OTP:** challenge persisted on the contract row; `otp` action rate-limited (5 per
  10 minutes per user). Production fails closed with 503 when no SMS/email provider is configured
  (blocked dependency); local/preview runs keep the labelled demo hand-off.
- **Scoping:** `/contracts`, `/contracts/[id]`, `/customer/contracts` and `/admin/contracts` now
  require a real session and read contracts from the API store (shared `ContractList` server
  component); the `BUYER_DEMO_ID` fixtures and hard-coded contract seeds were removed.
- **Tests/docs:** `tests/contracts.test.ts` (commission sums, draft amounts, phone masking);
  50 tests across 8 files. Seed script drafts a contract from the seeded reservation.

### 26 December 2026 — phase 1 completion pass

- **Enforcing CSP:** added `src/middleware.ts` (per-request nonce + enforcing policy, report-only
  header removed from `next.config.ts`); root layout forwards the nonce to the inline theme
  script. Verified against a production build in Chromium (0 violations).
- **Listing media uploads:** `MediaManager` in the dashboard listing form uploads photos, 360°
  panoramas, and video walkthroughs + posters to `/api/uploads` (`listing` / `tour` / `video`
  categories); storage allowlist extended to MP4/WebM (≤60 MB); `/api/uploads/<key>` now streams
  with byte-range (`206`) support; `media` accepted on listing create as well as update
  (`src/lib/property-media.ts` shared validation).
- **Bilingual coverage:** dictionaries expanded to 546 EN / 546 AM keys (112 previously missing
  keys translated, plus media, header/footer, landing, search, map, agents and
  projects/agencies/developers copy); several incorrect legacy AM strings corrected; language
  preference persisted (`ee_lang` cookie + `localStorage`) and reflected in `<html lang>`;
  Noto Sans Ethiopic added to the Tailwind `sans`/`display` fallback stacks; public header,
  footer, landing page, hero search, listing cards, search, map, agents, projects, agencies and
  developers index pages localized.
- **Tests:** 43 unit tests across 7 files (added `property-media.test.ts` and
  `locales.test.ts` for media validation and EN/AM parity/placeholder checks).
- **Docs:** `PROJECT_STATUS.md`, `HANDOVER_REPORT.md`, `TEST_REPORT.md`, `SECURITY_REPORT.md`,
  `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `USER_MANUAL.md` and `AGENTS.md` updated to match.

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

- `pnpm typecheck` (pass), `pnpm test` (43/43 across 7 files), `pnpm build` (pass), end-to-end
  smoke suite (36/36, earlier pass), HTTP header checks against a production build (nonce matches
  the CSP header on `/`, `/projects`, `/agents/[id]`, `/agencies/[slug]`, `/developers/[slug]`),
  live upload/media API checks (201 upload, 400 rejections, 401 unauthenticated, 206 range
  streaming, listing create/update with media, delete cleanup), browser verification of the
  production build under the enforcing CSP and of the dashboard upload form with screenshots.
  Evidence is in `documentation/TEST_REPORT.md` §10–§11.
