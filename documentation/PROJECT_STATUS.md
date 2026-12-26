# EthioEstate — Project Status

**Last updated:** 26 December 2026
**Proposal baseline:** *Real Estate Marketplace — Complete Software Development Proposal & System Requirements* (Website + Android + iOS, three phases)
**Related documents:** `documentation/TEST_REPORT.md`, `documentation/MOBILE_APPS.md`, `AGENTS.md`

Status vocabulary:

- **Implemented** — working code path, exercised against the running app.
- **Partial** — real functionality exists, but a material part of the requirement is missing.
- **UI-only** — screens exist but render demo data and do not persist anything.
- **Not started** — no implementation found.
- **Blocked** — depends on an external decision, credential, authority or legal approval.
- **Out of scope** — deliberately excluded from this delivery (see §2).

---

## 1. Executive summary

EthioEstate is a Next.js 15.5 (App Router, React 19, Tailwind CSS 3.4) marketplace with a
**Neon Postgres** backend (Drizzle ORM) and **Capacitor 9** Android and iOS shells that load the
hosted web app.

- **120 pages**, **37 API route handlers**, **8 layouts**.
- **15 database tables**: `users`, `sessions`, `properties`, `projects`, `units`, `inquiries`,
  `appointments`, `notifications`, `kyc_submissions`, `audit_logs`, `offers`, `leads`,
  `agent_applications`, `agent_assignments`, `collaborations` (+ `leases`, created by
  `scripts/migrate.ts` for the rental-management phase).
- The public catalogue (home, search, map, property detail, saved) now reads **published rows
  from the API/Postgres** through `src/lib/catalogue.ts`, so an approved listing appears on the
  public site without a second data source.
- Portal dashboards for owners, agents, agencies, developers and admins are a mix of API-backed
  panels (listings, leads, unit inventory, hybrid-agent network, KYC review) and remaining
  static screens (finance, subscriptions, reports, reviews, chat).

Overall: **Phase 1 is substantially implemented; Phase 2 is partially implemented; Phase 3 is
presentation only, with the tenant portal removed from scope at the client's instruction.**

---

## 2. Scope boundary

Agreed delivery scope, per the proposal and client direction:

| Area | Decision |
| --- | --- |
| Platforms | Responsive website + Android + iOS shells (Capacitor, hosted web app). |
| Hybrid agents | Owner/company agents plus verified independent agents with explicit owner approval, assignments, cross-company collaboration. |
| Payments | Telebirr, CBE Birr, Chapa / SantimPay adapters — blocked on merchant credentials (§7). |
| **Tenant & maintenance portal** | **Out of scope.** The proposal listed it under Phase 3; the client has instructed that there is no maintenance module in this delivery. All tenant-maintenance screens, API routes, DB tables, seed rows, navigation entries, copy and fixtures have been removed (see §8). |
| Legal ownership transfer, third-party charges, mortgage processing, optional AI features | Excluded unless separately agreed. |
| Hosting | Cloud/SaaS (Vercel + Neon); provider fees quoted separately. |

---

## 3. Phase 1 — Marketplace foundation

| Requirement | Status | Evidence / remaining gap |
| --- | --- | --- |
| Responsive website on one unified backend | **Implemented** | Public catalogue, auth, dashboards and APIs share the Neon Postgres store via Drizzle (`src/lib/db`, `src/lib/data-store.ts`). |
| Android and iOS applications on the same backend | **Implemented (scaffold)** | `capacitor.config.ts`, `android/`, `ios/`, app icons/splash, deep links, `/.well-known` endpoints. Store builds need Android Studio / Xcode or CI — see `documentation/MOBILE_APPS.md`. |
| Property search, filters, map-first discovery, listing pages | **Implemented** | `/search`, `/map` (MapLibre), `/properties/[id]` read published API rows; filters/sorting server-side via `GET /api/properties`. |
| Owner registration, KYC and Carta verification, dashboards | **Partial** | Registration, KYC submission and admin review are API-backed (`/api/kyc`, `/api/kyc/[id]`). Carta is a moderator approval flag — no registry integration (**Blocked** externally). |
| Property management (create/edit/delete, moderation) | **Implemented** | Owner/agent/dashboard listing CRUD with field allowlists; new listings start `pending_review`; admin approve/reject/publish/feature. |
| Duplicate-listing detection | **Partial** | Normalised title/sub-city/neighbourhood match is flagged to the audit log for moderator review. No image fingerprint or coordinates. |
| 14/30-day listing freshness & proof-of-life timers | **Partial** | `POST /api/properties/[id]/proof-of-life` refreshes the timer; `GET /api/cron/proof-of-life` expires stale listings. Requires a scheduler in deployment (Vercel Cron). |
| Bilingual UX (Amharic / English) | **Partial** | `I18nProvider` with EN/AM dictionaries used by auth, dashboard and shell components; most marketing/static pages remain English-only. |
| Ethiopian calendar & address compatibility | **Partial** | `formatEthiopianDate`, ETB/USD formatting and Addis Ababa sub-city vocabularies exist; not applied site-wide. |
| ETB / USD display | **Implemented (UI)** | `priceEtb` / `priceUsd` on API records, shown across listings. |
| Favorites, inquiries, viewing requests | **Implemented** | `/api/favorites`, `/api/inquiries`, `/api/appointments` with scoped mutations and duplicate-slot rejection. |
| Notifications | **Implemented** | Per-user `/api/notifications` (list + read) written on key events. |
| Basic CRM (leads, attribution) | **Implemented (core)** | `/api/leads`, `/api/leads/[id]` plus the dashboard `LeadsPanel`; tamper-proof attribution fields stored server-side. |
| Hybrid agents: owner approval, assignments, collaboration | **Implemented (core)** | `/api/agents/applications`, `/api/agents/assignments`, `/api/collaborations` and the dashboard agent-network panel. Multi-agent commission sharing remains Phase 2. |
| Developer & off-plan portal: unit inventory | **Implemented (inventory)** | `/api/projects/[id]/units`, `/api/units/[id]` and the dashboard `UnitInventory` panel handle block/floor/unit records, status and holds. Construction-progress timelines and installment calculators remain UI-only. |
| 360° tours & video walkthroughs | **Partial** | Real viewers work on bundled media for public properties; no upload/manage pipeline. |
| Administration, RBAC, MFA, immutable audit logs | **Partial** | Route and mutation-level RBAC on server layouts and API handlers; audit log is DB-backed with admin-only read (not yet hash-chained). **MFA not started**; login is password-only. |
| Low-bandwidth / offline resilience | **Partial** | Web manifest, native shells, network status toast; no service worker cache for the web app. |

---

## 4. Phase 2 — Scale and finance

| Requirement | Status | Evidence / gap |
| --- | --- | --- |
| Agent referrals, assignment history, performance | **Partial** | Assignment history and agent directory are API-backed (`/api/agents/*`); referral links and performance scoring are UI-only. |
| Agent availability, proximity dispatch, timed fallback, GPS check-in | **UI-only** | `/agent/dispatch`, `/agent/availability` are static screens. |
| Offers and reservations | **Partial** | Offers: `/api/offers` + offer modal on property detail. Reservations/unit holds: inventory status exists, no transactional hold with expiry. |
| Rental management: leases, deposits, schedules, renewals, reminders | **Partial** | `leases` table and migration exist; tenant and agent lease screens show static data, no lease API. |
| Telebirr, CBE Birr, Chapa / SantimPay with verified callbacks | **Blocked** | No merchant credentials or callback verification; contract payment step is simulated. |
| Reservation holding wallet, milestone four-party commission split | **UI-only** | Commission screens show demo percentages; no ledger, rounding or settlement engine. |
| Bilingual OTP / e-signature contracts | **Partial** | Reviews → OTP (demo code) → drawn signature → payment window → completed, with document hash and PDF endpoints (`/api/contracts`). Not a legally valid e-signature; no real OTP delivery; not generalised to mandates/leases. |
| CRM analytics, reports, exports | **Partial** | Leads pipeline is persisted; reports and exports read static modules. |
| Monetisation: agency subscriptions, featured boosts, SuperAgent badges, lead credits | **UI-only** | Admin/agency subscription screens use `admin-data.ts`. |
| Moderated reviews & ratings | **UI-only** | `/customer/reviews`, `/agency/reviews` read static data. |
| Masked in-app chat/calls, live video co-touring | **UI-only** | Chat/call UI and co-tour pages exist; no relay or video provider. |

---

## 5. Phase 3 — Intelligence and handover

| Requirement | Status | Notes |
| --- | --- | --- |
| Price-per-m² valuation and rental-yield analytics | **UI-only** | Charts use static series in `ee-data.ts`; no calculation endpoint. |
| Post-lease tenant portal (incl. maintenance) | **Out of scope** | Removed at the client's instruction — screens, API, tables, fixtures and navigation deleted; database tables dropped. |
| Final testing, deployment, training and handover | **Partial** | `documentation/TEST_REPORT.md`, `documentation/MOBILE_APPS.md` and this register are maintained; no automated test suite, CI workflow, user manual or formal handover pack yet. |

---

## 6. Architecture, security and non-functional items

| Item | Status | Notes |
| --- | --- | --- |
| One authoritative backend | **Implemented** | Single Next.js API + Neon Postgres; public pages read published rows through `src/lib/catalogue.ts`. |
| Persistent database | **Implemented** | Neon Postgres via Drizzle ORM (`src/lib/db`); schema in `src/lib/db/schema.ts`; `npm run db:seed` seeds demo data; `npm run db:migrate` applies lease DDL. |
| Authentication | **Implemented** | scrypt password hashes, opaque 256-bit expiring sessions, HttpOnly `ee_session` cookie + Bearer support, logout revocation, `/api/auth/me`. No rate limiting or password reset yet. |
| Authorization | **Implemented (route + API)** | Role guards on `/admin`, `/owner`, `/agent`, `/agency`, `/customer`, `/tenant` layouts; API handlers check ownership/role per resource. |
| Password reset | **Not started** | "Forgot password?" links to `/login`. |
| MFA | **Not started** | Required by the proposal; not implemented. |
| Security headers | **Implemented** | `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `X-Frame-Options`, `Permissions-Policy` in `next.config.ts`. CSP not configured. |
| Input validation | **Partial** | Core API endpoints validate types, allowlists, ranges and cross-field rules; older static screens post nothing. |
| File uploads | **Not started** | Listing images and KYC documents are URLs; no blob storage integration. |
| Backups | **Partial** | Neon provides point-in-time restore; no documented backup/restore drill. |
| Automated tests / CI | **Not started** | `documentation/TEST_REPORT.md` records manual verification; no test runner or workflow. |
| Documentation registers | **Partial** | `AGENTS.md`, `PROJECT_STATUS.md`, `TEST_REPORT.md`, `MOBILE_APPS.md` exist. Missing: `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `RUN_PROJECT.md`, `DEPLOYMENT_GUIDE.md`, `SECURITY_REPORT.md`, `USER_MANUAL.md`, `HANDOVER_REPORT.md`. |

---

## 7. Blockers and decisions required

1. **Payment gateways** — Telebirr, CBE Birr, Chapa/SantimPay merchant approval and credentials are
   required before any payment or wallet work can be verified end to end.
2. **MFA** — needs a decision on channel (SMS OTP vs authenticator app) and provider.
3. **Carta / registry verification** — external authority access, otherwise moderator approval
   stays manual.
4. **Mobile store builds** — Android Studio/JDK and macOS/Xcode (or CI) are required for APK/IPA
   builds and signing; not available in this sandbox.
5. **Hosting and third-party fees** — domain, SMS, map tiles, gateway fees, cloud provider costs
   are excluded from the quotation.
6. **First-year support terms** — the commercial section's annual maintenance & support line is a
   contract item, not a product module, and is pending client agreement.

---

## 8. Change log

### 26 December 2026 — scope alignment with the three-phase proposal

- **Removed the tenant maintenance module** (client instruction: no maintenance in this delivery):
  - Deleted `/tenant/maintenance`, `/tenant/maintenance/new`, `/tenant/maintenance/[id]`,
    `/admin/maintenance`, `/api/maintenance`, `/api/maintenance/[id]`.
  - Deleted components `admin-maintenance-table`, `maintenance-new-form`,
    `maintenance-tenant-actions` and helper `src/lib/maintenance-display.ts`.
  - Reverted `data-store.ts`, `db/schema.ts` and `scripts/seed.ts` maintenance additions;
    removed maintenance DDL from `scripts/migrate.ts`; dropped `maintenance_requests` and
    `maintenance_events` from the database.
  - Removed maintenance entries from admin/tenant navigation, dashboards, mobile screens,
    owner intelligence, admin settings, data fixtures, locale dictionaries and the unused image
    `public/images/maintenance.png`.
- **Android and iOS shells** added with Capacitor 9 (`capacitor.config.ts`, `android/`, `ios/`,
  `src/components/ee/native-shell.tsx`, `src/app/api/mobile/*`, `documentation/MOBILE_APPS.md`).
- **Documentation** rewritten against the current codebase and the three-phase proposal.

### Earlier in the project

- Backend moved from an in-memory store to **Neon Postgres + Drizzle ORM**; added leads, unit
  inventory and hybrid-agent APIs, proof-of-life routes and API-backed public catalogue.
- Hardened authentication/authorization, added security headers, restored the operational
  dashboard at `/dashboard/workspace`.

---

## 9. Prioritised next increments

1. **Rental management API** — lease CRUD on the existing `leases` table, rent schedule and
   deposit records, renewal reminders; wire the tenant and agent lease screens to it.
2. **MFA + password reset** — proposal requirement; needs a channel/provider decision.
3. **Payments** — gateway adapters with server-side signature verification and idempotency once
   merchant credentials are available.
4. **Immutable audit** — hash-chain the `audit_logs` table.
5. **Remaining static portals** — wire admin finance/report screens and agency dashboards to the
   API and delete the duplicate fixtures as each page is connected.
6. **Offline resilience** — service worker cache for public catalogue pages.
7. **Mobile builds** — run `npm run mobile:sync`, build and sign APK/IPA in CI, verify deep links.
8. **Automated tests & CI** — convert `TEST_REPORT.md` checks into API integration tests and
   Playwright happy paths.
9. **Handover pack** — architecture, API, schema, run, deployment, user manual and handover report.

---

## 10. How this status was produced

- Audited `src/app` (pages, layouts, API routes), `src/components`, `src/lib`, `src/lib/db`,
  `scripts`, `capacitor.config.ts`, `android/`, `ios/`, `next.config.ts`, `package.json`.
- Queried the live database table list and exercised API routes and pages in the browser.
- Ran `npx tsc --noEmit` (pass) after the scope cleanup.
- Evidence for individual checks is in `documentation/TEST_REPORT.md`.
