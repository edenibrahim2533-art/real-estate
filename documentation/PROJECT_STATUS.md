# EthioEstate — Project Status Evaluation

**Evaluated:** 26 December 2026
**Branch:** `v0/split-project-tabs` (commit `86a5a71` + this session's changes)
**Documents used as the baseline:** `EBROKER_DESIGN_COMPARISON_MATRIX.md`,
`MASTER_DEVELOPMENT_GUIDE.md`, `EthioEstate_Master_AI_Development_Guide*.pdf`,
`SOURCE_ACQUISITION_REPORT.md`.

Status vocabulary used below:

- **Implemented** — working code path exercised against the running app in this evaluation.
- **Partial** — some real functionality exists, but a material part of the requirement is missing.
- **UI-only** — screens exist but render hard-coded/demo data and buttons do not persist anything.
- **Not started** — no implementation found.
- **Blocked** — depends on an external decision, credential, authority or legal approval.

---

## 1. Executive summary

The repository is a **Next.js 15 App Router implementation of the EthioEstate product**
(124 pages, 22 API route handlers, 8 layouts), not an integration of the 29 reused open-source
candidates described in the guide. That is a **governance mismatch with the client's
"100% existing-functionality reuse / 0% new functionality" target** and needs an explicit client
decision (see §7).

Functionally, the project is best described as **a complete UI prototype with a thin, working
core API**:

- The visual product is broad — public marketplace, owner, agent, agency, customer, developer,
  tenant and admin portals, off-plan project pages, 3D/360/video viewers, e-contract flow and a
  Capacitor scaffold (/mobile showcase).
- A real server API exists for **accounts, properties, inquiries, appointments, favorites, KYC,
  offers, contracts, projects, notifications and audit logs**. It is backed by an **in-memory
  store** (`src/lib/data-store.ts`, `src/lib/contract-store.ts`) — there is no database yet.
- **106 of 124 pages** still render data from static modules under `src/lib/*-data.ts`. The
  public catalogue (`src/lib/ee-data.ts`, `src/lib/property-details.ts`) is a **separate
  catalogue** from the API's properties, so a listing created through the API does not appear on
  the public site.
- The API-backed operational dashboard component (`src/components/dashboard/dashboard-client.tsx`)
  had become **unreachable** after the Figma redesign replaced `/dashboard` with a workspace
  chooser. This session restored it at `/dashboard/workspace` and made it the post-login landing.

Overall: **not release-ready**. Phase 1 is the closest to complete; Phase 2 and 3 are mostly
presentation. Details below.

---

## 2. What this session changed (26 Dec 2026)

| Area | Change |
| --- | --- |
| Password storage | Demo and new accounts now use **scrypt hashes** (`src/lib/password.ts`); plaintext passwords removed from `data-store.ts`. |
| Sessions | Opaque 256-bit session tokens with 30-day expiry (`createSession`/`destroySession`); session cookie is **`ee_session`, HttpOnly, SameSite=Lax, Secure in production**; logout endpoint revokes the session; `/api/auth/me` restores identity. Bearer tokens still accepted for API clients. |
| Client session | `MarketplaceContext` no longer stores tokens/users in `localStorage`; it rehydrates from the cookie. Components gate on `user` instead of `token`. |
| RBAC (routes) | Server layouts guard `/admin` (admin), `/owner` (owner/developer/admin), `/agent` and `/agency` (agent/admin), `/customer` (any signed-in user), `/tenant` (buyer/admin). Guarded pages redirect to `/login?next=…` or `/dashboard`. |
| RBAC (APIs) | Registration restricted to buyer/owner/agent/developer (admin self-registration rejected). KYC review admin-only. Inquiry/appointment status updates scoped to the responsible owner/agent/requester. Property mutations use a field allowlist; owners cannot set status/featured/Carta; edits to a published listing return it to `pending_review`. Project create/update/delete restricted to the owning developer/admin. |
| Data exposure | Public `GET /api/properties` and `GET /api/properties/[id]` return published listings only; unpublished records are visible only to the owner/agent/admin. |
| Store reliability | Mutable collections now live on `globalThis`, so one in-process store is shared across API route bundles in development (and across hot reloads). |
| Missing API | Added `/api/projects/[id]` (GET/PATCH/DELETE) — previously the developer dashboard's edit/delete calls returned 404. Added `/api/auth/logout`, `/api/auth/me`. |
| Validation | Numeric/string/URL validation added to property, project and KYC inputs; duplicate listings are flagged to the audit log for moderator review (not auto-rejected, per the guide). |
| Config | Security headers added in `next.config.ts` (`X-Content-Type-Options`, `Referrer-Policy`, HSTS, `X-Frame-Options: SAMEORIGIN`, `Permissions-Policy`). |
| UX | `/dashboard/workspace` hosts the operational dashboard; `/dashboard` links to it; sign-in and registration land on it. Listing form's Featured/Carta checkboxes are locked for non-admin users. |
| Docs | Added `AGENTS.md`, `documentation/PROJECT_STATUS.md`, `documentation/TEST_REPORT.md`. |

Validation evidence is in `documentation/TEST_REPORT.md` (TypeScript check, production build,
curl API tests and browser tests).

---

## 3. Phase 1 — Core marketplace

| Requirement (guide §2) | Status | Evidence / remaining gap |
| --- | --- | --- |
| Responsive website connected to one backend | **Partial** | 124 routes, mobile-first Tailwind; portal/API flows are real, but 106 pages read static modules and the public catalogue is not the API catalogue. |
| Android and iOS connected to the same backend | **Not started / Blocked** | Capacitor packages in `package.json`; **no `capacitor.config.*`, no `android/` or `ios/` projects, no build**. `/mobile` is a phone-frame UI showcase. iOS needs authorized macOS/Xcode or CI. |
| Property search, filters, map discovery, listing pages | **Partial** | `/search`, `/map` (MapLibre), `/properties/[id]` exist and work on static data (`ee-data.ts`, 17 listings; `property-details.ts`). Filters/sorting are client-side; API property search exists (`GET /api/properties` with filters) but is not used by these pages. |
| Favorites | **Partial** | Signed-in favorites are API-backed (`/api/favorites`, merged with device list in `MarketplaceContext`); saved carousel/pages read the static catalogue. |
| Inquiries | **Implemented** | `POST/GET /api/inquiries`, scoped `PATCH /api/inquiries/[id]`; property detail inquiry modal and dashboard inbox use it. |
| Appointments / viewings | **Implemented (core)** | `POST/GET /api/appointments`, scoped `PATCH` (host confirms/completes/cancels; requester may cancel; duplicate-slot rejection); requests from property detail; dashboard tab updates status. |
| Notifications | **Partial** | Per-user API (`GET/PATCH /api/notifications`) and dashboard inbox; older screens use static notifications. |
| Basic CRM | **UI-only** | Admin lead/pipeline/report pages read `src/lib/admin-data.ts`. Dashboard lists inquiries only. |
| Owner onboarding | **Partial** | Owner registration + login; `/dashboard/workspace` lets owners create/edit/delete listings and submit KYC. Owner portal pages (`/owner/*`) are static layouts. |
| KYC / Carta verification | **Partial** | KYC submit → admin review → user status updates are real. **Carta** is a moderator checkbox only — no registry/authority integration (**Blocked** externally). |
| Freshness / proof-of-life timers | **UI-only / Not started** | Labels exist in the UI; no scheduler, expiry job or persisted proof-of-life record. |
| Duplicate listing detection | **Partial** | Exact normalised title + sub-city + neighbourhood matches are written to the audit log as `listing.duplicate_suspected` for moderator review. No image fingerprint, coordinates or blocking. |
| Moderation | **Implemented (API listings)** | New listings start `pending_review`; admin approve/reject/publish/feature/Carta in the dashboard; edits to published listings re-enter moderation. Static admin pages are separate/duplicative. |
| Hybrid agents: owner/company approval, assignments, cross-company collaboration | **UI-only** | Screens exist (`/owner/agents`, `/agent/applications|approvals|collaborations`, `/admin/agents`); no data model, consent record or API. |
| Developer / off-plan project inventory (blocks/floors/units) | **Partial** | Developer/admin project CRUD is API-backed (including new `/api/projects/[id]`); unit inventory, holds/reservations and the public project pages are static demo data. |
| Installment calculations | **UI-only** | Payment-plan screens show illustrative numbers only. |
| 360° tours & video walkthroughs | **Partial** | Real viewers (3D dollhouse, panorama, video) work on bundled media for the static listings (`public/properties`). No upload/manage pipeline via API. |
| English / Amharic UX | **Partial** | `I18nProvider` with 291 EN / 183 AM keys; used by 6 client components (auth, dashboard). Most marketplace/portal pages are English-only. |
| Ethiopian calendar & address compatibility | **Partial** | `formatEthiopianDate` used in the dashboard and contracts; ETB/USD and Addis Ababa sub-city vocabularies exist; not applied site-wide. |
| ETB / USD display | **Implemented (UI)** | `priceEtb` + `priceUsd` on API records; both shown across listings. |
| RBAC | **Implemented (route + mutation level)** | Layout guards and API checks added this session. Residual: static portal pages render any content to an authorised role regardless of ownership. |
| MFA | **Not started** | Login is password-only. The registration "OTP" step is UI-only (any 6 digits). |
| Audit trails | **Partial** | In-memory audit log with admin-only read and entries on key mutations. Not immutable/tamper-evident and lost on restart. |
| Backups | **Not started** | No database; nothing to back up or restore. |
| Low-bandwidth resilience | **Partial** | Web manifest/icons present; no service worker or offline cache; API seed images are remote Unsplash URLs. |

---

## 4. Phase 2 — Scale and finance

| Requirement | Status | Evidence / gap |
| --- | --- | --- |
| Referral IDs, attribution, assignment history | **UI-only** | Pages (`/agent/finance/referrals`, `/agency/leads`) use `agent-data.ts` / `admin-data.ts`. |
| Agent availability, proximity dispatch, timed fallback, GPS check-in | **UI-only** | `/agent/dispatch`, `/agent/availability` are static; no dispatch or geolocation service. |
| Offers and reservations | **Partial** | Offers: `POST/GET /api/offers` + offer modal on property detail; dashboard buyer view. Reservations: UI-only; no transactional unit hold. |
| Rental deposits, schedules, renewals, reminders | **UI-only** | Tenant/owner finance and lease pages are static. |
| Telebirr, CBE Birr, Chapa, SantimPay integration with verified callbacks | **Blocked** | No gateway credentials, merchant approval or callback verification. Contract payment step is simulated. |
| Reservation payment state, milestone four-party commission split | **UI-only** | Commission screens show demo percentages; no ledger, rounding or settlement engine. |
| Bilingual OTP / e-signature mandates, offers, leases | **Partial (contract flow)** | `contract-store` + `/api/contracts` implement review → OTP (demo code returned to the client) → drawn signature → payment window → completed, with document hash and PDF endpoints. Not legally valid e-signature; no real OTP delivery; not generalised to mandates/leases. |
| CRM pipelines, reporting, subscriptions, boosts, badges, lead credits | **UI-only** | Extensive static screens (`/agency/*`, `/agent/*`, `/admin/*`); no persistence. |
| Moderated reviews | **UI-only** | `/customer/reviews`, `/agency/reviews` read static data. |
| Masked communication, live co-touring | **UI-only** | Chat/call UI and `/customer/cotour`, `/agency/cotour` exist; no relay provider or video service. |

---

## 5. Phase 3 — Intelligence and handover

| Requirement | Status | Notes |
| --- | --- | --- |
| Price-per-m² valuation and rental-yield analytics | **UI-only** | Charts use static series in `ee-data.ts`; no calculation endpoint. |
| Post-lease tenant and maintenance portal | **UI-only** | Tenant maintenance list/new/detail pages use `tenant-data.ts`; no API. |
| Final testing, deployment, training, handover | **Partial / Not started** | No automated tests, CI, deployment guide, user manual or handover pack. This session adds status and test documentation. |

---

## 6. Architecture, security and non-functional items

| Item | Status | Notes |
| --- | --- | --- |
| One authoritative backend / API | **Partial** | One Next.js API and one shared in-memory store; the public catalogue is a second static source of truth. |
| Persistent database | **Not started** | In-memory `globalThis` collections; data resets on server restart and is per-process (unsafe for serverless/multi-instance deployment). **Next recommended step: connect Neon Postgres (Drizzle) and migrate the store.** |
| Authentication | **Implemented (hardened)** | scrypt password hashes, opaque expiring sessions, HttpOnly cookie + Bearer support, logout revocation. No rate limiting or password reset yet. |
| Password reset | **Not started** | "Forgot password?" is a link to `/login`. |
| Security headers | **Implemented** | Added this session. CSP is not configured yet (start with report-only before enforcing). |
| Input validation | **Partial** | Core API endpoints validate types, allowlists and ranges; older screens post nothing. |
| File uploads | **Not started** | Listing images are URLs; KYC document is a URL. No storage integration. |
| i18n | **Partial** | See Phase 1. |
| Automated tests / CI | **Not started** | No test files, runner or CI workflow. The curl/browser checks in `TEST_REPORT.md` are manual evidence, not a suite. |
| Documentation registers (guide §4) | **Partial** | `AGENTS.md`, `PROJECT_STATUS.md`, `TEST_REPORT.md` exist. Missing: `SOURCE_CODE_REGISTER.csv`, `SOURCE_REUSE_MATRIX.csv`, `PROPOSAL_COMPLIANCE_MATRIX.csv`, `ARCHITECTURE.md`, `API_DOCUMENTATION.md`, `DATABASE_SCHEMA.md`, `RUN_PROJECT.md`, `MOBILE_BUILD_GUIDE.md`, `TEST_CASES.csv`, `SECURITY_REPORT.md`, `ISSUE_TRACKER.csv`, `DEPLOYMENT_GUIDE.md`, `USER_MANUAL.md`, `HANDOVER_REPORT.md`. |
| Source-reuse targets (29 candidates) | **Not applicable to this repo** | The candidate checkouts and registers from the acquisition report are not in this workspace; no candidate code is reused here. |

---

## 7. Blockers and decisions required

1. **Zero-new-development target vs. this codebase.** The app is a new Next.js implementation, not a Laravel/Flutter reuse integration. Client must approve continuing this stack or redirect the work to the reuse plan. *No amount of feature work resolves this without a decision.*
2. **Brand/design direction.** The guide specifies white / teal `#0F766E` / navy `#0F172A` / amber `#F59E0B` with Inter + Noto Sans Ethiopic; the current app uses the forest/gold/green Figma system. The provided eBroker comparison screenshot shows the current EthioEstate hero/search as visually more complete than the eBroker capture, but the 95% consistency score cannot be claimed until reference screens for all surfaces are available and the palette decision is recorded.
3. **Database integration.** Needs a Postgres integration connected (Neon is the default) before persistence, backups and multi-user reliability can be delivered.
4. **External services:** Carta/registry access, payment merchant approval, lawful fund custody/escrow, SMS/OTP provider, masked telephony, map tiles budget, iOS signing environment.
5. **Mobile toolchain:** Android SDK/Java and macOS/Xcode (or CI) are required for APK/IPA builds; neither is present here.

---

## 8. Prioritised next increments

1. **Persistence:** add Neon Postgres + Drizzle; schema for users, sessions, properties, inquiries,
   appointments, favorites, kyc_submissions, offers, projects, notifications, audit_logs;
   replace the `globalThis` store; add migrations and a seeding script.
2. **One catalogue:** make home featured, search, map, property detail and saved pages read from
   `/api/properties`; migrate static listing details (photos, 3D/360 media, agents) into the API
   or a linked detail table; verify "owner submits → moderator approves → visible publicly".
3. **Wire the static portals to the API, highest value first:** admin listing/approval queues,
   owner verification, customer viewings/offers/contracts, tenant maintenance. Delete duplicate
   mock datasets as pages are wired.
4. **Contract & payment hardening:** server-side gateway signature verification, idempotency keys,
   ledger with deterministic minor-unit splits; only after legal/merchant sign-off.
5. **Security:** password reset, login/KYC rate limiting, CSP (report-only first), immutable audit
   (hash chain or append-only store), backup/restore drill.
6. **Mobile:** add `capacitor.config.ts`, generate `android/` and `ios/` with client-owned IDs,
   build and install a test APK; set up CI for iOS.
7. **Automated tests & CI:** convert the checks in `TEST_REPORT.md` into API integration tests and
   Playwright happy-path tests; add `pnpm test` and a CI workflow.
8. **Documentation pack:** the remaining registers and handover documents listed in §6.

---

## 9. How this evaluation was produced

- Read the three guide PDFs/Markdown, the source-acquisition report and the eBroker matrix.
- Audited `src/app` (pages, layouts, API routes), `src/components`, `src/lib`, `src/context`,
  `next.config.ts`, `package.json`.
- Exercised the running app: unauthenticated redirects, role redirects, login/register/logout,
  KYC submit + admin approval, listing lifecycle (submit → approve → public → edit → re-moderation
  → delete), project CRUD, inquiry/appointment scoping, negative authorization attempts.
- Ran `npx tsc --noEmit` (pass) and `npx next build` (pass).
- Browser-checked login redirect, guarded `/admin`, live `/dashboard/workspace` data load and
  moderation approval.
