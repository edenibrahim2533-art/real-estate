# EthioEstate — Project Status

**Last updated:** 31 December 2026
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

- **126 pages**, **76 API route handlers**, **8 layouts**.
- **47 database tables** (see `DATABASE_SCHEMA.md`).
- **All six role portals (owner, agent, agency, admin, customer, tenant) now read live Postgres
  data** — zero fixture pages remain under `/owner`, `/agent`, `/agency`, `/admin`, `/customer`,
  `/tenant`; the public `/projects/*` off-plan pages read the database too.
- **Phase 1: complete** except externally blocked Carta registry access. The public marketing
  and discovery surfaces are bilingual (EN/አማ) with full dictionary parity (947 keys per language), listing
  media (photos, 360° panoramas, video walkthroughs) is uploaded from the dashboard form, and
  the Content-Security-Policy is enforced with per-request nonces.
- **Phase 2: complete** except live checkout for Telebirr / CBE Birr / SantimPay (blocked on
  merchant credentials — Chapa hosted checkout, verification and wallet top-up are wired end to
  end and need only a real Chapa secret key) and real SMS/email delivery of e-signature one-time
  codes (blocked on provider). E-contracts are
  persisted in Postgres (`contracts`, `contract_events`) and drafted from converted reservations.
  Masked voice/video calls and live video co-touring run browser-to-browser over WebRTC with
  server-relayed signalling (`call_sessions`) — no external video provider is required.
- **Phase 3: complete** for analytics, testing and handover; tenant/maintenance portal remains
  out of scope by client instruction.

---

## 2. Scope boundary

| Area | Decision |
| --- | --- |
| Platforms | Responsive website + Android + iOS shells (Capacitor, hosted web app). |
| Hybrid agents | Owner/company agents plus verified independent agents with explicit owner approval, assignments, cross-company collaboration. |
| Payments | Chapa hosted checkout is wired end to end (redirect, return page, server callback, verify-before-paid, signed webhook, wallet top-up); Telebirr, CBE Birr and SantimPay remain fail-closed adapters. All gateways are **blocked** on merchant credentials (§6); credentials live in an encrypted admin vault. |
| **Tenant & maintenance portal** | **Out of scope.** No maintenance module; removed earlier (screens, API, tables, seed rows, navigation, copy). |
| Legal ownership transfer, third-party charges, mortgage processing, optional AI features | Excluded unless separately agreed. |
| Hosting | Cloud/SaaS (Vercel + Neon); provider fees quoted separately. |

---

## 3. Phase 1 — Marketplace foundation

| Requirement | Status | Evidence / remaining gap |
| --- | --- | --- |
| Responsive website on one unified backend | **Implemented** | Public catalogue, auth, dashboards and APIs share Neon Postgres via Drizzle. |
| Android and iOS applications on the same backend | **Android debug APK built; iOS blocked** | `capacitor.config.ts`, `android/`, `ios/`, icons/splash, deep links, `/.well-known` endpoints. Android debug APK built on 29 Dec 2026 (`android/app/build/outputs/apk/debug/app-debug.apk`, compileSdk/targetSdk 37, loads `CAPACITOR_SERVER_URL`); release signing/store upload and the iOS build (needs macOS + Xcode) are still external. See `MOBILE_APPS.md`. |
| Property search, filters, map-first discovery, listing pages | **Implemented** | `/search`, `/map` (MapLibre), `/properties/[id]` read published API rows; server-side filters/sorting. |
| Owner registration, KYC and Carta verification, dashboards | **Partial** | Registration, KYC submit and moderator review API-backed. Carta is a moderator flag — external registry integration **Blocked**. |
| Property management (create/edit/delete, moderation) | **Implemented** | Owner/agent/dashboard listing CRUD with allowlists; new listings start `pending_review`; admin approve/reject/publish/feature. |
| Duplicate-listing detection | **Implemented** | Normalised title + price + coordinates (≤75 m) + image-set fingerprint + listing fingerprint (`src/lib/listing-fingerprint.ts`, `findDuplicateProperties`). |
| 14/30-day listing freshness & proof-of-life timers | **Implemented** | `POST /api/properties/[id]/proof-of-life`; scheduled sweeps via `vercel.json` crons → `/api/cron/maintenance` and `/api/cron/proof-of-life`. |
| Bilingual UX (Amharic / English) | **Implemented (core flows)** | `I18nProvider` with EN/AM dictionaries — **947/947 keys translated** (parity enforced by `tests/locales.test.ts`); language choice persists via `ee_lang` cookie + `localStorage` and sets `<html lang>`. Localized: site header/footer, landing page, hero search, listing cards, search, map, agents, projects, agencies and developers index pages, property detail chrome, agent inquiry panel, project pages (overview, units, progress, floor plans, developer, location), agent/agency/developer profile chrome, auth and dashboard panels. Some portal chrome and older global strings are still English; user-entered listing content stays as entered. Ethiopian glyphs fall back to Noto Sans Ethiopic across all font stacks. |
| Ethiopian calendar & address compatibility | **Implemented** | `formatEthiopianDate` shown alongside Gregorian dates in all live panels. Listings store a structured Ethiopian address in `properties.location` — `region` (14 regions + Addis Ababa/Dire Dawa chartered cities), `zone` (required outside chartered cities), `woreda`, `kebele` and optional `houseNumber` — validated/normalised by `src/lib/ethiopian-address.ts` on create/update (`parsePropertyLocation`), edited in the dashboard listing form (bilingual labels, Addis Ababa sub-city suggestions, zone disabled for chartered cities), and formatted on public detail rows, the location card, property cards and portal listing tables (`formatEthiopianAddress`/`formatEthiopianLocality`). `pnpm db:migrate` infers `region` for legacy Addis Ababa/Dire Dawa rows; the 10 seeded listings and demo rows carry full structure. 2 new API validation cases + `tests/ethiopian-address.test.ts` (8 tests). |
| ETB / USD display | **Implemented** | `priceEtb`/`priceUsd` shown across listings. Interactive ETB/USD switch in the site header, portal header, mobile menu, portal sidebar (mobile) and Settings (`ee_currency` cookie); listing cards show the chosen currency first with the other as an approximate line. |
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
| Masked in-app chat/calls, live video co-touring | **Implemented** | Masked chat: `/api/conversations*`, wired to every portal message page. Voice/video calls and live co-touring: `src/lib/call-store.ts` + `call-math.ts`, `/api/calls` and `/api/calls/[id]` (locked SDP/ICE signalling, masked aliases, notifications, audit), `src/components/live/call-panel.tsx` (WebRTC overlay: mute, camera toggle, timer, rejoin) on all message pages and `cotour-panel.tsx` on `/customer/cotour` + `/agency/cotour`. Media is peer-to-peer and never recorded; only signalling rows are stored (`call_sessions`). Public STUN is used — add a TURN relay for restrictive networks (§6). |
| Telebirr, CBE Birr, Chapa / SantimPay with verified callbacks | **Partial — Chapa live checkout implemented; others blocked on credentials** | Provider registry, idempotent intents, HMAC webhook verification, fail-closed (`src/lib/payments.ts`, `/api/payments`, webhook route). Admin setup UI at `/admin/payments` stores credentials in an AES-256-GCM vault (`/api/payments/credentials`, needs `PAYMENT_CREDENTIALS_ENCRYPTION_KEY`); env vars still work. **Chapa:** `src/lib/chapa.ts` initializes `POST /v1/transaction/initialize` and returns `checkoutUrl`; the customer is redirected to Chapa's hosted checkout and returns to `/payments/return?reference=…`. Intents only turn `paid` after `GET /v1/transaction/verify/<tx_ref>` matches status, `tx_ref`, amount, currency and key mode (test/live) — triggered by the return page poll (`GET /api/payments/[reference]`), Chapa's server callback (`GET /api/payments/chapa/callback`) or the signed webhook. `POST /api/wallet/topup` starts a `wallet_topup` intent and credits the wallet in the same transaction as the `paid` transition. Telebirr / CBE Birr / SantimPay still need merchant credentials before live checkout. |

---

## 5. Phase 3 — Intelligence and handover

| Requirement | Status | Notes |
| --- | --- | --- |
| Price-per-m² valuation and rental-yield analytics | **Implemented** | `src/lib/valuation.ts`, `/api/valuation`: price/m², comparable median, ±10% range, market position, gross/net yield, sub-city summary; wired `/tenant/market-intelligence`, `/owner/intelligence`. |
| Post-lease tenant portal (incl. maintenance) | **Out of scope** | Removed at client instruction. |
| Final testing, deployment, training and handover | **Implemented** | 103 Vitest tests across 14 files, 36-check general smoke suite + 30-check calls smoke (`scripts/smoke-calls.mjs`), CI workflow (typecheck + test + build), documentation pack, live browser verification of the portal, calls and Chapa checkout flows, updated `TEST_REPORT.md`. Training package in `documentation/TRAINING_GUIDE.md`; uptime probe `/api/health` + `.github/workflows/uptime.yml` + `documentation/SLA_MONITORING.md` (session delivery, client sign-off and monthly SLA reports require the client). Store builds remain environment-dependent. |

---

## 6. Blockers and decisions required

1. **Payment gateways** — merchant approval and credentials needed before real money moves. Chapa
   checkout is code-complete: add `CHAPA_SECRET_KEY` (plus `CHAPA_WEBHOOK_SECRET` and the webhook
   URL `…/api/payments/webhook/chapa` to receive signed `charge.success` events) at
   **Admin → Payments**; the return page and server callback verify payments even without the
   webhook. Telebirr, CBE Birr and SantimPay (`TELEBIRR_*`, `CBE_BIRR_*`, `SANTIMPAY_*`) still
   need merchant credentials and their checkout initiation. Set
   `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` to use the vault (env vars work too). Gateways fail closed
   until then.
2. **Email provider credentials** — the Resend adapter is code-complete (`src/lib/delivery.ts`):
   add `RESEND_API_KEY` (and `EMAIL_FROM`) and password-reset links, notification emails and
   contract signing codes are delivered automatically. Without it, dev/preview still returns the
   reset link and the demo OTP; production fails closed.
3. **SMS provider credentials** — Sent.dm is integrated (`src/lib/sentdm.ts`, `/admin/messaging`):
   add `SENTDM_API_KEY` and `SENTDM_WEBHOOK_SECRET`, then confirm an active sender and Ethiopia
   +251 coverage on the Sent account. Africa's Talking / Twilio adapters remain as fallbacks.
   Production refuses OTP issuance (503) until email or SMS is configured; drawn signatures
   always work.
4. **Carta / registry verification** — external authority access; moderator approval remains manual.
5. **Mobile store builds** — Android debug APK is built locally. Release signing (keystore),
   Play Store upload and the iOS build (macOS/Xcode, Apple Developer account) remain external.
6. **TURN relay for calls (optional)** — calls use public STUN servers for NAT traversal. Networks
   with symmetric NAT / restrictive firewalls may need a TURN service (external, e.g. Metered or
   Twilio); add its credentials to the `ICE_SERVERS` list in `src/components/live/call-panel.tsx`.
7. **Hosting and third-party fees** — domain, SMS, map tiles, gateway fees, cloud costs excluded.
8. **First-year support terms** — commercial item pending client agreement.

---

## 7. Change log

### 29 December 2026 — backup restore drill, mobile currency switch, docs reconciled

- **Backup restore drill:** `pg_dump` of the local Postgres 16 database (87,789 bytes) restored
  into a fresh database with `pg_restore --exit-on-error`. Both databases had 47 public tables
  and the same row counts (users 5, properties 22, projects 3, contracts 0). Temp database and
  dump deleted. Procedure and Neon PITR notes in `documentation/BACKUP_RESTORE_DRILL.md`.
- **Currency switch on mobile:** the ETB/USD switch is now in the site header mobile menu and in
  the portal sidebar (visible below `sm`), matching the header, Settings and listing-card
  behaviour.
- **Android debug APK built:** `android/app/build/outputs/apk/debug/app-debug.apk` (5.8 MB,
  `et.ethioestate.app`, compileSdk/targetSdk 37) with SDK Platform 37.0, JDK 21 and Gradle 9.8.2.
  `android/capacitor.settings.gradle` now resolves npm and pnpm plugin layouts (commit `2a0da2e`).
- **Docs reconciled with the code:** `PROPOSAL_STATUS_EVALUATION.md` §23 records the line items that
  were already built in earlier passes (interactive ETB/USD switch, Web Push, automatic timed
  dispatch escalation, automatic commission settlement on sale, mandate/lease/offer contracts) and
  the items still blocked on credentials or sign-off.

### 29 December 2026 — UAT test cases added

- `documentation/UAT_TEST_CASES.md`: acceptance cases A–K covering accounts, property lifecycle,
  agent/viewing workflow, offers and contracts, payments/wallet/commissions, rentals, off-plan
  projects, Sent.dm messaging, bilingual UI, mobile shells, security and audit, plus a sign-off sheet.
- Android build attempt started with the local Android Studio JDK 17 and Android SDK 34/35;
  see `documentation/MOBILE_APPS.md` for toolchain notes.

### 29 December 2026 — Sent.dm SMS provider integrated

- `src/lib/sentdm.ts`: Sent.dm REST v3 client (`POST /v3/messages`, `GET /v3/me`,
  `GET /v3/messages/{id}`) and Svix-style webhook verifier (HMAC over `id.timestamp.body`,
  `whsec_` base64 key, 300s tolerance, multiple signatures, constant-time compare).
- `src/lib/sms-templates.ts`: EN/AM templates for OTP, contract signing code, appointment reminder
  and request, reservation held, payment and wallet top-up confirmation.
- `src/lib/sms-delivery.ts` + tables `sms_messages`, `sms_webhook_events`, `otp_codes`: delivery log,
  idempotent webhook event handling, appointment reminder job, phone OTP create/verify.
- Hooks: contract signing OTP (with `ee_lang` language), payment/wallet top-up SMS, reservation SMS,
  viewing-request SMS to owner, appointment reminders in `/api/cron/maintenance`.
- API: `POST/PUT /api/otp`, `POST /api/webhooks/sentdm`, `GET/POST /api/admin/messaging`.
- Admin page `/admin/messaging` + panel (env status without values, template previews, sandbox test
  send, delivery log), linked from `/admin/settings`.
- `delivery.ts` prefers Sent.dm when `SENTDM_API_KEY` is set; email and push unchanged.
- **Verified:** tsc clean; Vitest 15 files / 109 tests pass; `next build` exit 0; live route test of
  webhook signature (valid 200, duplicate detected, tampered 400, missing headers 400) against the
  local server, test rows cleaned.
- **Awaiting credentials:** `SENTDM_API_KEY`, `SENTDM_WEBHOOK_SECRET`; Ethiopian +251 coverage check
  and sandbox/live delivery test cannot run without the account.

### 29 December 2026 — off-plan project pages localized (EN / አማ)

- `live-project.tsx` (hero, overview, units, progress, floor plans, location, developer) and
  `installment-calculator.tsx` now use `useTranslation()` with new `pr*` keys (104 added; dictionaries
  at 947 keys each).
- New client components `project-subpage-head.tsx` (localized h1 + intro on all 5 `/projects/*`
  sub-pages) and `project-breadcrumb.tsx` (localized breadcrumb in the project layout).
- All 5 sub-pages (`units`, `floor-plans`, `progress`, `developer`, `location`) and the project
  layout now render localized headings.
- **Verified:** `/projects/sheba-heights-residences` returned 200 in EN and AM; `/units` and
  `/floor-plans` returned 200 with Amharic text (ክፍሎችና ክምችት, የቅድመ-ግንባታ የክፍያ ካልኩሌተር,
  የግንባታ ሂደት, የፎቅ እቅዶች, የፕሮጀክት ክፍሎች).
- Still English by design or data: project names, descriptions, unit numbers, and the
  `UNIT_STATUS_LABELS` filter text.
- **Checks:** tsc clean; Vitest 14 files / 103 tests pass.

### 29 December 2026 — property-shell localized, language switcher, mobile layout fix

- **`property-shell.tsx` localized.** Sidebar nav, tagline, search, city menu, notifications,
  account menu, sign in/register/sign out and promo card now use `ps*` keys (37 keys added;
  dictionaries at 843 keys each).
- **Language switcher on the property page and mobile.** Added a visible EN/አማ switch in the
  property-shell header (was missing). In `site-header.tsx` the language switch is now visible
  below `sm` too, and the register button uses `!hidden sm:!inline-flex` (`.ee-btn` overrode
  `hidden`, which caused a 450px-wide header at 390px).
- **Browser check (Chromium):** on `/properties/luxury-villa-ayat`, clicking the switch changed the
  sidebar to መነሻ / ንብረቶች / ወኪሎች / የካርታ እይታ and the agent panel buttons to ደውል / ውይይት /
  የመመልከቻ ጊዜ ያዝ / ቀጥታ የቪዲዮ ጉብኝት / ጥያቄ አስገባ / አቅርቦት አቅርብ / አስቀምጥ / አጋራ.
  Cookie became `ee_lang=am`. After navigation to `/agencies/abyssinia-realty` Amharic stayed.
  At 390px viewport the switch was visible, worked, and `scrollWidth` was 375 (no overflow).
- **Mobile shells:** `android/`, `ios/`, `capacitor.config.ts` exist on `main` since commit `dca8ea8`.
  No native build was run (toolchain missing).
- **Not completed in this pass:** inner copy of `/projects/*` sub-pages, older prototype
  components, Telebirr/CBE Birr/SantimPay clients (no official specs/credentials).
- **Checks:** tsc clean; Vitest 14 files / 103 tests pass.

### 29 December 2026 — agent inquiry panel and project tabs bilingual; external setup guide

- **Agent inquiry panel localized.** `src/components/ee/property/agent-panel.tsx` now uses `useTranslation()`
  for the card, status labels, action buttons, dialog titles, forms, validation messages, success panels
  and the offer dialog. 113 `ap*` keys added. User-entered text (offers, notes, messages) is not changed.
- **Project tabs and payment note localized.** `project-tabs.tsx` uses `pp*` keys; the overview
  payment-plan panel moved to client component `project/payment-note.tsx`.
- **Dictionaries now 806 keys each**; parity test passes.
- **Validation:** `tsc --noEmit` clean, Vitest 14 files / 103 tests pass, `next build` exit 0.
- **Browser check:** `/properties/luxury-villa-ayat` loaded in Chromium (English), agent panel rendered.
  Found gap: the property page uses `property-shell.tsx`, which has no language switcher and still
  renders English navigation labels. This is the next localization item.
- **New doc:** `documentation/EXTERNAL_INTEGRATIONS.md` — step-by-step setup for Chapa, Telebirr,
  CBE Birr, SantimPay, Resend email, Africa's Talking/Twilio SMS, Android/iOS builds and UAT,
  with code-ready vs not-built status.

### 29 December 2026 — bilingual agent, agency and developer profile pages

- **Profile detail chrome localized (EN / አማ).** New client views
  `src/components/ee/profiles/{agent-profile-view,agency-profile-view,developer-profile-view}.tsx`
  render the `/agents/[id]`, `/agencies/[slug]` and `/developers/[slug]` content with
  `useTranslation()`; the server pages keep data lookup, metadata and header/footer.
- **66 new keys** (`pf*`) added to both dictionaries (688 / 688 keys; parity test passes).
- **Content stays as stored:** agent/agency/developer names, taglines, reviews copy is localized,
  while about text, listing titles and licence names remain data.
- **Validation:** `tsc --noEmit` clean; Vitest 14 files / 103 tests pass; `/agents/u-agent`,
  `/agencies/abyssinia-realty` and `/developers/ethiobuild-developments` returned 200 in English and
  with `Cookie: ee_lang=am` returned 200 with Amharic chrome (ሁሉም ወኪሎች, ሁሉም ኤጀንሲዎች,
  ሁሉም አልሚዎች, ደንበኞች ምን ይላሉ, ኤጀንሲ ነዎት?).

### 29 December 2026 — bilingual property detail page

- **Property detail chrome localized (EN / አማ).** `PropertyHeading`, `PropertyFacts`,
  `PropertyAbout`, `PropertyVerification`, `SimilarProperties` (`src/components/ee/property/property-info.tsx`),
  `PropertyLocationCard`, `FloorPlan` and the `PropertyViewer` tabs now use `useTranslation()`.
- **56 new keys** (`pd*`) added to `src/locales/en.json` and `src/locales/am.json` (622 / 622 keys;
  parity and placeholder tests pass).
- **Content stays as stored:** listing titles, descriptions, feature/amenity labels and availability
  text are user/fixture content and are not translated. The agent inquiry panel and the project /
  agent / agency / developer profile detail pages remain English.
- **Validation:** `tsc --noEmit` clean; Vitest 14 files / 103 tests pass; `/properties/luxury-villa-ayat`
  returned 200 in English and with `Cookie: ee_lang=am` returned 200 with Amharic chrome
  ("ስለ ይህ ንብረት", "የንብረት ባህሪያት", "ማረጋገጫና", "ወደ ውጤቶች ተመለስ").

### 29 December 2026 — company owner accounts and offer agreement e-contracts

- **Individual and company owner accounts.** `users.account_type` (`individual` | `company`) and
  `users.company_name` (migration adds both columns, default `individual`). Registration (`POST
  /api/auth/register`) accepts `accountType: "company"` for `owner` and `developer` roles with a
  required company name (2–120 chars); other roles get 400. Register page shows an Individual /
  Company selector for owners and developers and a company-name field. `PATCH /api/auth/me` can
  update the company name for company accounts; the profile panel shows the account type and
  company name.
- **Offer agreement e-contracts (contract kind `offer`).** `createOfferAgreement()` drafts a
  `REA-OFFER-…` contract from an **accepted** offer (`POST /api/contracts` `{kind:"offer", offerId}`).
  Allowed for the buyer on the offer, the listing side (owner or active agent) or an admin;
  idempotent per offer; completes on signature (no payment step). Bilingual document: EN/AM HTML
  (`?doc=offer-agreement&format=html`) and English PDF (`?doc=offer-agreement`), plus offer
  terms and amount rows. Dashboard/owner draft panel has a third **Offer agreement** tab that
  lists accepted offers.
- **Validation:** `tsc --noEmit` clean; Vitest 14 files / 103 tests pass; API checks against the
  running app: company owner registered (fields returned), buyer+company and missing company name
  rejected with 400, accepted offer drafted one offer contract (second call returned the same
  contract), `offer-agreement` HTML returned 200 with EN/AM title and the PDF returned 200
  (`%PDF-1.4`). Test rows were removed from the local database afterwards.

### 29 December 2026 — uptime probe, training package and typecheck fix

- **Health endpoint (`/api/health`).** Public, read-only liveness probe. Checks Postgres with a
  3-second timeout; returns 200 `{status:"ok", database:{ok,latencyMs}, version, checkedAt,
  uptimeSec}` or 503 `status:"degraded"`. No secrets or user data, `Cache-Control: no-store`.
- **Uptime probe workflow (`.github/workflows/uptime.yml`).** Scheduled every 10 minutes (plus
  manual dispatch); fails when `/api/health` does not answer 200. URL override:
  repository variable `HEALTH_URL`.
- **SLA monitoring guide (`documentation/SLA_MONITORING.md`).** How to read the endpoint, the
  built-in probe, external monitor setup, monthly uptime reporting against ≥ 99.5%, and what the
  probe does not cover.
- **Training package (`documentation/TRAINING_GUIDE.md`).** Five role-based sessions (marketplace,
  owner, agent/agency, admin/compliance, operations/handover) with demo accounts, hands-on steps,
  per-session checklists, known limitations and a sign-off record.
- **Typecheck fix:** `buildTextPdf()` now returns `Uint8Array<ArrayBuffer>` so
  `new Response(pdf)` in `/api/contracts/[id]/document` typechecks with TypeScript 5.9.
- **Validation:** `tsc --noEmit` clean; Vitest 14 files / 103 tests pass; `/api/health` returns
  200 with `database.ok: true` against the local Postgres.

### 26 December 2026 — delivery channels, contract types, push, timed dispatch & live agent directory

- **Email + SMS delivery adapters (`src/lib/delivery.ts`).** Resend (`RESEND_API_KEY`,
  `EMAIL_FROM`) for email; Africa's Talking (`AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID`) or
  Twilio (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`) for SMS. Unconfigured
  providers return `not-configured` and fail closed; Ethiopian mobile numbers are normalised to
  E.164 (+251…). Password-reset links are emailed when configured; contract one-time signing codes
  try email first, then SMS, and production still returns 503 when neither is configured (drawn
  signature remains available). Every in-app `notify()` now also fans out best-effort to browser
  push and (when configured) email.
- **Web Push notifications.** New `app_settings` + `push_subscriptions` tables. The VAPID key pair
  is generated once and stored server-side, so no manual keys are needed. `GET/POST/DELETE
  /api/push` (`src/lib/push-store.ts`), `PushToggle` on Notifications and Settings, and
  `push` / `notificationclick` handlers in `public/sw.js`; expired endpoints (404/410) are pruned.
- **Agency mandate and lease contract types.** `contracts.kind` (`sale` | `lease` | `mandate`) and
  `contracts.meta`. `POST /api/contracts` drafts a mandate (`createAgencyMandate`; owner/admin only,
  fee ≤ 10%, term 1–36 months) or a lease agreement from an active lease (`createLeaseContract`).
  Both complete on signature (no payment step), and signing a mandate activates the agent's
  assignment on the property (explicit owner consent). The contract flow, list and documents are
  kind-aware. Sale contracts now settle the four-party commission split to wallets automatically
  when the completion payment is recorded (idempotent per contract).
- **Bilingual contract documents.** `src/lib/contract-document.ts` produces the English PDF lines
  and a printable EN / አማርኛ HTML copy (`?format=html`, CSP-hardened) linked from each document row.
- **Timed agent dispatch with escalation.** New `dispatch_tasks` table and
  `src/lib/dispatch-store.ts`: owners start a timed offer on a listing (`POST /api/agents/dispatch`),
  the top-ranked available agent is notified, and the cron (`runDispatchEscalations` inside
  `/api/cron/maintenance`) re-offers unaccepted offers to the next ranked candidate. Agents
  accept/decline via `POST /api/agents/dispatch/[id]`. Available-agent matching now also considers
  the property's neighbourhood and city, not only the sub-city. New owner page `/owner/dispatch`.
- **Live verified agent directory.** `/agents` and `/agents/[id]` now read Postgres
  (`src/lib/directory-store.ts`: KYC-verified agent accounts, published listings they represent,
  owner-consented active assignments, availability areas) instead of fixtures. Directory copy in
  EN/AM no longer claims ratings.
- **Profile, password and preferences.** `PATCH /api/auth/me` (name + Ethiopian phone validation)
  and `POST /api/auth/password/change` (verifies current password, revokes other sessions, audit).
  Customer/owner/agent settings pages now show a live profile and password panel
  (`AccountProfilePanel`) plus a browser-push toggle. Language and currency switches in Settings
  and the site header persist (`ee_currency` cookie), and listing cards show USD as the primary
  price when selected.
- **Schema:** 44 tables (`app_settings`, `push_subscriptions`, `dispatch_tasks`, contract
  `kind`/`meta`) applied through idempotent DDL in `scripts/migrate.ts` (`pnpm db:migrate`).

### 26 December 2026 — closing pass: live portals, off-plan progress & freshness

- **Portals wired to live data (49 fixture pages replaced).** Every page under `/owner`, `/agent`,
  `/agency`, `/admin`, `/customer` and `/tenant` now reads the Postgres-backed APIs; no page in
  these trees imports the static `*-data.ts` fixtures any more. New shared live panels live in
  `src/components/live/portal-panels.tsx` (offers & negotiation, listings + moderation, agent
  applications, collaborations, viewings, inquiries, property detail) and
  `src/components/live/account-panels.tsx` (notifications, KYC submit + review, MFA/security with
  audit chain, KYC/2FA review, admin people directory, agencies, role overviews). Existing live
  panels (`WalletPanel`, `CommissionsPanel`, `ReservationsPanel`, `LeaseListPanel`, `LeadsPanel`,
  `AgentNetworkPanel`, `SavedView`, `ListingForm`) are reused so behaviour matches the workspace.
  `/owner/add-property`, `/owner/properties/[id]` and `.../edit` now load and save real listings
  (the edit page previously mapped fixture rows to fake store IDs).
- **Offer negotiation state machine.** New `PATCH /api/offers/[id]` (`accept | decline | counter |
  withdraw`) with role checks: the listing side (owner, assigned agent, admin) answers submitted
  offers and sends counters; the buyer withdraws or answers a counter; closed offers return 409.
  `offers.counter_amount_etb` + `updated_at` columns; every transition is audited and notified.
- **Off-plan projects go live.** Public `/projects`, `/projects/[slug]` and its six sub-pages read
  Drizzle (`projects`, `units`, `project_milestones`, `users`) via `src/lib/project-pages.ts` and
  render through `src/components/ee/project/live-project.tsx`: live unit inventory with 72-hour
  holds (`POST /api/reservations`), unit-type/price ranges, developer card, location card and a
  construction-progress timeline. Project slugs are backfilled for pre-existing rows.
- **Construction milestones.** New `project_milestones` table (41 tables total) + store CRUD +
  `GET/POST /api/projects/[id]/milestones` and `PATCH/DELETE .../milestones/[milestoneId]`
  (developer of record or admin). `projectProgressPercent()` averages milestones; 18 demo
  milestones are seeded when the table is empty.
- **Instalment calculator.** `buildInstallmentPlan()` (`src/lib/project-math.ts`, unit tested) and
  `InstallmentCalculator` on the project overview and progress pages (price, down payment %,
  term, optional annual rate; shows monthly, financed, total and financing cost).
- **14/30-day freshness.** Listings are due for confirmation every 14 days (`FRESHNESS_FLAG_DAYS`);
  the maintenance cron archives published listings that go `FRESHNESS_EXPIRY_DAYS` (30) without a
  confirmation (`expireStaleListings()`), notifying the owner and auditing the change. Seed data
  now uses the 14-day window.
- **Lead attribution + timed fallback.** `leads.agent_user_id` / `leads.referral_code` columns;
  `POST /api/leads` accepts a validated `agentUserId` and `referralCode`; `PATCH /api/leads/[id]`
  can assign/unassign an agent. `escalateUnansweredLeads()` returns untouched `new` leads to the
  owner's queue after 24 hours inside `/api/cron/maintenance` (notified + audited).
- **Admin user directory.** `GET /api/admin/users?role=&q=` (admin only, strips credentials and
  MFA material) drives `/admin/owners|agents|developers|customers|agencies`. The admin overview also
  surfaces the audit-chain status.
- **Validation:** `pnpm typecheck` clean; `pnpm test` 71/71 in 10 files; `pnpm db:migrate` applied
  (41 tables, additive); 63 portal/project page routes smoke-tested with role cookies (all 200);
  offer negotiation, milestone CRUD/RBAC, admin-directory RBAC and lead-attribution flows verified
  by API; browser-checked `/projects`, `/projects/[slug]/progress`, `/owner/properties` and
  `/owner/finance/offers`. A local production build was not re-run to keep the preview dev server
  alive; CI runs typecheck + test + build.

### 26 December 2026 — masked calls & live co-touring pass

- **Schema:** +1 table (`call_sessions`, 40 total): conversation, caller/callee ids, kind
  (`voice`/`video`), status (`ringing`/`active`/`declined`/`ended`/`missed`), SDP offer/answer,
  per-side ICE candidate arrays, timestamps and end reason. Indexes on caller, callee and
  conversation.
- **Call store (`src/lib/call-store.ts`) + pure helpers (`src/lib/call-math.ts`):** start call in a
  masked conversation (one live call per conversation, one outgoing call per caller), 45-second
  ring timeout and 6-hour stale-active expiry resolved lazily on read, row-locked (`FOR UPDATE`)
  signalling updates so concurrent ICE candidates cannot overwrite each other; only the caller can
  send the offer, only the recipient can answer/decline, and SDP/candidates are sanitised to an
  allowlisted shape (trailing CRLF preserved so Chromium accepts the SDP). Masked aliases are used
  in views, notifications and audits — never real names/emails/phones.
- **API:** `GET/POST /api/calls` (list active/all, start a call, 20 starts / 5 min limit) and
  `GET/PATCH /api/calls/[id]` (`offer | answer | candidate | decline | end`, 600 signals / 10 min
  limit). Non-participants get 404.
- **UI:** `src/components/live/call-panel.tsx` — `useCallCenter` (2.5 s poll of live calls),
  incoming banner with Accept/Decline, ongoing-call banner with rejoin, and a full-screen WebRTC
  overlay (local preview, remote video, mute + camera toggles, live timer, end/close). Unmounting
  the overlay or closing/reloading the tab ends the call so the other side is never left waiting.
  Mounted in `InboxPanel` (all message pages: buyer `/messages`, `/agent`, `/agency`, `/owner`,
  `/tenant`, `/admin`), where each conversation header now has **Voice** and **Video co-tour**
  buttons. `/customer/cotour` and `/agency/cotour` were replaced with `CotourPanel`: conversation
  list with call buttons, recent-call history (outgoing/incoming, duration, status), how-it-works
  notes — the previous fixture sessions/recordings copy is gone.
- **Fix found while verifying:** sanitising SDP with `.trim()` stripped the terminating CRLF and
  Chromium rejected it (`Invalid SDP line`); the sanitiser now re-terminates the description and
  `tests/calls.test.ts` covers it.
- **Tests/docs:** `tests/calls.test.ts` (13 tests: kinds/statuses, ring + stale expiry outcomes,
  SDP/candidate sanitizers, duration formatting) → **63 tests across 9 files**;
  `scripts/smoke-calls.mjs` (30 API checks) passes against the dev server; two-session browser
  verification (buyer + agent with stubbed camera) confirmed ringing → accept → live two-way
  video, mute toggle, end-call propagation and history on both co-tour pages.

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
  `properties.fingerprint`; `users.referred_by_code`; `payment_intents.purpose` (general /
  wallet_topup, added 26 Dec 2026).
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

- `pnpm typecheck` (pass), `pnpm test` (63/63 across 9 files), `pnpm build` (pass), calls API
  smoke `node scripts/smoke-calls.mjs` (30/30, dev server on Neon), end-to-end smoke suite
  (36/36, earlier pass), HTTP header checks against a production build (nonce matches the CSP
  header on `/`, `/projects`, `/agents/[id]`, `/agencies/[slug]`, `/developers/[slug]`), live
  upload/media API checks, two-session browser verification of a live video co-tour (masked
  aliases, live two-way video, mute, end-call, history) plus the co-tour and market-intelligence
  pages. Evidence is in `documentation/TEST_REPORT.md` §10–§13.

---

## 9. 31 December 2026 — final audit pass

- Fixed the audit chain sequence: `createAudit` now assigns the next `seq` inside the
  advisory lock, and `rechain-audit.ts` sorts rows with a null `seq` last.
- Fixed agent assignment: owner approval now stores the listing id in
  `agent_assignments.property_id` (same key as contracts and listing checks).
- Added `scripts/final-audit.mjs` (118 checks) and `documentation/FINAL_AUDIT_2026-12-31.log`:
  **PASS=118 FAIL=0**, exit 0. Audit chain valid after the run (319 rows).
- Added `documentation/PROPOSAL_COMPLIANCE_MATRIX.md` (requirement → status → evidence → open item).
- Consolidated `EXTERNAL_INTEGRATIONS.md`, `MOBILE_APPS.md` (Android signing and store steps, iOS
  configuration and App Store steps), `SECURITY_REPORT.md` (production readiness checklist) and
  `HANDOVER_REPORT.md`.
- Checks: `tsc --noEmit` exit 0; Vitest 15 files / 109 tests pass.
- Open items are unchanged: gateway credentials and specs, Sent.dm and Resend keys, store
  accounts and signing, Carta registry, UAT and sign-off. The project is not 100% until these close.

## 10. 31 December 2026 — milestone-based commission payouts

- Sale contracts for project units now store `meta.projectId` and `meta.unitId`.
- `releaseProjectMilestoneCommissions()` pays the four parties in proportion to completed
  `project_milestones` (floor per milestone, full remaining balance on the last one).
  Credits only the unpaid difference, so repeats are safe. Non-project deals still settle once.
- Updating a milestone (`PATCH /api/projects/[id]/milestones/[milestoneId]`) triggers the release.
- New `commission_entries.paid_etb` column (migration applied; settled rows backfilled).
  Commissions panel shows the released amount for partial payouts.
- Checks: migration applied (47 tables); `tsc --noEmit` exit 0; Vitest 15 files / 112 tests
  pass (3 new milestone release tests); live DB test against project `pr-1` (6 milestones):
  2/6 → ETB 333,333 released, 3/6 → 500,000, 6/6 → 1,000,000 and split settled. Test data removed;
  audit chain verified valid (319 rows).

## 11. 31 December 2026 — final compliance audit corrections

- Commission releases are now transactional (per-split advisory lock + row locks), so concurrent
  milestone updates cannot pay twice. Platform share credits the admin wallet; buyer-agent share is
  split only when a buyer agent is named. Releases are capped by recorded received funds.
  Milestone reversal claws back the excess or rolls back; admin reverse handles cancellations/refunds.
- Wallet payouts are separated from internal credits: request reserves `pending_etb`; admin confirms
  `paid` with an external reference or `rejected`. New route `PATCH /api/wallet/payouts/[id]`.
- Portal chrome (navigation, roles, badges, promos, breadcrumbs) and the offline page are bilingual
  (1,094 keys EN/AM). Live panel body copy and page titles remain English.
- Added `scripts/commission-audit.mjs` (66/66 checks), `scripts/low-bandwidth-check.mjs` (9/9 checks),
  `documentation/OFFLINE_LOW_BANDWIDTH_REPORT.md`, `documentation/PRODUCTION_READINESS_REPORT.md`,
  rewritten `documentation/EXTERNAL_INTEGRATIONS.md` and final `documentation/PROPOSAL_COMPLIANCE_MATRIX.md`.
- Checks: tsc exit 0; Vitest 16 files / 117 tests; production build exit 0; final audit 121/121 (dev
  OTP demo flow); commission audit 66/66 on production build; offline check 9/9.
- Exact completion counts are in `PROPOSAL_COMPLIANCE_MATRIX.md`. The project is not production-ready
  until the external checklist and client UAT close.
