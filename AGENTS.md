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

- Next.js 15.5 App Router, React 19, TypeScript (`strict: false`), Tailwind CSS 3, shadcn/Radix
  primitives in `src/components/ui`, `lucide-react` icons, `sonner` toasts, `react-hook-form` +
 `zod` for forms, `maplibre-gl`, `three`, `recharts`, `embla-carousel-react`.
- Capacitor packages are installed but **not configured** (no `capacitor.config.ts`, no
  `android/` or `ios/` projects). `/mobile` is a UI showcase only.
- Package manager: pnpm (lockfile present). Scripts: `dev`, `build`, `start`, `lint` (no `lint`
  config is installed — `next lint` may prompt).

## Directory map

| Path | Purpose |
| --- | --- |
| `src/app/(public routes)` | `/`, `/search`, `/map`, `/properties/[id]`, `/projects/*`, `/agents`, `/agencies`, `/developers`, `/saved`, `/messages`, `/login`, `/register`, `/contracts`, `/mobile` |
| `src/app/{owner,agent,agency,customer,tenant,admin}/**` | Role portals. Each has a **guard layout** (see Auth). Most pages are still static UI backed by `src/lib/*-data.ts`. |
| `src/app/dashboard/page.tsx` | Workspace chooser (links to portals and the live dashboard). |
| `src/app/dashboard/workspace/page.tsx` | **Live API-backed dashboard** (`src/components/dashboard/dashboard-client.tsx`): listings, moderation, KYC review, inquiries, appointments, projects, audit, notifications. Post-login landing. |
| `src/app/api/**` | Route handlers (22). Auth: `auth/login`, `auth/register`, `auth/logout`, `auth/me`. Domain: properties, inquiries, appointments, favorites, kyc, offers, contracts, projects, notifications, audit, agents. |
| `src/lib/data-store.ts` | In-memory domain store (users, sessions, properties, projects, inquiries, appointments, notifications, KYC, audit, offers, favorites) + helpers (`userFromRequest`, `createAudit`, `notify`, …). Collections live on `globalThis.__ethioEstateData`. |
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
- Sessions: 32-byte random token stored in the `sessions` Map (globalThis) with 30-day expiry.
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
- **In-memory only.** Data resets on restart and is not shared across server instances. Do not
  present it as production persistence.

## Known architectural gaps (fix in this order)

1. **Persistence** — move the store to Postgres (Neon via the v0 integration, Drizzle). Requires
   the integration to be connected. Keep the API contracts stable while migrating.
2. **One catalogue** — public home/search/map/detail read static `listings`; API properties are a
   separate set. Unify them and migrate `property-details.ts` media into records.
3. **Wire static portals** — admin moderation/approval, owner verification, customer
   viewings/offers/contracts, tenant maintenance. Delete duplicated mock data as pages move over.
4. **From `PROJECT_STATUS.md`:** MFA, password reset, rate limiting, CSP, immutable audit,
   payments (server-side verification + ledger), mobile builds, automated tests & CI, remaining
   documentation registers.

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
