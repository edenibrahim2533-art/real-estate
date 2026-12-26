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
- Backend: Neon Postgres accessed through Drizzle ORM (`src/lib/db/schema.ts`, `src/lib/db/index.ts`).
  Demo data is loaded with `pnpm db:seed`; `Leases` DDL lives in `scripts/migrate.ts` (`pnpm db:migrate`).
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
| `src/app/{owner,agent,agency,customer,tenant,admin}/**` | Role portals. Each has a **guard layout** (see Auth). Most pages are still static UI backed by `src/lib/*-data.ts`. |
| `src/app/dashboard/page.tsx` | Workspace chooser (links to portals and the live dashboard). |
| `src/app/dashboard/workspace/page.tsx` | **Live API-backed dashboard** (`src/components/dashboard/dashboard-client.tsx`): listings, moderation, KYC review, inquiries, appointments, projects, audit, notifications. Post-login landing. |
| `src/app/api/**` | Route handlers (37). Auth: `auth/login`, `auth/register`, `auth/logout`, `auth/me`. Domain: properties, inquiries, appointments, favorites, kyc, offers, contracts, projects, units, leads, agents (applications/assignments/directory), collaborations, notifications, audit, proof-of-life + cron, `mobile/*` well-known files. |
| `src/lib/data-store.ts` | Postgres-backed domain store via Drizzle: users, sessions, properties, projects, units, inquiries, appointments, notifications, KYC, audit, offers, leads, agent applications/assignments, collaborations + helpers (`userFromRequest`, `createAudit`, `notify`, …). |
| `src/lib/db/` | Drizzle client and schema (15 tables). |
| `src/lib/catalogue.ts` | Public catalogue helpers that read published rows from the API store. |
| `src/lib/password.ts` | scrypt hash/verify. |
| `src/lib/session-cookie.ts` | Sets/clears the `ee_session` HttpOnly cookie. |
| `src/lib/auth.ts` | Server guards for layouts: `getSessionUser`, `requireUser(next)`, `requireRole(roles, next)`. |
| `src/lib/contract-store.ts` | In-memory e-contract state machine (review → OTP (demo) → signature → payment window → completed), document hashes, PDF generator. Uses `globalThis`. |
| `src/lib/ee-data.ts`, `property-details.ts`, `admin-data.ts`, `agent-data.ts`, `owner-data.ts`, `customer-data.ts`, `tenant-data.ts`, `directory-data.ts` | Static demo datasets used by ~106 pages. **Not connected to the API catalogue.** |
| `src/context/marketplace-context.tsx` | Client session state (rehydrated from cookie via `/api/auth/me`), guest favorites merge, login/register/logout. |
| `src/i18n-context.tsx`, `src/locales/en.json`, `am.json` | EN/AM translation keys (291 EN / 183 AM). |
| `documentation/` | Status and test reports. |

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

## Known architectural gaps (fix in this order)

1. **Rental management API** — wire the tenant/agent lease screens to the `leases` table (CRUD,
   rent schedule, deposits, renewals, reminders).
2. **Wire remaining static portals** — admin finance/reports, agency subscriptions, reviews,
   chat, and owner/agent finance pages. Delete duplicated mock data as pages move over.
3. **Mobile builds** — run `pnpm mobile:sync`, build/sign APK and IPA in CI, verify deep links.
4. **From `PROJECT_STATUS.md`:** MFA, password reset, rate limiting, CSP, immutable audit,
   payments (server-side verification + ledger), automated tests & CI, remaining documentation
   registers.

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
- Validation: `npx tsc --noEmit`; `npx next build` for build/config changes (restart the dev
  server afterwards because the build overwrites `.next`); exercise API flows with curl when
  touching authorization; browser-check UI flows with `agent-browser` against
  `http://localhost:3000`.
- Do not push to `main`; work on a `v0/*` branch and open/update a pull request.
