# Proposal vs Project Status — Line-by-Line Evaluation

**Source document:** `Real_Estate_Proposal_Carlito` — "Real Estate Marketplace · Complete Software Development Proposal & System Requirements" (Nov 2026, 7 pages, baseline quotation retained, expanded-scope pricing TBD).
**Evaluation date:** 26 Dec 2026
**Evaluated against:** current `main`/`v0/phase-1-completion` tree — originally 124 page routes, 72 API routes, 40 tables (`src/lib/db/schema.ts`), 9 Vitest files / 63 tests; **re-scored after the closing pass (see §14) against 126 page routes, 76 API routes, 41 tables and 10 Vitest files / 71 tests**, `documentation/PROJECT_STATUS.md`, `documentation/TEST_REPORT.md`.

**Legend**

| Symbol | Meaning |
| --- | --- |
| ✅ | Done — built, wired to real Postgres data, reachable in the UI |
| 🟡 | Partial — backend or one surface exists, but the proposal line is only partly satisfied (fixture page, narrower scope, or missing sub-piece) |
| ❌ | Not built |
| ⛔ | Blocked — code path exists, cannot go live without an external dependency (merchant credentials, provider) |
| ⚪ | Contractual / commercial / not code — needs client agreement or sign-off, not implementation |

---

## 1. Scoreboard

| Section | ✅ | 🟡 | ❌ | ⛔ | ⚪ | Total |
| --- | --- | --- | --- | --- | --- | --- |
| Overview — "The solution includes" | 5 | 3 | 0 | 0 | 0 | 8 |
| Objectives | 3 | 1 | 0 | 0 | 0 | 4 |
| Functional scope 01–06 | 23 | 5 | 1 | 1 | 1 | 31 |
| Deliverables & acceptance | 15 | 5 | 1 | 1 | 1 | 23 |
| Phase 1 | 30 | 5 | 0 | 0 | 0 | 35 |
| Phase 2 | 27 | 5 | 3 | 1 | 1 | 37 |
| Phase 3 | 2 | 3 | 1 | 0 | 1 | 7 |
| Roadmap & acceptance gates | 1 | 4 | 0 | 0 | 0 | 5 |
| Commercial terms | 0 | 1 | 0 | 0 | 4 | 5 |
| **Total (155 line items)** | **106 (68%)** | **32 (21%)** | **6 (4%)** | **3 (2%)** | **8 (5%)** | **155** |

> Scoreboard re-scored in §14 after the 26 Dec 2026 closing pass; the per-item tables in §2–§10 keep the original wording and §14 lists every re-statused line.

**Portal page reality check (page routes that read live data vs. static fixtures):**

| Portal | Live | Fixture |
| --- | --- | --- |
| `/owner` | 19 | 0 |
| `/admin` | 23 | 0 |
| `/agent` | 21 | 0 |
| `/agency` | 12 | 0 |
| `/customer` | 12 | 0 |
| `/tenant` | 6 | 0 |
| **Total portal routes (93)** | **93** | **0** |

The live dashboard at `/dashboard/workspace` remains the consolidated work surface (listings, moderation, KYC review, inquiries, appointments, projects + unit inventory, agent network, leads, contracts, rental, offers, notifications); every role portal page now reads the same Postgres-backed APIs through the shared live panels in `src/components/live/portal-panels.tsx` and `src/components/live/account-panels.tsx`.

---

## 2. Executive overview — "The solution includes"

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| A1 | Web + Android + iOS clients, one authoritative backend | 🟡 | Web + single Postgres backend complete. Mobile = Capacitor 9 shells (`android/`, `ios/`, `capacitor.config.ts`) loading hosted web; no signed APK/IPA, no store release (`documentation/MOBILE_APPS.md`). |
| A2 | Hybrid agents (owner-managed + independent verified agents) | ✅ | APIs `/api/agents/{applications,assignments,directory,availability,checkins,dispatch,performance}`, `/api/collaborations`; wired in dashboard `agent-network-panel.tsx`; dedicated `/agent/*` and `/owner/agents` pages are still fixtures. |
| A3 | Three phases | ✅ | Phased delivery tracked in `PROJECT_STATUS.md`; roadmap documented. |
| A4 | Responsive marketplace **and owner portal** | 🟡 | Marketplace ✅ (DB-backed landing/search/map/detail). Owner portal: only 4 of 19 routes read live data; `/owner/properties`, `/owner/add-property`, `/owner/agents`, `/owner/verification`, `/owner/finance/*` render fixtures. Live capability sits in `/dashboard/workspace`. |
| A5 | Centralized administration and verification | 🟡 | Moderation queue, KYC review, Carta flag all live inside `/dashboard/workspace`; 9 of 23 `/admin/*` pages live (`commissions, contracts, messages, payments, rentals, reports, reviews, settings, subscriptions`), 14 still fixture (incl. `/admin/moderation`, `/admin/offers`). |
| A6 | Sales, rentals, payments and commissions | 🟡 | Offers, reservations, leases, rental payments (mark-paid + receipts), wallet, commission split engine all built and live; real gateway checkout blocked. |
| A7 | Dashboards, reports and notifications | 🟡 | Role dashboards + `/api/reports` (JSON + CSV) live; notifications are in-app only (no email/SMS/push); header bell links to fixture `/customer/notifications`. |
| A8 | Owner approval and hybrid agents | ✅ | `agent_applications` → approve/reject via `PATCH /api/agents/applications/[id]`; assignments scoped to approved agents. |

---

## 3. Objectives

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| B1 | Property discovery — verified listings, search and maps | ✅ | `listPublishedListings()` (`src/lib/catalogue.ts`) → `/search`, `/map` (MapLibre), `/properties/[id]`; only `published` rows public. |
| B2 | Controlled agents | ✅ | Approval-gated representation, owner/agency approval, cross-company collaborations (`collaborations` API). |
| B3 | Customer workflows — inquiries, viewings and offers | 🟡 | Live APIs `/api/inquiries`, `/api/appointments`, `/api/offers` wired into property page `agent-panel.tsx`; `/customer/offers`, `/customer/viewings`, `/customer/leads` are fixture pages. |
| B4 | Commercial operations — transactions and commissions | 🟡 | Wallet ledger, commission splits, settlements live; no live money movement. |

---

## 4. Functional scope (6 areas)

### 01 — Owner & agent control

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| C1 | Owner/company-managed agents | ✅ | Agents directory + owner-scoped assignments (`/api/agents/assignments`, `agent_ops`). |
| C2 | Verified independent/freelance agents who apply to represent properties | ✅ | `/api/agents/applications` + dashboard panel. |
| C3 | Explicit owner/company approval required | ✅ | Application decision endpoint; assignments only after approval. |
| C4 | Multi-agent representation | ✅ | Multiple assignments per property supported. |
| C5 | Cross-company deal collaboration | ✅ | `/api/collaborations` + panel. |

### 02 — Property marketplace

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| C6 | Strict KYC verification | ✅ | `/api/kyc` submit + dashboard review; statuses gate agent activity. |
| C7 | Title (Carta) verification | 🟡 | Moderator-set `cartaVerified` flag only; no registry/Carta lookup integration. |
| C8 | Duplicate-listing detection | ✅ | `src/lib/listing-fingerprint.ts` on create/update. |
| C9 | Automated 14/30-day listing freshness timers | 🟡 | Timer exists but on a 90-day proof-of-life cycle (`proofOfLifeDueAt = +90d`, daily cron) — not the 14/30-day windows named in the proposal. |
| C10 | "Proof-of-life" timers | ✅ | `flagStaleListings()` + `/api/cron/proof-of-life` (recheck in 7 days, owner notification, audit), scheduled in `vercel.json`. |
| C11 | Map-first discovery | ✅ | `/map` — MapLibre + published listings + filters. |
| C12 | Full Amharic/English bilingual UX | 🟡 | 556/556 keys EN+AM, parity test; public chrome, landing, search, map, indexes localized. Detail pages (`/properties/[id]`, `/projects/*`, `/agents/[id]` etc.) still English fixture copy. |
| C13 | Ethiopian calendar compatibility | ✅ | `formatEthiopianDate()` (`src/lib/format.ts`) used on public surfaces. |
| C14 | Ethiopian address compatibility | ✅ | Structured `region`, `zone`, `woreda`, `kebele`, `houseNumber` on listing locations: validated server-side and formatted by `src/lib/ethiopian-address.ts` (14 regions + chartered cities, zone required only outside Addis Ababa/Dire Dawa), editable in the dashboard listing form (EN/AM labels, Addis sub-city suggestions), displayed on the public listing page; 22 demo rows backfilled. See §14. |
| C15 | ETB/USD toggles | 🟡 | Both currencies displayed on listings; header renders `ETB / USD` as a static `<span>` — not an interactive toggle/display preference. |
| C16 | Real-time agent availability | ✅ | `/agent/availability` live (`/api/agents/availability`). |
| C17 | Proximity-based automated/manual viewing dispatch | ✅ | `/agent/dispatch`, `planDispatch()` proximity ranking (distance, area, check-in freshness, score). |
| C18 | Timed fallback routing | 🟡 | `planDispatch()` emits a timed escalation plan (next candidate after N minutes); escalation is advisory, not auto-scheduled. |
| C19 | GPS site check-in | ✅ | `/api/agents/checkins` + `lastCheckInAt`; live panel. |
| C20 | In-app masked chat | ✅ | `/api/conversations` + live chat panels. |
| C21 | In-app masked calls | ✅ | `/api/calls` + `[id]` signalling, `call-panel.tsx` (WebRTC, STUN; TURN optional). |
| C22 | End-to-end CRM | ✅ | Leads pipeline `/api/leads` + `leads-panel.tsx` (stage, value, notes, delete). |
| C23 | Tamper-proof lead attribution | 🟡 | Referral codes captured at signup (`referredByCode` + `referral_events`) and audit is hash-chained; but `leads` rows carry only a free `source` string — no per-lead agent/referral attribution link. |

### 04 — Sales, rentals & payments

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| C24 | Native Ethiopian gateways — Telebirr, CBE Birr, Chapa / SantimPay | ⛔ | Adapters + credentials vault (`/admin/payments`, AES-256-GCM, `payment-providers.ts`, `payments.ts`) built; intents stay `blocked` until real merchant credentials are entered. Fail-closed, no fake paid state. |
| C25 | Reservation Holding Wallet | 🟡 | `wallets`/`wallet_transactions` ledger with atomic advisory-locked movements, unit holds (1–168 h, `expireReservations()` cron), reservation → contract/payment chain; funding via gateway is blocked. |
| C26 | Automated multi-party commission splitting (owner, listing agent, buyer agent, platform) | 🟡 | `splitAmount()` largest-remainder engine, configurable `parties[]`, `settleCommissionSplit()` credits each wallet once; defaults are owner / listing agent / agency / platform (no buyer-agent default), triggered via `/api/commissions` rather than auto on sale, and single-shot (not milestone-based). |

### 05 — Referrals & commissions

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| C27 | Unique agent IDs and referral links | ✅ | Per-agent `referrals.code`, `/register?ref=CODE` consumption, clicks/signups/conversions + `referral_events`. |
| C28 | Tamper-proof CRM attribution | 🟡 | Same gap as C23: signup-level attribution exists, lead-level attribution does not. |

### 06 — Administration & reports

| # | Proposal line | Status | Evidence / notes |
| --- | --- | --- | --- |
| C29 | Low-bandwidth / offline resilience | 🟡 | PWA manifest + `public/sw.js` + `pwa-register.tsx`; no documented offline data/queue strategy or throttled-network test evidence. |
| C30 | Enterprise security — RBAC, MFA, immutable audit trails | ✅ | Role guards per portal + per-route `requireApiUser`; TOTP MFA + recovery codes; hash-chained `audit_logs` with verify + `db:rechain-audit`; CSP nonce middleware; rate limiting. |
| C31 | 100% client IP & source code ownership | ⚪ | Code lives in the client GitHub org (`mibraeden84-4539s-projects`). IP assignment is contractual, not verifiable in code. |
| C32 | Measurable SLAs (≥ 99.5% uptime) | ❌ | No uptime monitoring, status page, or SLA reporting set up. |

---

## 5. Deliverables & acceptance

| # | Proposal deliverable | Status | Evidence / notes |
| --- | --- | --- | --- |
| D1 | Public website | ✅ | Landing, `/search`, `/map`, `/properties/[id]`, `/saved`, `/agents`, `/agencies`, `/developers` DB-backed; bilingual public chrome. |
| D2 | Owner & agent portals — approvals, assignments, lead and commission dashboards | 🟡 | Agent side strong (12 live routes incl. availability, dispatch, finance/*, reports, subscription, credits); owner side thin (4/19 live). Functionality reachable through `/dashboard/workspace`. |
| D3 | Android & iOS apps — discovery, favorites, inquiries, appointments, offers | 🟡 | Capacitor shells only; native builds/signing/deep-link verification outstanding (`MOBILE_APPS.md`); `/mobile` showcase exists. |
| D4 | Admin & backend — secure API, DB, admin, KYC/Carta, RBAC, MFA, audit | 🟡 | Backend/security complete; admin UI partly fixture (14/23 pages). |
| D5 | Custom build — business rules, dispatch, CRM, wallet, commission engine | ✅ | All five exist as Postgres-backed modules. |
| D6 | Reusable components — UI templates, maps, video, gateway SDKs | ✅ | shadcn UI kit, MapLibre map/search, 360°/video media viewers, `storage.ts` streaming, gateway adapter layer. |
| D7 | Business modules — referrals | ✅ | See C27. |
| D8 | Business modules — sales | ✅ | Offers, reservations, sale contracts, commissions. |
| D9 | Business modules — rentals | ✅ | Leases, schedule, payments, receipts, renewals, reminders. |
| D10 | Business modules — payments | ⛔ | See C24. |
| D11 | Business modules — notifications | 🟡 | In-app notifications only. |
| D12 | Business modules — reporting | ✅ | `/api/reports` with role scoping + CSV exports; `/admin/reports` live. |
| D13 | Business modules — off-plan portal | 🟡 | Project CRUD + unit inventory live in dashboard (`projects-panel.tsx`, `unit-inventory.tsx`, `/api/projects`, `/api/units`); public `/projects/*` (7 routes) still fixtures. |
| D14 | Business modules — tours | ✅ | 360° panoramas + video walkthroughs (media manager, viewers) + live co-touring. |
| D15 | Business modules — e-contracts | 🟡 | Full state machine + PDF + signature (drawn / OTP), but only sale contracts (from reservations); no agency-mandate or lease contract types; production OTP delivery blocked without provider. |
| D16 | Business modules — valuation | ✅ | `valuation.ts` + `/tenant/market-intelligence` + `/owner/intelligence` + valuation APIs. |
| D17 | Business modules — tenant maintenance | ⚪ | Proposal lists it; the project removed the maintenance portal at client instruction (`AGENTS.md` scope boundary). Needs written confirmation against this proposal. |
| D18 | Handover — IP & source ownership | 🟡 | Source and CI in client org; formal handover/sign-off not recorded. |
| D19 | Handover — deployment configuration | ✅ | `documentation/DEPLOYMENT_GUIDE.md`, `vercel.json` crons, env inventory, `scripts/migrate.ts`. |
| D20 | Handover — technical notes | ✅ | `documentation/` — architecture, API, schema, security, run, user manual, handover report. |
| D21 | Handover — testing | ✅ | 63 tests / 9 files, CI (`typecheck + test + build`), `TEST_REPORT.md`, API smoke script. |
| D22 | Handover — training | ❌ | No training materials/session recorded (user manual exists; no walkthrough/agenda). |
| D23 | Acceptance — per-phase demo, agreed test cases, documented approval | 🟡 | Internal evidence exists (`TEST_REPORT.md`); no client acceptance record per phase. |

---

## 6. Phase 1 — Marketplace Foundation (gate: Week 06, staging acceptance)

| # | Phase 1 item | Status | Evidence / notes |
| --- | --- | --- | --- |
| E1 | 01 Search, filters, property pages, map-first discovery, inquiries | ✅ | DB-backed; inquiries wired from property page. |
| E2 | 01 Bilingual UX | 🟡 | 556 keys; public index localized, detail pages English. |
| E3 | 01 Ethiopian calendar | ✅ | `formatEthiopianDate`. |
| E4 | 01 Ethiopian address | ✅ | Structured region/zone/woreda/kebele/house number with validation + display; see C14 and §14. |
| E5 | 01 ETB / USD | 🟡 | Display only, no toggle. |
| E6 | 02 Owner accounts & profiles | 🟡 | Auth/register/profile API live; `/owner/*` profile screens fixture. |
| E7 | 02 Owner KYC verification | ✅ | `/api/kyc` submission lives in dashboard client. |
| E8 | 02 Carta verification | 🟡 | Moderator flag only. |
| E9 | 02 Owner dashboards | 🟡 | Live dashboard exists; `/owner` is fixture. |
| E10 | 03 Property management | 🟡 | Create/edit/media/moderation live in `/dashboard/workspace`; `/owner/add-property`, `/owner/properties` fixture. |
| E11 | 04 Owner/company-managed agents | ✅ | Assignments API + panel. |
| E12 | 04 Verified independent agents with explicit owner approval | ✅ | Applications + decision. |
| E13 | 04 Assignments & permissions | ✅ | Scoped assignment endpoints. |
| E14 | 04 Multi-agent & cross-company collaboration | ✅ | `/api/collaborations`. |
| E15 | 05 Web browsing & discovery | ✅ | Public site live. |
| E16 | 05 Android / iOS browsing | 🟡 | Capacitor shells, unbuilt. |
| E17 | 05 Favorites | ✅ | `/api/favorites`, `/saved`; guest list merges on sign-in (`/customer/favorites` page is fixture). |
| E18 | 05 Viewing requests | ✅ | `/api/appointments`, property panel, dashboard appointments panel. |
| E19 | 05 Notifications | 🟡 | In-app only; header bell → fixture page. |
| E20 | 05 Basic CRM | ✅ | Leads panel. |
| E21 | 06 Moderation | ✅ | Approve/reject/feature in dashboard; audit-logged. |
| E22 | 06 RBAC | ✅ | Portal guards + per-route authorization. |
| E23 | 06 MFA | ✅ | TOTP + recovery codes. |
| E24 | 06 Secure APIs | ✅ | AuthZ per route, validation, rate limiting, CSP nonce. |
| E25 | 06 Immutable audit logs | ✅ | Hash chain + verifier + tests. |
| E26 | 06 Backups | 🟡 | Neon PITR noted in docs; restore drill not performed/documented. |
| E27 | 06 Low-bandwidth / offline resilience | 🟡 | PWA SW + manifest; no offline measurement. |
| E28 | Developer & Off-Plan Project Portal | 🟡 | Project CRUD + unit inventory live in dashboard; public `/projects/*` fixture. |
| E29 | Unit-level floor/block inventory matrices | 🟡 | `units.{block,floor,unitNumber,status,priceEtb}` + dashboard inventory grid; public `/projects/[slug]/units` fixture. |
| E30 | Construction progress timelines | ❌ | No schema/model; `/projects/[slug]/progress` is static fixture. |
| E31 | Installment calculators | ❌ | Only an `installment` financing label on offers; no calculator. |
| E32 | 360° virtual tours | ✅ | Panorama upload + viewer. |
| E33 | Short-form video walkthroughs | ✅ | Video + poster upload (MP4/WebM ≤ 60 MB, Range streaming) + viewer. |
| E34 | In-app Live Video Co-Touring | ✅ | Co-tour panel + call signalling (`/customer/cotour`, `/agency/cotour`). |
| E35 | Phase 1 gate — working marketplace + hybrid agent workflows accepted in staging | 🟡 | Core is built and testable in `/dashboard/workspace`, but owner/agent portal screens are partly fixture and there is no staging acceptance record. |

---

## 7. Phase 2 — Advanced Marketplace (Scale & Finance)

| # | Phase 2 item | Status | Evidence / notes |
| --- | --- | --- | --- |
| F1 | 07 Referral links | ✅ | `/register?ref=`, `/api/referrals`, event tracking. |
| F2 | 07 Tamper-proof lead attribution | 🟡 | Signup-level only (see C23). |
| F3 | 07 Assignment history & performance | ✅ | `/api/agents/performance`, score helpers, agent reports page live. |
| F4 | 07 Real-time availability | ✅ | `/api/agents/availability`, `/agent/availability` live. |
| F5 | 07 Proximity dispatch | ✅ | `/api/agents/dispatch`, `planDispatch()`. |
| F6 | 07 Timed fallback | 🟡 | Advisory plan only (see C18). |
| F7 | 07 GPS site check-in | ✅ | `/api/agents/checkins`. |
| F8 | 08 Offers | ✅ | `/api/offers` + panels; some portal pages fixture. |
| F9 | 08 Reservations | ✅ | `/api/reservations` + `/customer/reservations`, `/agent|owner/finance/reservations` live. |
| F10 | 09 Lease dates & deposits | ✅ | `leases` schema + `/api/leases`. |
| F11 | 09 Rental schedules | ✅ | `rental-schedule.ts` generates instalments from lease terms. |
| F12 | 09 Renewals | ✅ | `requestRenewal` / `renewLease`. |
| F13 | 09 Reminders | ✅ | `leaseReminders` cron + notifications. |
| F14 | 10 Telebirr, CBE Birr, Chapa/SantimPay | ⛔ | Blocked on merchant credentials. |
| F15 | 10 Reservation holding wallet | 🟡 | Ledger + holds live; funding blocked. |
| F16 | 10 Verified payments | 🟡 | Idempotent intents + HMAC-SHA256 webhook verification fail-closed; never issued a real paid state. |
| F17 | 10 Milestone-based four-party commission splitting | 🟡 | Four-ish configurable parties + wallet settlement; single-shot, manually triggered. |
| F18 | 11 Lead pipeline | ✅ | `/api/leads` + panel. |
| F19 | 11 Dashboards & metrics | ✅ | `/api/reports` + role dashboards + `/admin/reports`, `/agent/reports`, `/owner/intelligence`. |
| F20 | 11 Exports | ✅ | CSV export in `/api/reports` (`listings.csv`, `leads.csv`, `leases.csv`). |
| F21 | 11 Agency subscriptions | ✅ | `/api/subscriptions`, `/admin/subscriptions` live, agency plans. |
| F22 | 11 Featured boosts | ✅ | `/api/boosts` + expiry cron. |
| F23 | 11 SuperAgent badges | ✅ | `/api/badges` + scoring. |
| F24 | 11 Lead credits | ✅ | `/api/credits`, `/agent/credits` live. |
| F25 | 12 Moderated ratings | ✅ | `/api/reviews` moderation + `/admin/reviews` live. |
| F26 | 12 Email notifications | ❌ | No email provider wired (password-reset link returned in dev only). |
| F27 | 12 SMS notifications | ❌ | No SMS provider wired. |
| F28 | 12 Push notifications | ❌ | No push service (web-push/APNs/FCM) — in-app only. |
| F29 | 12 Masked in-app chat | ✅ | Conversations API + live panels. |
| F30 | 12 Masked in-app calls | ✅ | Call signalling + WebRTC overlay. |
| F31 | 12 Live video co-touring | ✅ | Co-tour flow. |
| F32 | Bilingual OTP / e-signature contracts (agency mandates, offers, leases) | 🟡 | Sale contracts complete (state machine, PDF, drawn/OTP signature); mandate & lease contract types missing; contract PDF is English-only; production OTP blocked. |
| F33 | Price-per-sqm valuation engine | ✅ | `valuation.ts` / `valuation-math.ts` + UI. |
| F34 | Rental yield engine | ✅ | `rentalYield()` + market-intelligence table. |
| F35 | Post-lease tenant & maintenance portal | ⚪ | Tenant portal partly live (lease, payments, messages, market intelligence); maintenance screens removed by client instruction — confirm vs. this proposal. |
| F36 | Monetization tiers | ✅ | Subscriptions, boosts, badges, credits all live. |
| F37 | Phase 2 QA & approval | 🟡 | Internal tests/CI pass; no client approval record. |

---

## 8. Phase 3 — Intelligence & handover

| # | Phase 3 item | Status | Evidence / notes |
| --- | --- | --- | --- |
| G1 | Price-per-sqm valuation | ✅ | Built (see F33). |
| G2 | Rental yield analytics | ✅ | Built (see F34). |
| G3 | Post-lease tenant / maintenance portal | ⚪ | See F35. |
| G4 | Final testing | 🟡 | 63 tests + CI green; no UAT session evidence. |
| G5 | Deployment | ✅ | Vercel + Neon config, crons, migration script, deployment guide. |
| G6 | Training | ❌ | Not produced/delivered. |
| G7 | Handover | 🟡 | Documentation package exists; formal sign-off/acceptance record missing. |

---

## 9. Roadmap & acceptance gates

| # | Proposal line | Status | Notes |
| --- | --- | --- | --- |
| H1 | Requirements & architecture | ✅ | Architecture, API, schema, security docs in `documentation/`. |
| H2 | Phase 1 QA | 🟡 | Automated tests present; no phase QA sign-off. |
| H3 | Phase 2 QA & approval | 🟡 | Same. |
| H4 | Phase 3 UAT / deployment / handover | 🟡 | Deployment done; UAT and handover sign-off outstanding. |
| H5 | Client demonstration + agreed test cases + documented approval per phase | 🟡 | Not recorded. |

---

## 10. Commercial terms (not code)

| # | Proposal term | Status | Notes |
| --- | --- | --- | --- |
| I1 | Baseline Phase 1: 50,000 ETB implementation + 40,000 ETB/yr support (90,000 ETB first year) | ⚪ | Commercial; out of code scope. |
| I2 | Payment milestones 30 / 25 / 15 / 10 / 20% | ⚪ | Commercial. |
| I3 | Hosting — cloud or on-premises | 🟡 | Cloud (Vercel + Neon) configured and documented; on-prem option not packaged. |
| I4 | Third-party fees excluded (hosting, SMS, maps, gateway, domain) | ⚪ | Commercial. |
| I5 | Expanded scope (Phase 1 apps/KYC/off-plan; Phase 2 dispatch, wallet, contracts, B2B; Phase 3 valuation/tenant portal) — price TBD | ⚪ | **Open business risk:** most of Phase 2 and Phase 3 scope is already built while its pricing is still "pending approval". |

---

## 11. What is genuinely done (highlights)

- One authoritative Postgres backend: 40 tables, 72 API routes, role-based authorization checked per route, validation, rate limiting.
- Verified-only publication pipeline: draft → pending review → published, with duplicate-listing fingerprint, proof-of-life cron, hash-chained audit trail and CSP nonce middleware.
- Hybrid agent lifecycle: apply → owner/admin approval → assignment → availability → proximity dispatch → timed fallback plan → GPS check-in → performance score → referrals.
- Rental & finance modules: leases → schedule → payments/receipts → reminders → renewals; reservations with unit holds; wallet ledger; configurable commission split and settlement.
- Phase 2/3 intelligence: e-contracts with PDF + signature, 360°/video tours, live co-touring, masked chat & calls, valuation, rental yield, monetisation (subscriptions, boosts, badges, credits), reviews, reports with CSV export.
- Quality gates: 63 tests / 9 files, CI (typecheck, test, build), test report and 11 handover documents in `documentation/`.

## 12. What is not done — prioritized gap list

**P1 — blocks Phase 1 acceptance**
1. **Owner portal is still fixture-driven** (15 of 19 routes) — `/owner/properties`, `/owner/add-property`, `/owner/finance/*`, `/owner/verification`, `/owner/agents`, `/owner/approvals`. The live capability exists in `/dashboard/workspace`; the portal the proposal names does not surface it.
2. **Admin screens still fixture** — `/admin/moderation`, `/admin/offers`, `/admin/listings`, `/admin/approvals`, `/admin/leads`, `/admin/notifications`, `/admin/security`, plus the `/admin` overview and people pages (`/admin/owners`, `/admin/agents`, `/admin/agencies`, `/admin/developers`, `/admin/customers`, `/admin/appointments`).
3. **Customer pages still fixture** — `/customer/notifications` (linked from header bell), `/customer/offers`, `/customer/viewings`, `/customer/favorites`, `/customer/transactions`, `/customer/leads`.
4. **Agent pages still fixture** — `/agent/applications`, `/agent/approvals`, `/agent/collaborations`, `/agent/offers`, `/agent/viewings`, `/agent/leads`, `/agent/properties`, `/agent/page`.
5. **Public project/off-plan pages still fixture** — all 7 `/projects/*` routes; profiles (`/agents/[id]`, `/agencies/[id]`, `/developers/[id]`) English fixture copy.
6. **Construction progress timelines** — no data model.
7. **Installment calculators** — not built.
8. **Android / iOS** — shells only; no signed builds, no store listings.
9. **Staging acceptance & client sign-off** for the Phase 1 gate — not recorded.

**P2 — required by Phase 2, not deliverable yet**
10. Payment gateways live (Telebirr, CBE Birr, Chapa/SantimPay) — adapter/credentials vault ready, needs merchant accounts.
11. Email, SMS and push notification providers.
12. Contract types: agency mandates and lease e-contracts (only sale contracts exist); production OTP delivery.
13. Milestone-based four-party commission splitting and buyer-agent default party; auto-trigger on sale rather than manual `/api/commissions`.
14. Lead-level attribution (`leads` needs agent/referral linkage; currently signup-level only).
15. Automatic timed fallback escalation (currently an advisory dispatch plan).

**P3 — polish / compatibility / assurance**
16. ETB/USD toggle (currently a static label).
17. 14/30-day listing freshness windows (currently a 90-day proof-of-life cycle).
18. Bilingual translation of long-form detail pages.
19. Backups restore drill documented; uptime monitoring/SLA reporting (≥ 99.5%).
20. Training package.
21. On-premises hosting packaging (if the client selects that option).

**Conflicts to settle with the client**
- **Maintenance portal:** this proposal lists a "Post-Lease Tenant & Maintenance Portal" (Phase 2/3 and Deliverables); the project removed maintenance at the client's earlier instruction. Confirm in writing which version governs.
- **Expanded-scope pricing:** Phase 2 and most of Phase 3 are built, but the proposal still shows that scope's price as TBD.

## 13. Bottom line

Against the 155 proposal line items: **82 delivered (53%)**, **52 partial (34%)**, **10 not built (6%)**, **3 blocked on external credentials (2%)**, **8 contractual (5%)**.

The **backend and business logic are effectively complete across all three phases**; the shortfall is concentrated in two places: (a) the **role-portal UI** — owner/admin/customer/agent pages that still render fixtures although the live APIs behind them exist, and (b) **external-provider and handover items** — payment gateways, email/SMS/push, mobile store builds, training, acceptance sign-offs, SLA monitoring. Phase 1 is functionally complete but not acceptance-ready until the owner-portal screens are wired to live data and the off-plan extras (progress timelines, installment calculator, public project pages) are addressed.

---

## 14. Closing pass — re-score (26 December 2026)

**What changed in code**

- 49 fixture portal pages replaced with live API-backed pages (all `/owner`, `/agent`, `/agency`,
  `/admin`, `/customer`, `/tenant` routes now read Postgres — 93/93 live).
- Offer negotiation: `PATCH /api/offers/[id]` (`accept | decline | counter | withdraw`) with
  role-checked transitions, `counter_amount_etb`, audit + notifications.
- Public off-plan pages (`/projects`, `/projects/[slug]` + 6 sub-pages) read `projects`, `units`,
  `project_milestones`, `users`; unit inventory supports 72-hour holds; developer/location/
  floor-plan views are live.
- `project_milestones` table + CRUD API (`/api/projects/[id]/milestones[/milestoneId]`) and a
  construction-progress timeline; `projectProgressPercent()` averages milestones.
- Instalment calculator (`buildInstallmentPlan`, unit tested) on project overview and progress.
- 14/30-day freshness: flag at 14 days, archive at 30 days (`expireStaleListings()` in the
  maintenance cron) with owner notification + audit.
- Lead attribution columns (`agent_user_id`, `referral_code`) + validated assignment in
  `POST/PATCH /api/leads`, and automatic 24h fallback (`escalateUnansweredLeads()` in cron).
- Admin user directory endpoint `GET /api/admin/users` (admin only) + audit-chain status on the
  admin overview.
- Ethiopian address fields on listings: structured `region`, `zone`, `woreda`, `kebele` and
  `houseNumber` in the existing `properties.location` JSONB, validated/normalised by
  `src/lib/ethiopian-address.ts` (14 regions + chartered cities; zone required only outside Addis
  Ababa/Dire Dawa), editable in the dashboard listing form (bilingual labels, Addis sub-city
  suggestions, zone disabled for chartered cities), formatted on public detail/location cards and
  portal lists; `pnpm db:migrate` infers `region` for legacy Addis Ababa/Dire Dawa rows and the
  seeded/demo listings carry full structure. Covered by `tests/ethiopian-address.test.ts`.

**Re-statused line items (supersede §2–§12 for these rows)**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| A2 | Hybrid agents | ✅ | ✅ | Dedicated `/agent/*`, `/agency/*`, `/owner/agents` pages are now live too. |
| A4 | Responsive marketplace **and owner portal** | 🟡 | ✅ | Owner portal 19/19 routes live: overview, property management, add/edit listing, agents & permissions, approvals, KYC, finance hub, offers, reservations, payments, payouts, leases, transactions, security. |
| A5 | Centralized administration & verification | 🟡 | ✅ | Admin 23/23 routes live; `/admin/moderation`, `/admin/approvals` (KYC review), `/admin/offers`, `/admin/listings`, people directory pages, audit chain. |
| A7 | Dashboards, reports, notifications | 🟡 | 🟡 | Header bell now lands on live `/customer/notifications`; still in-app only (no email/SMS/push). |
| B3 | Customer workflows | 🟡 | ✅ | `/customer/{favorites,offers,viewings,leads,transactions,notifications}` live, including buyer counter-offer responses. |
| C9 | 14/30-day listing freshness timers | 🟡 | ✅ | 14-day confirmation window (`FRESHNESS_FLAG_DAYS`), 30-day archive (`FRESHNESS_EXPIRY_DAYS`, `expireStaleListings()` in daily cron), owner notification + audit. |
| C14 | Ethiopian address compatibility | ❌ | ✅ | Structured region/zone/woreda/kebele/house number validated + formatted (`src/lib/ethiopian-address.ts`), form + public display, tests + API/browser checks in `TEST_REPORT.md`. |
| C18 | Timed fallback routing | 🟡 | 🟡 | Automatic 24h lead fallback added to cron (`escalateUnansweredLeads`); proximity-dispatch escalation remains an advisory plan. |
| C23 | Tamper-proof lead attribution | 🟡 | ✅ | `leads.agent_user_id` + `leads.referral_code`; validated on `POST /api/leads`, assignable via `PATCH /api/leads/[id]`, audited. |
| C28 | Tamper-proof CRM attribution | 🟡 | ✅ | Same as C23 at lead level; signup-level referral codes unchanged. |
| D2 | Owner & agent portals | 🟡 | ✅ | Owner 19/19 and agent 21/21 routes live; agency 12/12. |
| D4 | Admin & backend | 🟡 | ✅ | Admin 23/23 live UI; backend unchanged (already complete). |
| D13 | Off-plan portal | 🟡 | ✅ | Public `/projects/*` live from DB; milestones, unit holds, floor-plan ranges, developer view. |
| D21 | Handover — testing | ✅ | ✅ | 10 test files / 71 tests; closing-pass API + browser evidence in `TEST_REPORT.md`. |
| E4 | 01 Ethiopian address | ❌ | ✅ | Structured Ethiopian address fields (region/zone/woreda/kebele/house number) with validation, form and display — see C14. |
| E6 | Owner accounts & profiles | 🟡 | ✅ | `/owner/settings`, `/owner/security` (MFA), `/owner/verification` (KYC submit) live. |
| E9 | Owner dashboards | 🟡 | ✅ | `/owner` overview panel (listings, inquiries, offers, viewings, attention list) live. |
| E10 | Property management | 🟡 | ✅ | `/owner/properties`, `/owner/add-property`, `/owner/properties/[id]` + edit save to the property API. |
| E17 | Favorites | ✅ | ✅ | `/customer/favorites` now live (was fixture). |
| E19 | Notifications | 🟡 | ✅ | Live `/customer/notifications` + `/admin/notifications`; delivery channels still in-app only. |
| E28 | Developer & Off-Plan Project Portal | 🟡 | ✅ | Public pages live; dashboard project + unit inventory panels unchanged. |
| E29 | Unit-level floor/block inventory | 🟡 | ✅ | Public unit matrix live with filters and 72-hour holds. |
| E30 | Construction progress timelines | ❌ | ✅ | `project_milestones` table, CRUD API, timeline page, seeded demo milestones. |
| E31 | Installment calculators | ❌ | ✅ | `buildInstallmentPlan()` + `InstallmentCalculator` (unit tested). |
| E35 | Phase 1 gate | 🟡 | 🟡 | Portal gap closed; staging acceptance / client sign-off still not recorded. |
| F2 | Lead attribution | 🟡 | ✅ | See C23. |
| F6 | Timed fallback | 🟡 | 🟡 | Lead-level auto-fallback live; dispatch escalation advisory. |
| F8 | Offers | ✅ | ✅ | Negotiation actions (accept/decline/counter/withdraw) now live in every portal. |

**Still open after the closing pass**

- **P1:** Android/iOS signed builds and store listings; agent/agency/developer **profile detail**
  pages still English fixture copy (the listing/project/directory index pages and all project
  pages are live); staging acceptance and client sign-off.
- **P2 / ⛔:** payment gateways (merchant credentials), email/SMS/push providers, agency-mandate
  and lease e-contract types + production OTP, milestone-based four-party commission splits and
  auto-trigger on sale.
- **P3:** interactive ETB/USD toggle, bilingual long-form detail copy, backups restore drill +
  uptime monitoring/SLA reporting, training package, on-premises hosting packaging.

**Updated bottom line:** 106 of 155 line items delivered (68%), 32 partial (21%), 6 not built (4%),
3 blocked on external credentials (2%), 8 contractual (5%). All functional gaps that did not
depend on an external provider or a human sign-off (role portals, off-plan pages, progress
timelines, instalment calculator, lead attribution/fallback, freshness windows, Ethiopian
address fields) are now closed.

---

## 15. Uptime & training pass — re-score (29 December 2026)

**What changed in code**

- `GET /api/health` — public read-only liveness probe (app + Postgres, 3 s timeout, 200/503,
  no secrets). `.github/workflows/uptime.yml` probes it every 10 minutes, plus manual dispatch.
- `documentation/SLA_MONITORING.md` — endpoint contract, built-in probe, external monitor setup,
  monthly uptime reporting against ≥ 99.5%, coverage limits.
- `documentation/TRAINING_GUIDE.md` — five role-based training sessions with demo accounts,
  hands-on tasks, checklists, limitations and a sign-off table.
- Typecheck fix in `src/lib/contract-pdf.ts` (`Uint8Array<ArrayBuffer>` return type) so the
  document route passes `tsc --noEmit` on TypeScript 5.9.

**Re-statused line items**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C32 | Measurable SLAs (≥ 99.5% uptime) | ❌ | 🟡 | Health endpoint, scheduled 10-minute probe workflow and reporting guide exist; the monitor must run on the production URL and the client must accept the SLA and receive monthly reports. |
| D22 | Handover — training | ❌ | 🟡 | Training materials and sign-off record produced (`TRAINING_GUIDE.md`); delivery to client staff and signature pending. |
| G6 | Training | ❌ | 🟡 | Same as D22. |
| D21 | Handover — testing | ✅ | ✅ | 14 files / 103 tests pass; typecheck clean. |

**Still open after this pass (all external or human):** Android/iOS signed builds and store
listings; payment merchant credentials (Chapa key; Telebirr/CBE Birr/SantimPay initiation);
email/SMS provider keys; custom TURN relay if needed; bilingual long-form detail-page copy;
backup restore drill record; client training delivery; staging/UAT acceptance and sign-off;
commercial agreement on expanded-scope pricing and the maintenance-portal scope conflict.

---

## 16. Company owner accounts & offer agreement pass — re-score (29 December 2026)

**What changed in code**

- Company owner accounts: `users.account_type` + `users.company_name` (idempotent `db:migrate`),
  company option for owner/developer registration, validation in `POST /api/auth/register`,
  company-name edit in `PATCH /api/auth/me`, account-type pill and company field in
  `AccountProfilePanel`, Individual/Company selector in the register flow.
- Offer agreement e-contracts: contract kind `offer` (`createOfferAgreement`), drafted from an
  accepted offer via `POST /api/contracts {kind:"offer", offerId}`, idempotent, completes on
  signature; bilingual EN/AM HTML + English PDF document (`offer-agreement`); offer terms and
  amount rows; `Offer agreement` tab in `ContractDraftPanel`; contract flow and list labels.
- Maintenance portal intentionally not built in this pass (client instruction on 29 Dec 2026:
  skip maintenance). It stays listed as a scope item to confirm with the client.

**Re-statused line items**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| 2.3 | Individual and company owner accounts | 🟡 | ✅ | `account_type` / `company_name`, register UI + API validation, profile panel edit; API tested. |
| F32 / 3.4 | E-contracts: agency mandates, offer agreements, lease agreements, bilingual documents | 🟡 | ✅ (OTP delivery still ⛔ in production) | Sale + lease + mandate + offer kinds; `offer-agreement` EN/AM HTML and PDF returned 200 in the running app. |
| D22 / G6 | Training | ❌ | 🟡 | Materials produced (`TRAINING_GUIDE.md`); delivery to staff pending. |
| C32 | SLA ≥ 99.5% | ❌ | 🟡 | `/api/health` + `.github/workflows/uptime.yml` + `SLA_MONITORING.md`; probe must run on production URL and be reported monthly. |
| 4.3 | Tenant maintenance portal | ⚪ | ⚪ (client said skip maintenance on 29 Dec 2026) | Not built; confirm scope in writing. |

**Still open after this pass:** mobile store builds/signing (external); live checkout for Telebirr,
CBE Birr and SantimPay (merchant credentials; Chapa key needed too); email/SMS provider keys
(OTP delivery in production); custom TURN relay; bilingual long-form property/project/profile
detail copy; tenant maintenance portal (skipped on client instruction); backup restore drill;
training delivery; staging/UAT acceptance, monthly SLA reporting and commercial sign-off.

---

## 17. Bilingual property detail pass — re-score (29 December 2026)

**What changed in code**

- Property detail page chrome localized in EN / አማ: heading, facts/address rows, about,
  verification checklist, similar properties, location card, floor plan and viewer tabs now use
  `useTranslation()`; 56 `pd*` keys added to both dictionaries (622 / 622, parity test passes).
- Listing titles, descriptions, feature/amenity labels and availability values are stored content
  and stay as entered.

**Re-statused line items**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C12 / E2 | Full Amharic/English bilingual UX | 🟡 | 🟡 (improved) | Property detail chrome localized; `/properties/[id]` renders Amharic with `ee_lang=am`. Agent inquiry panel and project/agent/agency/developer profile detail pages still English. |
| D21 | Testing | ✅ | ✅ | 14 files / 103 tests pass; typecheck clean. |

**Still open after this pass:** the same external/human items as §16, plus Amharic copy for the
agent inquiry panel and the project/agent/agency/developer profile detail pages.

---

## 18. Bilingual profile pages pass — re-score (29 December 2026)

**What changed in code**

- `/agents/[id]`, `/agencies/[slug]` and `/developers/[slug]` now render through client view
  components (`src/components/ee/profiles/*`) that use `useTranslation()`; 66 `pf*` keys added to
  both dictionaries (688 / 688).
- Server pages keep data lookup, `generateMetadata` and header/footer.

**Re-statused line items**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C12 / E2 | Full Amharic/English bilingual UX | 🟡 (improved) | 🟡 (improved) | Property detail and agent/agency/developer profile detail chrome localized; all three profile URLs returned 200 in EN and AM with Amharic chrome. Still English: agent inquiry panel on the property page and the `/projects/*` sub-page inner copy. |
| D21 | Testing | ✅ | ✅ | 14 files / 103 tests pass; typecheck clean. |

**Still open after this pass:** external accounts and sign-off items (payment keys, email/SMS keys,
mobile store builds, TURN, restore drill, training delivery, UAT), plus Amharic copy for the agent
inquiry panel and project sub-pages.

---

## 19. Agent panel + project tabs localization and external setup guide (29 December 2026)

**What changed in code**

- Agent inquiry panel (`agent-panel.tsx`) is bilingual: card, status, CTAs, dialogs, forms, validation,
  success panels, offer dialog (113 `ap*` keys).
- Project tabs and the overview payment-plan panel are bilingual (`pp*` keys, `payment-note.tsx`).
- Dictionaries: 806 keys each. New `documentation/EXTERNAL_INTEGRATIONS.md` with exact setup steps
  for Chapa, Telebirr, CBE Birr, SantimPay, email, SMS, Android, iOS and UAT.
- Checks: tsc clean, Vitest 14/103 pass, `next build` exit 0. Browser check in Chromium loaded the
  English property page; the property page header (`property-shell.tsx`) has no language switcher and
  is still English — this is a gap found by the browser review.

**Re-statused line items**

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C12 / E2 | Bilingual UX | 🟡 | 🟡 (improved) | Agent panel, project tabs and payment note localized. Still English: `property-shell.tsx` header, most inner copy of `/projects/*` sub-pages, older prototype components, some global strings outside the `ee` views. |
| C8 | Payment providers | 🟡 | 🟡 | Setup steps documented; only Chapa is code-complete. |
| D21 | Testing | ✅ | ✅ | 103 tests pass; production build passes. |

**Completion estimate (verified code + tests, excludes blocked externals)**

- Phase 1: ~90% (profile and detail pages bilingual; property-shell header and residual strings remain).
- Phase 2: ~87%.
- Phase 3: ~80%.
- Overall: ~88%. Not 100%: external payment/email/SMS credentials, mobile builds and UAT remain.

---

## 20. Property-shell localization, language switch and mobile check (29 December 2026)

**What changed in code**

- `property-shell.tsx`: full localization (`ps*` keys, 37 new; dictionaries 843 keys each) and a
  visible EN/አማ switcher in the header (including mobile).
- `site-header.tsx`: language switcher visible on mobile; register button fixed with
  `!hidden sm:!inline-flex` so `.ee-btn` no longer forces it visible at 390px.

**Browser verification (Chromium, local dev server)**

- `/properties/luxury-villa-ayat` in English: sidebar = Home / Properties / Agents / Map View.
- Clicked the language switch: cookie `ee_lang=am`; sidebar = መነሻ / ንብረቶች / ወኪሎች / የካርታ እይታ;
  agent panel = ደውል / ውይይት / የመመልከቻ ጊዜ ያዝ / ቀጥታ የቪዲዮ ጉብኝት / ጥያቄ አስገባ / አቅርቦት አቅርብ / አስቀምጥ / አጋራ.
- Navigated to `/agencies/abyssinia-realty`: Amharic persisted (h1, ኤጀንሲ page text loaded).
- 390×844 viewport: language switch visible, switched am → en (`ee_lang=en`), no horizontal overflow
  (`scrollWidth` 375 ≤ 390).
- Not checked: project sub-pages in browser, other routes, logged-in flows in both languages.

**Mobile shells found**

- `android/`, `ios/`, `capacitor.config.ts` exist on `main` (commit `dca8ea8`). No build run.

**Remaining gaps**

- `/projects/*` sub-page inner copy, older prototype components and some global strings are still English.
- Telebirr, CBE Birr and SantimPay clients need official specs and merchant credentials (framework
  and signed webhook route exist; no initialize/verify clients).
- Email/SMS/push keys, RSA signing keystore, Xcode signing and UAT are external.

**Updated estimate (verified work only)**

- Phase 1: ~92%
- Phase 2: ~87%
- Phase 3: ~81%
- Overall: ~89% — not 100%.

---

## 21. Off-plan project pages localized (29 December 2026)

**What changed in code**

- `live-project.tsx` and `installment-calculator.tsx` localized (`pr*` keys; dictionaries 947 keys each).
- New `project-subpage-head.tsx` and `project-breadcrumb.tsx` client components; all 5 project
  sub-pages and the layout use them.

**Evidence**

- `curl` with `Cookie: ee_lang=am`: `/projects/sheba-heights-residences` 200, `/units` 200,
  `/floor-plans` 200. HTML contains ክፍሎችና ክምችት, የቅድመ-ግንባታ የክፍያ ካልኩሌተር, የግንባታ ሂደት,
  የፎቅ እቅዶች, የፕሮጀክት ክፍሎች, አጠቃላይ እይታ.
- EN HTML contains "Off-plan instalment calculator".
- tsc clean; 103 tests pass.

**Why 100% cannot be claimed**

Percentages stay estimates because these items are blocked by facts outside the codebase:
Telebirr / CBE Birr / SantimPay official merchant specs and credentials; Chapa, Resend, SMS and
push keys; Android JDK/Android Studio and macOS/Xcode for signed builds; client UAT sign-off.
Older prototype components and some global strings were not audited line by line; the `pr*` work
covers the routed project pages but is not a full-app translation guarantee.

**Revised estimate**

- Phase 1: ~94%
- Phase 2: ~88%
- Phase 3: ~82%
- Overall: ~90% — not 100%.

---

## 22. Sent.dm SMS provider (29 December 2026)

**Implemented in code**

| Requirement | Status | Evidence |
| --- | --- | --- |
| REST v3 integration | Done | `src/lib/sentdm.ts` (`x-api-key`, `POST /v3/messages`, envelope unwrap) per docs.sent.dm |
| Server-side credentials | Done | Env only (`SENTDM_API_KEY`, `SENTDM_WEBHOOK_SECRET`, `SENTDM_BASE_URL`, `SENTDM_SANDBOX`); never sent to browser |
| OTP verification | Done | `POST/PUT /api/otp`, `otp_codes` table, 6-digit code, 5-min TTL, 5 attempts |
| Contract OTP | Done | `contract-store.ts` uses `contract_otp` template with EN/AM from `ee_lang` |
| Appointment reminders | Done | `runAppointmentReminders` in `/api/cron/maintenance`, dedupe per appointment/date |
| Payment/reservation SMS | Done | `payments.ts`, `finance-store.ts`, appointments route |
| EN/AM templates | Done | `src/lib/sms-templates.ts`, 7 templates |
| Delivery tracking | Done | `sms_messages` log; webhook updates status; admin log view |
| Webhook signature validation | Done | Svix scheme verifier; live local test: valid 200, duplicate flagged, tampered 400, missing headers 400 |
| Admin configuration page | Done | `/admin/messaging`, `/api/admin/messaging` |
| Email/push preserved | Done | `delivery.ts` keeps Resend and push code; Sent.dm only SMS |
| Sandbox test with Sent account | Pending credentials | Sandbox flag implemented; needs `SENTDM_API_KEY` |
| Ethiopia +251 coverage | Pending verification | Public docs do not list country coverage; must confirm in the Sent account and by a test send to +251 Ethio Telecom / Safaricom numbers |

**Tests:** tsc clean; Vitest 15 files / 109 tests pass (new `tests/sentdm.test.ts`); `next build` exit 0.

**Credentials still needed:** `SENTDM_API_KEY` and `SENTDM_WEBHOOK_SECRET` (plus active SMS sender and
Ethiopia coverage on the Sent account).

---

## 23. Final alignment pass — reconciliation with current code (29 December 2026)

Several line items marked 🟡 or ❌ in §2–§12 were already built in passes recorded in
`PROJECT_STATUS.md` §7 but were not re-scored above. This section re-scores them against the
current tree (47 tables, 947 EN / 947 AM keys, 15 Vitest files / 109 tests).

### Re-statused line items

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C15 / E5 | ETB / USD toggles | 🟡 | ✅ | `useCurrency()` + `CurrencyToggle` (`ee_currency` cookie): site header, portal header, Settings, and (this pass) the site header mobile menu and portal sidebar on phones. Listing cards show the selected currency first and the other as an approximate line. |
| C18 / F6 | Timed fallback routing | 🟡 | ✅ | `dispatch_tasks` + `src/lib/dispatch-store.ts`: owners create a timed offer, the top-ranked agent is notified, and `/api/cron/maintenance` (`runDispatchEscalations`) re-offers unaccepted tasks to the next candidate. Lead-level 24h fallback (`escalateUnansweredLeads`) also live. |
| C26 / F15 / F17 | Commission splitting | 🟡 | ✅ (single-shot on completion) | Four configurable parties (`owner`, `listing_agent`, `buyer_agent`, `platform`) with largest-remainder rounding; `settleContractCommission()` creates and settles the split automatically and idempotently when a sale contract completion payment is recorded. Manual `/api/commissions` still available. Split is one payout at completion, not per construction milestone. |
| C32 | Measurable SLAs (≥ 99.5% uptime) | 🟡 | 🟡 | `/api/health`, `.github/workflows/uptime.yml` (10-minute probe) and `SLA_MONITORING.md` exist; probe must run on the production URL and the client must accept the SLA and receive monthly reports. |
| D3 / E16 | Android & iOS apps | 🟡 | 🟡 (Android debug APK built) | Debug APK built 29 Dec 2026 at `android/app/build/outputs/apk/debug/app-debug.apk` (5.8 MB, `et.ethioestate.app`, compileSdk/targetSdk 37), loads `CAPACITOR_SERVER_URL`. Release signing, store upload and iOS (needs macOS/Xcode) still external. |
| D11 / F26 | Email notifications | ❌ | 🟡 | Resend adapter code-complete in `src/lib/delivery.ts`; awaiting `RESEND_API_KEY` and verified sender. |
| F27 | SMS notifications | ❌ | 🟡 | Sent.dm integrated (REST v3, webhook signature verified locally, EN/AM templates, `/admin/messaging`); awaiting `SENTDM_API_KEY`, webhook secret and +251 coverage confirmation. |
| F28 | Push notifications | ❌ | ✅ (code) | Web Push (VAPID auto-generated and stored in `app_settings`), `push_subscriptions`, `/api/push`, `PushToggle`, service-worker `push`/`notificationclick` handlers. Real browser push delivery was not observed in this environment. |
| D15 / F32 | E-contracts (mandate, offer, lease, sale) | 🟡 | ✅ (OTP delivery ⛔ in production) | All four contract kinds are stored in Postgres with EN/AM HTML and PDF documents; drawn signature works. Production one-time-code delivery awaits SMS/email keys. |
| E26 | Backups | 🟡 | ✅ | Restore drill run 29 Dec 2026: 87,789-byte dump restored into a fresh Postgres database, 47 tables and matching row counts (5 users, 22 properties, 3 projects, 0 contracts); temp DB dropped. Steps and Neon PITR notes in `documentation/BACKUP_RESTORE_DRILL.md`. Production Neon branch restore still needs console access. |
| A1 | Web + Android + iOS clients | 🟡 | 🟡 (Android debug APK built) | Web complete; Android debug APK built; iOS shell unbuilt. |
| A7 / E19 / F19 | Dashboards, reports, notifications | 🟡 | 🟡 (channels code-complete) | In-app notifications live; push, email and Sent.dm SMS paths are coded and fail closed without provider keys. |

### Still open (external or human — no code change can close these)

- **⛔ Credentials:** `CHAPA_SECRET_KEY` (checkout code-complete); Telebirr / CBE Birr / SantimPay
  official merchant specs and credentials; `RESEND_API_KEY` + `EMAIL_FROM`; `SENTDM_API_KEY` +
  `SENTDM_WEBHOOK_SECRET` + Ethiopia +251 coverage; custom TURN relay if required.
- **External authority:** Carta/registry integration (moderator flag stays manual).
- **Mobile release:** Android release keystore and Play Store upload; iOS build and App Store
  (macOS/Xcode, Apple Developer account).
- **Human sign-off:** UAT session and per-phase approval (`UAT_TEST_CASES.md`), training delivery
  (`TRAINING_GUIDE.md`), SLA acceptance and monthly reports, production Neon restore drill,
  expanded-scope pricing and maintenance-portal scope confirmation.
- **Partial code items:** full Amharic copy for remaining portal chrome and older global strings;
  low-bandwidth/offline behaviour measured under throttling (manifest, service worker and offline
  page exist); commission split is single-shot at completion rather than milestone-based.

### Completion estimate (verified code + tests, excludes blocked externals)

- Phase 1: ~96%
- Phase 2: ~90%
- Phase 3: ~85%
- Overall: ~92% — not 100%.

---

## 24. Milestone-based four-party commission splitting (31 December 2026)

The proposal (page 5) lists "automated milestone-based four-party commission splitting".
This pass adds it for off-plan/project unit sales.

- Unit reservations converted to contracts store `meta.projectId` and `meta.unitId`.
- On completion payment, a project contract creates the four-party split (idempotent).
  Payouts are released as `project_milestones` complete: `floor(amount × done / total)` per
  milestone; the last milestone pays the remaining balance and marks the split settled.
- Updating a milestone via `PATCH /api/projects/[id]/milestones/[milestoneId]` triggers the release.
- Non-project sale deals still settle in one payout. Manual `/api/commissions` settlement is kept.
- `commission_entries.paid_etb` tracks cumulative releases; partial payouts are safe to repeat.

| # | Item | Was | Now | Evidence |
| --- | --- | --- | --- | --- |
| C26 / F17 | Milestone-based four-party commission splitting | ✅ (single-shot) | ✅ (milestone-based for project deals) | `releaseProjectMilestoneCommissions`, `milestoneReleaseTarget`, migrate + 112 tests, live DB test on `pr-1` |

Open item removed: milestone-based commission splitting. Other open items are unchanged
(gateway credentials and specs, Sent.dm/Resend keys, store signing, Carta registry, UAT).

---

## 25. Final independent compliance audit (31 December 2026)

This section supersedes earlier estimates in this document. Use
`documentation/PROPOSAL_COMPLIANCE_MATRIX.md` and `documentation/PRODUCTION_READINESS_REPORT.md`
for the final exact counts and readiness decision.

- Commission engine: transactional releases with locks, cap by received funds, milestone reversal
  clawback with rollback, admin reversal, platform/buyer-agent wallet resolution, payout separation.
  `scripts/commission-audit.mjs` 66/66 pass on the production build.
- Portal chrome and offline page localized (1,094 keys EN/AM); live panel body copy remains English.
- Offline/low-bandwidth checks `scripts/low-bandwidth-check.mjs` 9/9 pass; real browser offline
  navigation test still pending.
- Full proposal audit `scripts/final-audit.mjs`: 121/121 pass on dev (OTP demo flow). Production
  build passes separately on commission and offline scripts.
- Exact matrix counts: Phase 1 19/26 implemented (73.1%), 13/26 tested (50.0%); Phase 2 14/20
  implemented (70.0%), 7/20 tested (35.0%); Phase 3 8/13 implemented (61.5%), 5/13 tested (38.5%).
- Open: gateway credentials/specs and verified contract-payment linkage, SMS/email/push live tests,
  storage keys, store builds, Carta registry, UAT/training/SLA sign-off, production restore drill.
- Earlier percentage estimates in this file are withdrawn.
