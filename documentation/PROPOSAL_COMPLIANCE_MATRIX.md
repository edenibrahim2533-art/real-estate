# EthioEstate — Final Proposal Compliance Matrix

**Audit date:** 31 December 2026
**Proposal baseline:** `Real_Estate_Proposal_Carlito.pdf` — Real Estate Marketplace, Complete Software Development
Proposal & System Requirements (7 pages, November 2026).
**Code baseline:** commit `053050c` plus the audit corrections in this pass.
**Scope note:** The tenant maintenance portal is out of scope by client instruction. It is marked `OUT`.
**Policy update (1 Jan 2027, commit `99ca5f3`):** Login-first access policy. Guests see a promotional landing page only. Property pages, search, map, directories and property APIs need a signed-in session. See `documentation/LOGIN_FIRST_POLICY.md`. This updates the access part of P1-02; the marketplace itself is unchanged after login.

## Status codes

| Code | Meaning | Counts as implemented | Counts as tested |
| --- | --- | --- | --- |
| `TESTED` | Code exists and a passing automated or live functional test covers it in this repository. | Yes | Yes |
| `CODE` | Code exists and compiles, but no passing functional test covers the full behaviour. | Yes | No |
| `PARTIAL` | A named part is missing or an external key is needed before the flow is complete. | No | No |
| `BLOCKED` | Needs an external authority or account. No code change can close it. | No | No |
| `EXTERNAL` | Client action or commercial item, not a build item. | No | No |
| `OUT` | Removed from scope by client instruction. Excluded from the denominator. | Excluded | Excluded |

Percentages are exact counts from this table. Formula:
implementation % = (TESTED + CODE) / (all rows except OUT) × 100.
tested % = TESTED / (all rows except OUT) × 100.
`PARTIAL`, `BLOCKED` and `EXTERNAL` rows are in the denominator and score 0.

## Phase 1 — Marketplace foundation

| ID | Requirement | Status | Source evidence | Test evidence / note |
| --- | --- | --- | --- | --- |
| P1-01 | Single unified backend for web, Android and iOS | TESTED | Next.js API routes + Postgres (47 tables), `src/lib/db/schema.ts` | `final-audit` health, API flows; `api/health` |
| P1-02 | Responsive marketplace website (login-first since 1 Jan 2027: guest landing page; marketplace after login) | TESTED | `src/app/{page,search,map,properties,agents,agencies,developers,projects}`, `src/lib/public-access.ts`, `src/components/ee/public-landing.tsx`, `documentation/LOGIN_FIRST_POLICY.md` | `scripts/login-first-security-check.mjs`: guest redirects, guest API 401, cross-account 403, role checks, expired session, logout invalidation; browser test: guest landing, login return to saved search, authenticated marketplace |
| P1-03 | Search, filters, map-first discovery and inquiries | TESTED | `/search`, `/map`, `/api/properties`, `/api/inquiries`, `search-params.ts` | `final-audit`: property create/publish/public read; pages 200; `tests/search-filters.test.ts` 11 tests; `tests/search-params.test.ts` |
| P1-04 | Property pages with photos, 360° tours and video walkthroughs | TESTED | `property-media.ts`, `/api/uploads`, `panorama-viewer`, `video-tour` | `final-audit`: panorama stored; `tests/property-media.test.ts` 5 tests |
| P1-05 | Full Amharic/English bilingual UX | PARTIAL | 1,405 EN/AM keys; home, search, map, saved, inbox, login, register, forgot/reset password, directory pages, property badges and unit status localized | Parity, key-coverage and portal-nav tests pass; browser test 1 Jan 2027: language switch changes html lang, headings and labels on home, forgot-password and saved pages; `scripts/i18n-live-check.mjs` finds English left on /messages (portal header), property photo room names and sample saved-search fixtures; portal page headers and admin/live panels are still English |
| P1-06 | Ethiopian calendar and address compatibility | TESTED | `format.ts`, `ethiopian-address.ts` | `tests/ethiopian-address.test.ts` 8 tests; `final-audit` address check |
| P1-07 | ETB/USD toggle | CODE | `currency.ts`, `currency-preference.tsx`, `ee_currency` cookie | Not covered by an automated test in this pass |
| P1-08 | Owner, agent, agency and developer accounts, profiles and dashboards | TESTED | `/api/auth/**`, role portals | `final-audit`: logins, 13/17/20/24 role pages 200 |
| P1-09 | KYC verification | TESTED | `/api/kyc`, admin review | `final-audit`: submit, verify, DB `kyc_status=verified` |
| P1-10 | Carta / title registry verification | BLOCKED | Moderator flag `cartaVerified` only | Registry API and legal authority are external |
| P1-11 | Hybrid agents: owner approval, assignments, permissions, multi-agent and cross-company collaboration | TESTED | `/api/agents/**`, `/api/collaborations` | `final-audit`: apply, approve, active assignment, non-assigned agent 403, collaboration row |
| P1-12 | Buyer/tenant experience: favorites, viewing requests, notifications, basic CRM | CODE | `/api/favorites`, `/api/appointments`, `/api/notifications`, `/api/leads` | Pages return 200; mutation paths are not all in the audit script |
| P1-13 | Property create/edit/moderation lifecycle | TESTED | `/api/properties/**` | `final-audit`: create → pending → admin publish/Carta; permissions |
| P1-14 | Duplicate-listing detection | CODE | `src/lib/listing-fingerprint.ts`, `findDuplicateProperties` | No dedicated automated test in this pass |
| P1-15 | 14/30-day freshness and proof-of-life timers | CODE | `/api/properties/[id]/proof-of-life`, `/api/cron/proof-of-life` | Maintenance cron runs in audit; proof-of-life route not directly tested |
| P1-16 | Moderation, RBAC, MFA, secure APIs and immutable audit logs | TESTED | `middleware.ts`, `mfa.ts`, `audit-chain.ts`, per-route auth | `final-audit`: RBAC 401/403s, MFA round trip, audit chain valid; `tests/mfa`, `tests/audit-chain` |
| P1-17 | Security headers, CSP nonce and rate limiting | CODE | `src/middleware.ts`, `src/lib/rate-limit.ts` | Browser CSP check is recorded in `TEST_REPORT.md`; rate limiter has no automated test |
| P1-18 | Backups and restore | PARTIAL | `documentation/BACKUP_RESTORE_DRILL.md` | Local drill documented; production Neon restore drill not performed |
| P1-19 | Low-bandwidth and offline resilience | PARTIAL | `public/sw.js`, `public/manifest.webmanifest`, `/offline`, network toasts | `scripts/low-bandwidth-check.mjs` 9/9 pass (re-verified 1 Jan 2027, landing gzip 16.2 kB, search 13.5 kB, API 3.4 kB); real browser service-worker offline navigation not run |
| P1-20 | Android application | PARTIAL | `android/`, `capacitor.config.ts`; debug APK exists | Release keystore, Play Console upload and device test are not done |
| P1-21 | iOS application | PARTIAL | `ios/App/**` configured | Never built (needs macOS/Xcode and Apple account); no device test |
| P1-22 | Developer and off-plan portal: unit-level inventory matrices | TESTED | `/api/projects/[id]/units`, unit inventory UI, public project pages | `final-audit` and `commission-audit`: create project/unit, public pages 200 |
| P1-23 | Construction progress timelines | TESTED | `project_milestones` CRUD and progress page | `final-audit` milestone create; `commission-audit` 4-milestone lifecycle |
| P1-24 | Installment calculators | TESTED | `installment-calculator.tsx`, `project-math.ts` | `tests/project-math.test.ts` 8 tests |
| P1-25 | In-app Live Video Co-Touring | CODE | `cotour-panel.tsx`, call signalling | Calls tested in `final-audit`; co-tour room flow not tested end to end |
| P1-26 | Phase 1 gate: staging demonstration and approval | EXTERNAL | `UAT_TEST_CASES.md` | Client session and signed acceptance not done |

## Phase 2 — Scale and finance

| ID | Requirement | Status | Source evidence | Test evidence / note |
| --- | --- | --- | --- | --- |
| P2-01 | Agent referrals, unique links, tamper-proof attribution, history and performance | TESTED | `/api/referrals/**`, `referral_events`, performance API | `final-audit`: code, click, signup attribution |
| P2-02 | Real-time availability, proximity dispatch and timed fallback routing | TESTED | `/api/agents/availability`, `/api/agents/dispatch`, `dispatch-store.ts` | `final-audit`: offer, accept, decline escalation |
| P2-03 | GPS site check-in | CODE | `/api/agents/checkins`, availability store | No automated check-in test in this pass |
| P2-04 | Offers and reservations | TESTED | `/api/offers`, `/api/reservations` | `final-audit`: offer accept; reservation hold and convert |
| P2-05 | Rental management: dates, deposits, schedules, renewals, reminders | TESTED | `/api/leases/**`, `rental-schedule.ts`, cron | `final-audit`: lease create, schedule, payment, renewal |
| P2-06 | Chapa payments: checkout, verify-before-paid, signed webhook | CODE | `chapa.ts`, `payments.ts`, `/api/payments/**` | `tests/chapa.test.ts` 15 tests; live audit confirms 503 fail-closed and no secret leak; real merchant payment not run |
| P2-07 | Telebirr payments | PARTIAL | Provider entry, credential vault, signed webhook route | No initialize/verify client; needs official spec and credentials |
| P2-08 | CBE Birr payments | PARTIAL | Provider entry, credential vault, signed webhook route | No client; needs CBE spec and credentials |
| P2-09 | SantimPay payments | PARTIAL | Provider entry, credential vault, signed webhook route | No client; needs SantimPay spec and credentials |
| P2-10 | Reservation holding wallet and verified payments | PARTIAL | Wallet ledger; top-up credits only after gateway verify; payout request → admin paid/rejected separation | `commission-audit`: payout reserved pending, paid/rejected, ledger checks; gateway top-up needs Chapa key; contract receipts are recorded ledger receipts, not gateway-verified |
| P2-11 | Automated milestone-based four-party commission splitting | TESTED | `commission-math.ts`, `finance-store.ts`, `contract-store.ts`, milestone route | `commission-audit.mjs` 66/66 checks: 100% percentage totals, exact largest-remainder split, proportional milestone tranches, cap by received funds, concurrent updates pay once, reversal clawback, refund reversal, platform/admin and four-party wallet credits; `tests/finance-math`, `tests/contracts` |
| P2-12 | Bilingual OTP/e-signature contracts (sale, lease, mandate, offer) | PARTIAL | `contract-store.ts`, contract PDF, bilingual contract document | `final-audit` (dev): OTP demo, drawn sign, mandate/offer/lease; `contract-document` Amharic check. Production OTP delivery needs SMS/email provider |
| P2-13 | CRM lead pipeline, dashboards, metrics and exports | CODE | `/api/leads`, `/api/reports`, CSV exports | Role pages 200; CSV export not in audit script |
| P2-14 | Agency subscriptions, featured boosts, SuperAgent badges, lead credits | TESTED | `/api/subscriptions`, `/api/boosts`, `/api/credits`, `/api/badges` | `final-audit`: subscribe, boost, credits, badge all passed |
| P2-15 | Moderated reviews and ratings | CODE | `/api/reviews`, moderation queue | Pages 200; no review mutation test in audit script |
| P2-16 | Masked in-app chat and calls | TESTED | `/api/conversations/**`, `/api/calls/**` | `final-audit`: masked chat, call start/answer/end |
| P2-17 | Email notifications (Resend) | CODE | `src/lib/delivery.ts`, `sms-templates` paths | `tests/delivery.test.ts` 5 tests; no live email delivery |
| P2-18 | SMS notifications and OTP (Sent.dm primary, AT/Twilio fallback) | CODE | `sentdm.ts`, `sms-delivery.ts`, webhook route, `/admin/messaging` | `tests/sentdm.test.ts` 6 tests; webhook signatures verified; no live SMS |
| P2-19 | Push notifications | CODE | `push-store.ts`, `/api/push`, service-worker push handlers | No real browser push test |
| P2-20 | Phase 2 QA and approval | EXTERNAL | `UAT_TEST_CASES.md` | Client approval not signed |

## Phase 3 — Intelligence, QA and handover

| ID | Requirement | Status | Source evidence | Test evidence / note |
| --- | --- | --- | --- | --- |
| P3-01 | Price-per-square-metre valuation | TESTED | `valuation.ts`, `/api/valuation` | `tests/valuation.test.ts` 5 tests; `final-audit` valuation API |
| P3-02 | Rental yield analytics | TESTED | `/api/rental-yield`, `valuation-math.ts` | `final-audit` rental yield API |
| P3-03 | Monetization tiers (featured boosts, SuperAgent badges, subscriptions, lead credits) | TESTED | Phase 2 module APIs | `final-audit`: subscribe, boost, credits, badge |
| P3-04 | Post-lease tenant and maintenance portal | OUT | Tenant maintenance removed; tenant lease portal exists | Client instruction; written scope confirmation still to file |
| P3-05 | Unit test suite | TESTED | `tests/*.test.ts` | Vitest: 19 files / 143 tests pass |
| P3-06 | End-to-end proposal audit | TESTED | `scripts/final-audit.mjs`, `scripts/commission-audit.mjs` | Logs in `documentation/FINAL_AUDIT_2026-12-31.log`; commission audit 66/66 |
| P3-07 | CI pipeline (typecheck, test, build) | CODE | `.github/workflows/ci.yml` | Same commands pass locally; CI run for this commit not observed |
| P3-08 | Health check, uptime monitoring and SLA reporting (≥ 99.5%) | PARTIAL | `/api/health`, `.github/workflows/uptime.yml`, `SLA_MONITORING.md` | Health endpoint tested; production URL monitor, status page and SLA reports not configured |
| P3-09 | Production deployment configuration | CODE | `vercel.json`, deploy guide, env template | Production deployment not executed in this audit |
| P3-10 | Handover documentation pack | CODE | `documentation/*.md` | Documents delivered and reviewed; no runtime test |
| P3-11 | Production backup/restore drill | EXTERNAL | `BACKUP_RESTORE_DRILL.md` | Client production Neon restore drill not performed |
| P3-12 | UAT, training, client demonstration and per-phase approval | EXTERNAL | `UAT_TEST_CASES.md`, `TRAINING_GUIDE.md` | Not delivered |
| P3-13 | 100% client IP and source code ownership | EXTERNAL | Repository ownership / legal assignment | Contractual item |
| P3-14 | Expanded-scope pricing agreement | EXTERNAL | Commercial proposal | Client agreement pending |

## Completion summary

<!-- COUNTS:START -->
| Phase | Rows (in scope) | Implemented | Tested | PARTIAL | BLOCKED | EXTERNAL | Implementation % | Tested % |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Phase 1 | 26 | 19 | 13 | 5 | 1 | 1 | 73.1% | 50.0% |
| Phase 2 | 20 | 14 | 7 | 5 | 0 | 1 | 70.0% | 35.0% |
| Phase 3 | 13 | 8 | 5 | 1 | 0 | 4 | 61.5% | 38.5% |
| **All phases** | 59 | 41 | 25 | - | - | - | 69.5% | 42.4% |
<!-- COUNTS:END -->

## Incomplete requirements — detailed breakdown (18 items)

### PARTIAL (11 items)

| ID | Requirement | Existing implementation | Missing functionality | Internal work remaining | External dependency |
| --- | --- | --- | --- | --- | --- |
| P1-05 | Full Amharic/English bilingual UX | 1,094 EN/AM keys; public chrome, detail pages, auth, dashboard and portal chrome localized; portal-nav tests pass | Live panel body copy and page titles still English; some dashboard labels English only | Translate remaining body copy, page titles and dashboard labels; add missing locale keys | None |
| P1-18 | Backups and restore | `documentation/BACKUP_RESTORE_DRILL.md` written; local drill documented | Production Neon restore drill not performed | Write automated backup verification script; test restore on staging | Production database access |
| P1-19 | Low-bandwidth and offline resilience | `public/sw.js`, `public/manifest.webmanifest`, `/offline`, network toasts; `scripts/low-bandwidth-check.mjs` 9/9 pass | Real browser service-worker offline navigation not run | Test SW offline navigation in Chrome; add offline fallback for search results | None |
| P1-20 | Android application | `android/` configured; debug APK built and tested on emulator; permissions, push, camera, location wired | Release keystore, Play Console upload, device test not done | Build release AAB; test on physical device; verify all proposal workflows | Release keystore, Play Console account |
| P1-21 | iOS application | `ios/App/**` configured; entitlements, localizations, permissions set | Never built (needs macOS/Xcode and Apple account); no device test | Configure macOS CI; attempt unsigned simulator build; document signing requirements | macOS, Xcode, Apple Developer account |
| P2-07 | Telebirr payments | Provider entry, credential vault, signed webhook route | No initialize/verify client; needs official spec and credentials | Implement Telebirr API client; add tests; document spec dependency | Telebirr merchant credentials |
| P2-08 | CBE Birr payments | Provider entry, credential vault, signed webhook route | No client; needs CBE spec and credentials | Implement CBE Birr API client; add tests; document spec dependency | CBE Birr merchant credentials |
| P2-09 | SantimPay payments | Provider entry, credential vault, signed webhook route | No client; needs SantimPay spec and credentials | Implement SantimPay API client; add tests; document spec dependency | SantimPay merchant credentials |
| P2-10 | Reservation holding wallet and verified payments | Wallet ledger; top-up credits only after gateway verify; payout request → admin paid/rejected | Gateway top-up needs Chapa key; contract receipts are recorded ledger receipts, not gateway-verified | Complete Chapa top-up flow; add gateway-verified payment test | Chapa merchant credentials |
| P2-12 | Bilingual OTP/e-signature contracts | `contract-store.ts`, contract PDF, bilingual contract document; `final-audit` (dev): OTP demo, drawn sign | Production OTP delivery needs SMS/email provider | Wire production SMS/email delivery; test OTP delivery end-to-end | SMS/email provider credentials |
| P3-08 | Health check, uptime monitoring and SLA reporting | `/api/health`, `.github/workflows/uptime.yml`, `SLA_MONITORING.md` | Health endpoint tested; production URL monitor, status page and SLA reports not configured | Configure production uptime monitor; create status page; generate SLA reports | Production hosting URL |

### BLOCKED (1 item)

| ID | Requirement | Existing implementation | Missing functionality | Internal work remaining | External dependency |
| --- | --- | --- | --- | --- | --- |
| P1-10 | Carta / title registry verification | Moderator flag `cartaVerified` only | Registry API and legal authority are external | Complete manual verification and approval workflow; treat registry integration as separate dependency | Carta registry API and legal authority |

### EXTERNAL (6 items)

| ID | Requirement | Existing implementation | Missing functionality | Internal work remaining | External dependency |
| --- | --- | --- | --- | --- | --- |
| P1-26 | Phase 1 gate: staging demonstration and approval | `UAT_TEST_CASES.md` | Client session and signed acceptance not done | Prepare demo environment; schedule UAT session | Client approval |
| P2-20 | Phase 2 QA and approval | `UAT_TEST_CASES.md` | Client approval not signed | Prepare QA evidence; schedule approval session | Client approval |
| P3-11 | Production backup/restore drill | `BACKUP_RESTORE_DRILL.md` | Client production Neon restore drill not performed | Document drill procedure; schedule with client | Client production database access |
| P3-12 | UAT, training, client demonstration and per-phase approval | `UAT_TEST_CASES.md`, `TRAINING_GUIDE.md` | Not delivered | Prepare training materials; schedule sessions | Client engagement |
| P3-13 | 100% client IP and source code ownership | Repository ownership / legal assignment | Contractual item | N/A — legal | Legal contract |
| P3-14 | Expanded-scope pricing agreement | Commercial proposal | Client agreement pending | N/A — commercial | Client agreement |

## External dependencies

See `documentation/EXTERNAL_INTEGRATIONS.md` for the single consolidated checklist (registration links,
credentials, configuration and responsible party) and `documentation/PRODUCTION_READINESS_REPORT.md`
for the go-live gate list.
