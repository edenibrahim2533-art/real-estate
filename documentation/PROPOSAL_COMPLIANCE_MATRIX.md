# EthioEstate — Proposal Compliance Matrix (Evidence-Based)

**Date:** 31 December 2026
**Proposal baseline:** Real Estate Marketplace — Complete Software Development Proposal & System Requirements (Website + Android + iOS, three phases).
**Scope note:** The tenant maintenance portal is out of scope per client instruction (written confirmation recorded in `PROJECT_STATUS.md` §2 and `HANDOVER_REPORT.md`).

## How to read this matrix

| Code | Meaning |
| --- | --- |
| **DONE** | Built, wired to real data, and covered by a check or test in this repository. |
| **DONE (code)** | Code path is complete and verified in code/tests, but live use needs a provider key or a human step. |
| **PARTIAL** | Real function exists; a named part is missing in code. |
| **BLOCKED** | Needs an external credential, authority, account or sign-off. No code change can close it. |
| **OUT** | Out of scope by client instruction. |
| **EXTERNAL** | Client action, not a build item. |

Evidence paths are relative to the repository root. Live end-to-end evidence comes from `scripts/final-audit.mjs` against a running dev server and Postgres.

## 1. Platform and architecture

| Requirement | Status | Evidence | Open item |
| --- | --- | --- | --- |
| Unified backend for web, Android, iOS | DONE | Next.js API routes + Postgres (`src/app/api/**`, `src/lib/db/schema.ts`, 47 tables) | Production deploy |
| Responsive marketplace | DONE | `/`, `/search`, `/map`, `/properties/[id]`; mobile check at 390×844 with no horizontal scroll | None |
| Indonesian-style multi-role portals (owner, agent, agency, admin, buyer, tenant) | DONE | `src/app/{owner,agent,agency,admin,customer,tenant}/**`, all live panels | Some portal copy still English |
| Bilingual EN/አማ | DONE | 947 keys per language; parity test `tests/locales.test.ts`; browser check on home, property, dashboard | Residual older strings |
| Ethiopian calendar and address | DONE | `src/lib/format.ts`, `src/lib/ethiopian-address.ts`, tests | None |
| ETB/USD switch | DONE | `useCurrency()` + `CurrencyToggle`; cookie `ee_currency`; desktop + mobile verified | None |
| Offline and low bandwidth | PARTIAL | `public/sw.js`, offline page, manifest, network toast | Throttled-network test not done |
| Security: RBAC, MFA, audit, CSP | DONE | `src/middleware.ts`, `src/lib/mfa.ts`, `src/lib/audit-chain.ts`, `src/lib/rate-limit.ts` | Move rate limit to shared store at scale |

## 2. Phase 1 — Marketplace foundation

| Requirement | Status | Evidence | Open item |
| --- | --- | --- | --- |
| Register, login, logout, password reset | DONE (code) | `/api/auth/**`, `src/lib/security-store.ts` | `RESEND_API_KEY` for reset email |
| TOTP MFA and recovery codes | DONE | `/api/auth/mfa`, `tests/mfa*`; audit round trip passes | None |
| Property create, edit, moderation | DONE | `/api/properties/**`; audit checks create → pending_review → published | None |
| Duplicate-listing detection | DONE | `src/lib/listing-fingerprint.ts`, `tests/listing-fingerprint*` | None |
| 14/30-day freshness and proof-of-life | DONE | `/api/properties/[id]/proof-of-life`, cron in `vercel.json` | Production cron secret |
| Map-first discovery and search | DONE | `/map` (MapLibre), `/search`; audit public pages 200 | None |
| 360° tours, video walkthroughs, gallery uploads | DONE | `/api/uploads`, `src/lib/property-media.ts`, media stored in `properties.media`; audit passes | Production storage keys |
| Carta / title verification | BLOCKED | Moderator flag `cartaVerified`; audit verifies publish + Carta flag | Registry API access and authority |
| KYC verification | DONE | `/api/kyc`, admin review, audit passes | None |
| Hybrid agents, owner approval, assignments | DONE | `/api/agents/applications`, mandates, `agent_assignments`; audit passes | None |
| Cross-company collaboration | DONE | `/api/collaborations`; audit passes | None |
| Masked in-app chat | DONE | `/api/conversations/**`, `src/lib/chat-store.ts`; audit passes | None |
| Masked voice/video calls | DONE | `/api/calls/**`, `src/lib/call-store.ts`, `call-panel.tsx`; audit passes | Optional TURN relay |
| CRM leads and pipeline | DONE | `/api/leads/**`, leads panel; audit passes | None |
| Referrals and attribution | DONE | `/api/referrals/**`, referral events; audit passes | None |
| In-app notifications | DONE | `/api/notifications` | None |
| Web push notifications | DONE (code) | `src/lib/push-store.ts`, `/api/push`, service worker handlers | Real browser push test on production HTTPS |
| Email notifications | DONE (code) | `src/lib/delivery.ts` (Resend) | `RESEND_API_KEY`, `EMAIL_FROM` |
| SMS notifications and OTP | DONE (code) | `src/lib/sentdm.ts`, `/api/otp`, `/api/webhooks/sentdm`, `/admin/messaging`; webhook signature test live | `SENTDM_API_KEY`, `SENTDM_WEBHOOK_SECRET`, sender, +251 coverage |
| Android app | PARTIAL | `android/`, debug APK built (`android/app/build/outputs/apk/debug/app-debug.apk`) | Release keystore, Play Console, store upload |
| iOS app | PARTIAL | `ios/App/**` configured | macOS/Xcode build, Apple account, TestFlight, App Store |

## 3. Phase 2 — Scale and finance

| Requirement | Status | Evidence | Open item |
| --- | --- | --- | --- |
| Leases, rent schedule, rent payments, renewals | DONE | `/api/leases/**`, `src/lib/rental-schedule.ts`; audit passes lease → pay → renew | None |
| Lease e-contracts | DONE | `src/lib/contract-store.ts`; audit passes lease contract completed | OTP SMS key for production |
| Mandate and offer e-contracts | DONE | Contract kinds mandate/offer/lease/sale; audit passes mandate drawn + completed | None for local; OTP key for production |
| Agent availability, GPS check-in, dispatch, timed fallback | DONE | `/api/agents/availability`, `/api/agents/checkins`, `/api/agents/dispatch`, `src/lib/dispatch-store.ts`; audit passes offer/accept/escalate | None |
| Offers and reservations | DONE | `/api/offers`, `/api/reservations`; audit passes reserve → convert → contract | None |
| Wallet ledger and settlements | DONE | `src/lib/finance-store.ts`; advisory locks, idempotent settle | Gateway top-up needs Chapa key |
| Commission split engine | DONE | Four parties, largest-remainder rounding, automatic on sale completion. Project/off-plan unit contracts pay each party in tranches as construction milestones complete; the final milestone releases the balance. Other deals settle in one payout. `paid_etb` tracks releases; UI shows released amount. | None |
| Subscriptions, boosts, credit packs, badges | DONE | `/api/subscriptions`, `/api/boosts`, `/api/credits`, `/api/admin/badges`; audit passes | None |
| Moderated reviews and ratings | DONE | `/api/reviews`, moderation queue | None |
| Reports and CSV exports | DONE | `/api/reports`; role-scoped | None |
| Chapa payments | DONE (code) | `src/lib/chapa.ts`, `/api/payments/**`, verify-before-paid; audit confirms 503 fail-closed without key and no secret leak | `CHAPA_SECRET_KEY`, webhook secret |
| Telebirr payments | PARTIAL | Provider entry, credential vault fields, signed webhook route | Official spec, credentials, initialize/verify client |
| CBE Birr payments | PARTIAL | Provider entry, credential vault fields, signed webhook route | Official spec, credentials, client |
| SantimPay payments | PARTIAL | Provider entry, credential vault fields, signed webhook route | Official spec, credentials, client |
| Valuation and rental yield | DONE | `/api/valuation`, `/api/rental-yield`; audit passes | None |

## 4. Phase 3 — Intelligence and handover

| Requirement | Status | Evidence | Open item |
| --- | --- | --- | --- |
| Price-per-m² analytics | DONE | `src/lib/valuation.ts`, `/api/valuation`; audit passes | None |
| Rental yield analytics | DONE | `/api/rental-yield`; audit passes | None |
| Tenant maintenance portal | OUT | Removed per client instruction; no tables, routes or seed data | Written scope confirmation |
| Unit tests | DONE | Vitest 15 files / 109 tests pass | None |
| End-to-end audit | DONE | `scripts/final-audit.mjs`, log in repo root `final-audit.log` | Rerun against production |
| CI | DONE | `.github/workflows/ci.yml` (typecheck, tests, build) | Repo secrets |
| Health check and uptime | DONE | `/api/health`, `.github/workflows/uptime.yml`, `SLA_MONITORING.md` | Production URL and client SLA sign-off |
| Backup and restore drill | DONE | `documentation/BACKUP_RESTORE_DRILL.md` | Production Neon restore drill |
| Documentation pack | DONE | `documentation/*.md` | None |
| UAT and acceptance | EXTERNAL | `documentation/UAT_TEST_CASES.md` | Client session and signature |
| Training | EXTERNAL | `documentation/TRAINING_GUIDE.md` | Delivery session |
| Expanded-scope pricing | EXTERNAL | Commercial item | Client agreement |

## 5. Audit result (31 December 2026)

`scripts/final-audit.mjs` was run against `http://127.0.0.1:3000` with local Postgres.

- Result: **PASS=118 FAIL=0**, exit 0 (full log in `documentation/FINAL_AUDIT_2026-12-31.log`).
- Covered: RBAC denials, payment fail-closed checks, no secret leak, audit chain valid, MFA round trip, property lifecycle, hybrid agent approval and assignment, collaboration, KYC, projects/units, referrals, reservations, contracts, leases and rent payments, subscriptions, boosts, credits, badges, dispatch and escalation, cron, valuation, yield, chat, calls, health, and all role pages (buyer 13, owner 17, agent 20, admin 24) plus public pages.
- Two script paths were wrong and fixed in the script: `/admin/users` (no such page; the user directory is `/api/admin/users` and `/admin/customers`) and `/properties` (the catalogue page is `/search`).
- Audit chain was verified valid again after the run (`verifyAuditChain`: valid).
- TypeScript check: exit 0. Vitest: 15 files / 109 tests pass.
- Not covered: real gateway checkout, real SMS/email delivery, signed store builds, production deploy.

## 6. What is not 100%

These items are open and cannot be closed by code alone:

1. Payment credentials and official specs for Chapa, Telebirr, CBE Birr and SantimPay. Chapa is code-complete; the other three need clients built from their specs.
2. Sent.dm key, webhook secret, sender and Ethiopia +251 coverage confirmation.
3. Resend key and verified sender domain.
4. Production storage credentials.
5. Android release keystore and Play Store account; iOS build on macOS/Xcode and Apple Developer account.
6. Carta registry API access.
7. UAT, training, SLA sign-off and expanded-scope pricing.
8. Production Neon restore drill and shared rate limiter for multi-instance scaling.
