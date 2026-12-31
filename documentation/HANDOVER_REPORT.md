# EthioEstate — Handover Report

**Date:** 31 December 2026
**Baseline:** Real Estate Marketplace — Complete Software Development Proposal & System Requirements
(Website + Android + iOS, three phases).
**Scope note:** The tenant maintenance portal is out of scope. This is confirmed in writing
in this report and in `PROJECT_STATUS.md`.

## 1. What is delivered

### Platform

- Next.js 15.5 (App Router, React 19, Tailwind CSS 3.4) web app.
- Postgres via Drizzle ORM (47 tables). Local Postgres 16 and Neon are supported.
- S3-compatible uploads with MIME/size allowlist and byte-range streaming.
- Capacitor 9 Android and iOS shells that load the hosted web app.
- Bilingual EN/አማ UI with 947 dictionary keys per language and an ETB/USD switch.
- Enforcing per-request nonce CSP, TOTP MFA, RBAC, rate limits, hash-chained audit log.
- Health endpoint `/api/health`, uptime workflow, cron maintenance and proof-of-life tasks.

### Phase 1 — Marketplace foundation

| Requirement | State |
| --- | --- |
| Unified backend for web, Android, iOS | Done |
| Register, login, password reset, sessions | Done (email delivery needs key) |
| TOTP MFA and recovery codes | Done |
| Role portals with live data (owner, agent, agency, admin, buyer, tenant) | Done |
| Property create/edit/moderation, duplicate detection | Done |
| 360° tours, video walkthrough, gallery uploads | Done |
| Map-first discovery, search, filters | Done |
| Ethiopian address and calendar | Done |
| Hybrid agents, owner approval, assignments, collaboration | Done |
| In-app masked chat and masked voice/video calls | Done |
| Notifications: in-app, web push, SMS, email | Code complete; SMS/email need keys |
| Carta verification | Moderator flag only; registry integration blocked |
| Android app | Debug APK built; release signing and store upload pending |
| iOS app | Project configured; build pending macOS/Xcode |

### Phase 2 — Scale and finance

| Requirement | State |
| --- | --- |
| Rentals: leases, rent schedule, payments, renewals | Done |
| Agent availability, GPS check-in, timed dispatch fallback | Done |
| Referrals, performance score, league table | Done |
| Offers, reservations, unit holds, conversion to contract | Done |
| Wallet ledger, commission split, settlement | Done; off-plan/project sale deals release the four-party split by construction milestone |
| Monetisation: subscriptions, boosts, credits, badges | Done |
| Moderated reviews and ratings | Done |
| CRM leads, reports, CSV exports | Done |
| E-contracts: mandate, offer, lease, sale with EN/AM documents | Done; OTP delivery needs SMS/email keys |
| Payment gateways | Chapa code complete; Telebirr, CBE Birr, SantimPay adapters only |
| Masked chat and WebRTC calls | Done |

### Phase 3 — Intelligence and handover

| Requirement | State |
| --- | --- |
| Price-per-m² valuation and rental yield | Done |
| Post-lease tenant portal with maintenance | Out of scope |
| Tests, CI, documentation, status and compliance matrix | Done |
| UAT and training | Materials ready; client session pending |
| SLA monitoring | Health endpoint, uptime workflow, SLA doc ready; production probe and sign-off pending |

## 2. Documentation pack

| Document | Contents |
| --- | --- |
| `PROPOSAL_COMPLIANCE_MATRIX.md` | Evidence-based matrix: requirement → status → evidence → open item |
| `PROPOSAL_STATUS_EVALUATION.md` | Detailed line-by-line evaluation history |
| `PROJECT_STATUS.md` | Requirement register and current status |
| `ARCHITECTURE.md` | System context, layers, auth/RBAC, modules, env |
| `API_DOCUMENTATION.md` | Route handlers by domain |
| `DATABASE_SCHEMA.md` | Tables and key columns |
| `RUN_PROJECT.md` | Local setup, seed, demo accounts, troubleshooting |
| `DEPLOYMENT_GUIDE.md` | Pre-deploy checklist, deploy, cron, payments go-live, rollback |
| `EXTERNAL_INTEGRATIONS.md` | Chapa, Telebirr, CBE Birr, SantimPay, Sent.dm, Resend, uploads, mobile, UAT |
| `MOBILE_APPS.md` | Android/iOS layout, debug build, signing, store steps, deep links |
| `SECURITY_REPORT.md` | Controls, verification, production readiness checklist, residual risks |
| `BACKUP_RESTORE_DRILL.md` | Restore drill steps and result |
| `SLA_MONITORING.md` | Health checks, uptime workflow, SLA report template |
| `TRAINING_GUIDE.md` | Role-based training outline |
| `UAT_TEST_CASES.md` | Acceptance cases and sign-off sheet |
| `TEST_REPORT.md` | Validation evidence |
| `USER_MANUAL.md` | End-user guide by role |

## 3. Validation summary

- TypeScript check: pass.
- Vitest: 15 files / 109 tests pass.
- Production build: pass.
- End-to-end audit script `scripts/final-audit.mjs`: result recorded in
  `PROPOSAL_COMPLIANCE_MATRIX.md`.
- Browser verification: EN/AM switch, desktop and mobile ETB/USD switch, no horizontal
  overflow at 390×844, buyer login and dashboard in Amharic, property detail in Amharic.
- Android debug APK: built, 5.8 MB, `et.ethioestate.app`, version 1.0, compileSdk/targetSdk 37.
- Backup restore drill: dump restored into a fresh database, 47 tables and matching counts.
- Audit chain: re-chained and verified valid after the sequence fix.

## 4. Items that need external input

1. Payment gateway credentials and official specs for Chapa, Telebirr, CBE Birr and
   SantimPay. Finish Telebirr / CBE Birr / SantimPay clients from those specs.
2. `SENTDM_API_KEY`, `SENTDM_WEBHOOK_SECRET`, active sender and +251 coverage confirmation.
3. `RESEND_API_KEY` and a verified `EMAIL_FROM` domain.
4. Storage credentials (`AWS_*`) for the production bucket.
5. Android release keystore and Play Console account; iOS Mac/Xcode and Apple Developer account.
6. Carta registry API access (currently a moderator flag).
7. Production Neon restore drill and monthly SLA reporting.
8. UAT session, training delivery and client sign-off.
9. Expanded-scope pricing and written confirmation that the maintenance portal stays out of scope.
10. Optional TURN relay if users report failed calls on restricted networks.

## 5. Handover steps

1. Clone the repository and follow `RUN_PROJECT.md` to run locally.
2. Read `PROJECT_STATUS.md`, `SECURITY_REPORT.md` and `PROPOSAL_COMPLIANCE_MATRIX.md`.
3. Fill the production env vars from `EXTERNAL_INTEGRATIONS.md` §2.
4. Deploy with `DEPLOYMENT_GUIDE.md`; run `/api/health` and the post-deploy checks.
5. Create admin, owner, agent, developer and buyer accounts; load demo data if needed.
6. Run `UAT_TEST_CASES.md` with the client; record results; get sign-off.
7. Submit Android and iOS builds after signing; verify deep links.

## 6. Honest completion statement

The codebase covers the proposal scope except the items blocked on external credentials,
external authorities, store accounts and client sign-off. It is not 100% delivered until
those items close. No payment, SMS or email success is simulated in the product.
