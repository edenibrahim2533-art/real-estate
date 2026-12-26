# AGENTS.md — Working guide for AI agents on EthioEstate

Read this before changing the project. It describes what exists, how it is wired, and the rules
for continuing the build. For the requirement-level status against the client documents, see
`documentation/PROJECT_STATUS.md`; for the latest validation evidence,
`documentation/TEST_REPORT.md`.

## Product & baseline documents

- Client documents: `MASTER_DEVELOPMENT_GUIDE` (consolidated / updated PDFs),
  `EthioEstate_Master_AI_Development_Guide` (original PDF), `SOURCE_ACQUISITION_REPORT.md`,
  `EBROKER_DESIGN_COMPARISON_MATRIX.md`. They live in the conversation attachments, not in this
  repo; copy them into `documentation/` if they need to be versioned here.
- Key constraint from the client: one authoritative backend; verified-only publication; explicit
  owner consent for agents; no fabricated completion evidence; mark uncovered requirements as
  blocked instead of claiming them.

## Stack

- Next.js 15.5 App Router, React 19, TypeScript (`strict: false`), Tailwind CSS 3.4,
  shadcn/Radix primitives in `src/components/ui`, `lucide-react` icons, `sonner` toasts,
  `react-hook-form` + `zod` for forms, `maplibre-gl`, `three`, `recharts`, `embla-carousel-react`.
- Backend: Neon Postgres accessed through Drizzle ORM (`src/lib/db/schema.ts`, `src/lib/db/index.ts`, 41 tables).
  Idempotent DDL lives in `scripts/migrate.ts` (`pnpm db:migrate`); demo data in `pnpm db:seed` +
  `pnpm db:seed:modules`; `pnpm db:rechain-audit` recomputes the audit hash chain after manual edits.
- Tests: Vitest (`pnpm test`, `tests/*.test.ts` — 11 files, 79 tests), CI in `.github/workflows/ci.yml` (typecheck + test + build). Calls API smoke: `node scripts/smoke-calls.mjs` against a running server.
- Mobile: Capacitor 9 shells in `android/` and `ios/` load the hosted web app
  (`capacitor.config.ts`, `CAPACITOR_SERVER_URL`). See `documentation/MOBILE_APPS.md`. `/mobile` is
  a UI showcase of the phone screens.
- Package manager: pnpm (lockfile present). Scripts: `dev`, `build`, `start`, `lint` (no `lint`
  config is installed — `next lint` may prompt), `db:seed`, `db:migrate`, `mobile:sync`,
  `mobile:assets`, `mobile:open:android`, `mobile:open:ios`.

## Directory map

| Path | Purpose |
| --- | --- |
| `src/app/(public routes)` | `/`, `/search`, `/map`, `/properties/[id]`, `/projects/*`, `/agents`, `/agencies`, `/developers`, `/saved`, `/messages`, `/login`, `/register`, `/contracts`, `/mobile` |
| `src/app/{owner,agent,agency,customer,tenant,admin}/**` | Role portals. Each has a **guard layout** (see Auth). Rental, finance, dispatch, monetisation, reviews, chat, reports and intelligence screens are live API panels (`src/components/live/*`); remaining catalogue/marketing pages still use `src/lib/*-data.ts` fixtures. |
| `src/app/dashboard/page.tsx` | Workspace chooser (links to portals and the live dashboard). |
| `src/app/dashboard/workspace/page.tsx` | **Live API-backed dashboard** (`src/components/dashboard/dashboard-client.tsx`): listings, moderation, KYC review, inquiries, appointments, projects, audit, notifications. Post-login landing. |
| `src/app/api/**` | Route handlers (72): auth (+ MFA, password reset), properties, inquiries, appointments, favorites, kyc, offers, contracts, projects, units, leads, agents (applications/assignments/directory/availability/checkins/dispatch/performance), collaborations, notifications, audit, leases (+payments), reservations, wallet, commissions, subscriptions, boosts, credits, badges, reviews, conversations, calls (+`[id]` signalling), valuation, reports, uploads, payments (+webhook, credentials), cron, mobile well-known files. |
| `src/lib/data-store.ts` | Core Postgres store: users, sessions, properties, projects, units, inquiries, appointments, notifications, KYC, hash-chained audit, offers, leads, agents, collaborations. |
| `src/lib/{rental,agent-ops,finance,monetisation,reviews,chat}-store.ts`, `payments.ts`, `payment-credentials.ts`, `payment-providers.ts`, `valuation.ts`, `storage.ts`, `security-store.ts` | Domain stores for the phase 2/3 modules. Pure helpers: `*-math.ts`, `rental-schedule.ts`, `agent-score.ts`, `listing-fingerprint.ts`, `mfa.ts`, `audit-chain.ts`, `rate-limit.ts`. |
| `src/lib/db/` | Drizzle client and schema (41 tables, incl. `project_milestones`). |
| `src/lib/call-store.ts`, `src/lib/call-math.ts` | Masked WebRTC call signalling in `call_sessions`: start (one live call per conversation), row-locked offer/answer/ICE updates, decline/end, lazy 45 s ring expiry and stale-active cleanup, masked-alias views + notifications + audit. Pure helpers (sanitisers, expiry, duration) live in `call-math.ts`. |
| `src/lib/catalogue.ts` | Public catalogue helpers that read published rows from the API store. |
| `src/lib/password.ts`, `mfa.ts`, `session-cookie.ts`, `auth.ts`, `api-helpers.ts`, `rate-limit.ts` | Auth primitives, TOTP, cookie handling, layout guards, per-handler `requireApiUser`, rate limiting. |
| `src/lib/contract-store.ts` | Postgres e-contract state machine (`contracts`, `contract_events`): drafted from a converted reservation, review → signature (drawn or one-time code) → payment window → completed; PDF lives in `/api/contracts/[id]/document`. Pure math in `src/lib/contract-math.ts`. `/contracts`, `/customer/contracts`, `/admin/contracts` read it through `src/components/ee/contract-list.tsx`. |
| `src/components/live/*` | Client live panels (`useApi`, `apiAction`) wired to the new APIs. `call-panel.tsx` holds `useCallCenter`/`CallCenter`/`CallOverlay` (WebRTC overlay, incoming + ongoing banners); `cotour-panel.tsx` backs `/customer/cotour` and `/agency/cotour`. |
| `src/lib/ee-data.ts`, `property-details.ts`, `admin-data.ts`, `agent-data.ts`, `owner-data.ts`, `customer-data.ts`, `tenant-data.ts`, `directory-data.ts` | Static demo datasets for older marketing/catalogue pages. |
| `src/context/marketplace-context.tsx` | Client session state (rehydrated from cookie via `/api/auth/me`), guest favorites merge, login (incl. MFA code)/register (incl. referral code)/logout. |
| `src/i18n-context.tsx`, `src/lib/language.ts`, `src/locales/en.json`, `am.json` | EN/AM translation keys (**556 EN / 556 AM**, parity enforced by `tests/locales.test.ts`). Language persists via the `ee_lang` cookie (read by the root layout for `<html lang>` and initial language) + `localStorage`. |
| `src/lib/ethiopian-address.ts` | Structured Ethiopian address fields on `properties.location` (region → zone → woreda → kebele → house number): region list + chartered cities (Addis Ababa, Dire Dawa), EN/AM labels, Addis sub-city suggestions, `parsePropertyLocation`/`parseEthiopianAddress` (server validation used by create/update) and `formatEthiopianLocality`/`formatEthiopianPostalAddress`/`formatEthiopianAddress` for display. Zone required only outside chartered cities; legacy rows stay readable. Tests: `tests/ethiopian-address.test.ts`. |
| `src/middleware.ts` | Per-request CSP nonce + enforcing `Content-Security-Policy` for document routes (API and files with extensions excluded); sets `x-nonce` for the root layout's inline theme script. |
| `src/lib/property-media.ts` | Shared `parseMediaInput` validation for `properties.media` (panoramas, video, floor plans, 3D model), used by listing create and update. |
| `src/components/dashboard/listing-form.tsx`, `media-manager.tsx` | Dashboard listing form; media manager uploads gallery photos (`listing`), 360° panoramas (`tour`) and video walkthrough + poster (`video`) via `/api/uploads` (`uploadFile()` in `src/lib/api.ts`). `src/lib/storage.ts` accepts MP4/WebM ≤60 MB and streams uploads with `Range` support. |
| `src/components/ee/{site-header,site-footer,home-landing,marketplace-search,featured-listings,listing-card,search-experience,map-search,agents-directory,projects-index,agencies-index,developers-index}.tsx` | Localized public marketing/discovery surfaces (use `useTranslation()`). Detail pages (`/properties/[id]`, `/projects/[slug]`, profiles) still use English fixture copy. |
| `public/sw.js`, `public/manifest.webmanifest` | Offline service worker + PWA manifest. |
| `documentation/` | Status, test, architecture, API, schema, run, deployment, security, user manual and handover docs. |

## Auth model (implemented 26 Dec 2026)

- Passwords: scrypt (`passwordHash`), never plaintext. Demo accounts use `demo123` (documented in
  `src/lib/constants.ts` and the login UI).
- Sessions: 32-byte random token stored in the `sessions` table with 30-day expiry.
  Delivered as `ee_session` cookie (HttpOnly, SameSite=Lax, Secure in production) and also returned
  in the login/register JSON for API clients (Bearer accepted).
- `userFromRequest(request)` reads `Authorization: Bearer …` first, then the cookie.
- Portal guards: `admin` (admin), `owner` (owner/developer/admin), `agent` + `agency`
  (agent/admin), `customer` (any signed-in), `tenant` (buyer/admin). Unauthorized → `/login?next=…`;
  wrong role → `/dashboard`.
- Client components must gate on `user`, not `token` (token is memory-only after login).

## API conventions

- JSON responses; errors as `{ error: string }` with 400/401/403/404/409.
- Authorization is checked per route (role + resource ownership). Do not weaken it.
- Property writes use a writable-field allowlist (`properties/[id]`): content fields for owners
  and agents of record; `status`, `featured`, `cartaVerified` only for admins. Editing a published
  listing as a non-admin returns it to `pending_review` and clears `featured`.
- Public reads of properties only expose `published`; `mine=1` (signed in) and `status=all` (admin)
  are the privileged paths.
- New listings/projects/KYC submissions are validated server-side (types, ranges, URL prefixes).
- Audit log every meaningful mutation with `createAudit`.
- **Postgres-backed.** Domain data lives in Neon (`DATABASE_URL`); `scripts/seed.ts` holds demo
  fixtures. Never reintroduce in-memory or `localStorage` persistence for app data.
- **Scope boundary:** the tenant maintenance portal is out of scope for this delivery and has
  been removed — do not reintroduce maintenance screens, routes, tables or fixtures.

## Known gaps / blocked items (see PROJECT_STATUS.md §6)

1. **Payment gateways** — adapter registry, idempotent intents and HMAC webhook verification are
   built (`src/lib/payments.ts`), and admins can store gateway credentials in the AES-256-GCM
   vault at `/admin/payments` (requires `PAYMENT_CREDENTIALS_ENCRYPTION_KEY`); live checkout still
   needs real merchant credentials. Keep gateways fail-closed; never fake a paid state.
2. **Email + SMS providers** — password-reset delivery in production and e-signature OTP delivery
   need configured providers. Dev/preview returns the reset link and keeps the labelled demo OTP
   hand-off; production refuses to issue contract codes (503) and the drawn signature remains
   available. Add a provider to `requestSignatureOtp` in `src/lib/contract-store.ts` to unblock.
3. **Mobile builds** — run `pnpm mobile:sync`, build/sign APK and IPA in CI, verify deep links.
4. **Shared rate-limit store** — in-memory limiter is per instance; move to a shared store for
   multi-instance deployments.
5. **Remaining catalogue/marketing fixtures** — older public/portal pages still read static
   `*-data.ts`; migrate them to APIs and delete duplicated fixtures as they move over.
6. **Long-form detail copy (bilingual)** — the public chrome, landing, search, map and directory
   index pages are localized (556/556 keys); property/project/agency/developer/agent detail pages
   still render curated English fixture copy. Translate those as they move onto live APIs.
7. **Legal/registry** — Carta verification is moderator-approval only.
8. **CSP maintenance** — the policy is enforcing and nonce-based (`src/middleware.ts`, wired to
   the inline theme script via `x-nonce`). Inline `<script>` tags need the nonce from
   `headers().get("x-nonce")`; dev-only `'unsafe-eval'`/`ws:` are added automatically. Do not
   introduce `dangerouslySetInnerHTML` without a nonce, and keep middleware in the request path
   (without it the nonce is empty and hydration breaks).
9. **WebRTC TURN relay (optional)** — calls use public STUN (`ICE_SERVERS` in
   `src/components/live/call-panel.tsx`) and connect peer-to-peer; add a TURN service if users
   behind symmetric NAT/strict firewalls report missing media. Keep the signalling authorisation
   (caller offers, callee answers, row locks) intact.

## Conventions & guardrails

- Follow `AI_RULES.md` (shadcn-first, Tailwind utilities, react-hook-form + zod, sonner toasts,
  lucide icons).
- Theme via design tokens in `src/app/globals.css` / `tailwind.config.ts` (forest/gold palette).
  The client guide mentions a teal/navy/amber palette — confirm with the client before changing
  brand colours.
- Never store tokens or passwords in `localStorage`; the session cookie is the source of truth.
  Guest favorites use `localStorage` intentionally as a device list and are merged on sign-in.
- Do not add fake/mock fallbacks where a real API is expected, and do not claim completion without
  evidence. Update `documentation/PROJECT_STATUS.md` and `documentation/TEST_REPORT.md` when
  requirements move.
- Validation: `pnpm typecheck`; `pnpm test`; `pnpm build` for build/config changes (restart the dev
  server afterwards because the build overwrites `.next`); exercise API flows with curl when
  touching authorization; browser-check UI flows with `agent-browser` against
  `http://localhost:3000`.
- Do not push to `main`; work on a `v0/*` branch and open/update a pull request.
