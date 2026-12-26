# EthioEstate — Architecture

**Last updated:** 26 December 2026

EthioEstate is a single-backend real-estate marketplace: one Next.js 15 (App Router) application
serves the public website, six role portals, ~69 API route handlers and the JSON/CSV contracts the
Capacitor Android and iOS shells consume.

## 1. System context

```
┌───────────────────────────┐      ┌───────────────────────────┐      ┌───────────────────────────┐
│  Web (Next.js App Router) │      │  Android shell (Capacitor)│      │  iOS shell (Capacitor)    │
│  public site + 6 portals  │      │  loads hosted web app     │      │  loads hosted web app     │
└─────────────┬─────────────┘      └─────────────┬─────────────┘      └─────────────┬─────────────┘
              │  fetch / cookies                 │                               │
              └───────────────┬──────────────────┴───────────────────────────────┘
                              ▼
                 ┌──────────────────────────┐        ┌──────────────────────────────┐
                 │ Next.js route handlers   │──────▶│ Neon Postgres (Drizzle ORM)  │
                 │  /api/** (72 handlers)   │        │ 40 tables                    │
                 └──────────┬───────────────┘        └──────────────────────────────┘
                            │                          
             ┌──────────────┼────────────────┐
             ▼              ▼                ▼
   S3-compatible store  Payment adapters   Vercel Cron
   (/api/uploads)       (Telebirr/CBE/     (/api/cron/*)
                         Chapa/SantimPay)
```

## 2. Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Presentation (RSC + client) | `src/app/**/page.tsx`, `src/components/ee`, `src/components/live` | Public catalogue, portal dashboards. Live screens use `src/components/live/*` panels backed by `/api/*`. |
| Domain stores | `src/lib/*-store.ts`, `data-store.ts` | All business rules and database access through Drizzle. Pure math is isolated in `*-math.ts`, `rental-schedule.ts`, `agent-score.ts`, `listing-fingerprint.ts`, `mfa.ts`, `audit-chain.ts`. |
| API | `src/app/api/**/route.ts` | JSON handlers with per-request authentication, role checks and ownership checks. |
| Data | `src/lib/db/schema.ts`, `scripts/migrate.ts`, `scripts/seed*.ts` | 40 tables, idempotent DDL, demo data. |
| Platform | `next.config.ts`, `src/middleware.ts`, `vercel.json`, `public/sw.js`, `capacitor.config.ts` | Static security headers + **per-request nonce CSP** (middleware sets `Content-Security-Policy` and `x-nonce`; root layout reads `headers()`/cookies so every document is rendered with a matching nonce), cron schedules, offline service worker, native shells. |

## 3. Authentication and authorization

- **Sessions:** opaque 256-bit tokens in the `sessions` table, sent as HttpOnly `ee_session`
  cookie (and `Authorization: Bearer` for mobile/API clients), 30-day expiry.
- **Passwords:** scrypt (`src/lib/password.ts`). Changing/resetting a password revokes all sessions.
- **MFA:** TOTP (RFC 6238, SHA-1, 6 digits, 30 s step, ±1 step drift) with 8 single-use recovery
  codes stored as SHA-256 digests (`src/lib/mfa.ts`, `/api/auth/mfa`). Login returns
  `{ mfaRequired: true }` before any session is created.
- **Password reset:** 32-byte tokens hashed with SHA-256, 30-minute expiry, single use
  (`/api/auth/password/forgot`, `/api/auth/password/reset`). In non-production the reset link is
  returned in the response so the flow can be completed without an email provider.
- **Rate limiting:** fixed-window, in-memory per IP/key on login, register, forgot/reset, MFA
  enrolment, uploads and referral click tracking (`src/lib/rate-limit.ts`).
- **RBAC:** `requireRole` on layout guards (`/admin`, `/owner`, `/agent`, `/agency`, `/customer`,
  `/tenant`) and per-handler role/ownership checks via `requireApiUser` (`src/lib/api-helpers.ts`).
- **Audit:** every sensitive action writes to `audit_logs`. Rows are hash-chained
  (`prev_hash`, `hash`, `seq`) under a Postgres advisory lock; `/api/audit` returns the chain
  verification result.

## 4. Domain modules

| Domain | Store | Highlights |
| --- | --- | --- |
| Catalogue & listings | `data-store.ts`, `catalogue.ts` | Published-only public reads, owner CRUD, moderation statuses, proof-of-life timers, duplicate detection (normalised title, price, coordinates ≤75 m, image-set fingerprint, listing fingerprint). |
| Rentals | `rental-store.ts`, `rental-schedule.ts` | Leases, monthly rent schedule + deposit, receipts, renewals, reminders, end-of-term. |
| Agent operations | `agent-ops-store.ts`, `agent-score.ts` | Availability, service areas, GPS check-ins, ranked dispatch with timed fallback, referrals + click/sign-up/deal attribution, 0–100 performance score. |
| Finance | `finance-store.ts`, `commission-math.ts` | Reservation holds with expiry, wallets with atomic movements (advisory lock), largest-remainder commission splitting, one-time settlement crediting linked wallets. |
| Monetisation | `monetisation-store.ts` | Plans, subscriptions, boosts (featured placement + expiry), lead-credit ledger, badges. |
| Reviews & chat | `reviews-store.ts`, `chat-store.ts` | Moderated 1–5★ reviews; masked in-app conversations with hashed aliases, polling UI. |
| Payments | `payments.ts`, `payment-credentials.ts`, `payment-providers.ts` | Provider registry (Telebirr, CBE Birr, Chapa, SantimPay) with field definitions, idempotent payment intents, HMAC-SHA256 webhook verification, AES-256-GCM credential vault (admin UI at `/admin/payments`), fail-closed when credentials are absent. |
| Valuation | `valuation.ts`, `valuation-math.ts` | Price/m², comparable median, ±10% estimate range, gross/net rental yield, sub-city market summary. |
| Uploads | `storage.ts`, `property-media.ts` | S3-compatible object store; types (JPEG/PNG/WebP/PDF + MP4/WebM video), size caps, per-user keys, streaming GET with byte-range support; shared listing-media validation (`parseMediaInput`) used by create and update. |
| Contracts | `contract-store.ts`, `contract-math.ts`, `contract-pdf.ts` | Postgres-persisted e-contracts (`contracts`, `contract_events`): drafted from a converted reservation (deposit credited, four-party commission split), review → signature (drawn or hashed one-time code, OTP challenge on the contract row) → payment window → completed; conditional status updates prevent double-sign/pay; document PDF. Pages: `/contracts`, `/contracts/[id]`, `/customer/contracts`, `/admin/contracts` (shared `ContractList`). |

## 5. Client architecture

- `MarketplaceProvider` rehydrates the signed-in user from `/api/auth/me` and manages favorites.
- `I18nProvider` supplies EN/AM dictionaries (546/546 keys) with `useTranslation()`; the chosen
  language is persisted in the `ee_lang` cookie (read by the root layout for `<html lang>` and the
  server-rendered dictionary) and mirrored to `localStorage`. Public marketing/discovery pages
  (landing, header/footer, hero search, search, map, agents, projects, agencies, developers) and
  dashboard panels are localized; Noto Sans Ethiopic is part of the `sans`/`display` fallback stack.
- `src/components/dashboard/media-manager.tsx` uploads listing photos, 360° panoramas and video
  walkthroughs (+ poster) through `/api/uploads`; `src/lib/api.ts` exposes `uploadFile()`.
- Live portal panels (`src/components/live/*`) share `useApi()` (fetch + optional polling),
  `apiAction()` and small design-token primitives, so each screen maps 1:1 to an API module.
- `PortalShell` renders role navigation from `src/lib/portal-nav.ts` (active state from the URL).
- `PwaRegister` registers `public/sw.js` in production; navigation requests are network-first with
  cached fallback to `/offline`, static assets cache-first, public catalogue API cached network-first.

## 6. Runtime configuration

| Env var | Purpose |
| --- | --- |
| `DATABASE_URL` | Neon Postgres connection (required). |
| `CRON_SECRET` | Optional bearer secret for `/api/cron/*` (Vercel Cron sends it automatically). |
| `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | S3-compatible uploads. |
| `S3_UPLOAD_BUCKET` | Bucket name (default `ethioestate-uploads`). |
| `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` | Unlocks the admin payment credential vault (32+ chars). Without it the vault is locked and credentials cannot be saved. |
| `TELEBIRR_*`, `CBE_BIRR_*`, `CHAPA_*`, `SANTIMPAY_*` | Optional payment gateway credentials and webhook secrets. Vault values entered at `/admin/payments` take precedence over these env vars; all absent ⇒ adapters report blocked. |

## 7. Quality gates

- `pnpm typecheck` (`tsc --noEmit`)
- `pnpm test` (Vitest, 43 unit tests over TOTP, audit chain, fingerprints, commission rounding,
  rent schedules, scores, valuation math, rate limiting, listing media validation and EN/AM
  dictionary parity)
- `pnpm build` (Next.js production build)
- `.github/workflows/ci.yml` runs all three on push/PR.
