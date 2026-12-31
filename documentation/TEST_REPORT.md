# EthioEstate — Test & Validation Report (26 December 2026)

**Scope:** authentication, session handling, RBAC on pages and APIs, property listing lifecycle,
project CRUD, KYC review, inquiry/appointment authorization, register validation, mobile shells,
and removal of the out-of-scope tenant maintenance module.
**Environment:** local dev server (`pnpm run dev`, port 3000), Node 24, Neon Postgres
(`DATABASE_URL` from the project environment).
**Type:** manual evidence (curl + agent-browser). No automated test suite exists yet.

> Sections 2–6 were run during the session that hardened auth/RBAC (before the move to Neon).
> After the move to Neon Postgres the API contracts were kept stable; the authorization cases
> should be re-captured as automated tests (see §9). Section 7 records the verification done
> against the current Neon-backed build.

---

## 0b. Delivery, contract types, push, dispatch & live agent directory (26 Dec 2026)

**Static checks**

- `pnpm typecheck` — pass (tsc --noEmit).
- `pnpm build` — pass (run with the dev server stopped; running `next build` while `next dev` is
  writing `.next` produced a transient missing-chunk error, so stop dev before building and restart
  it afterwards). New routes (`/owner/dispatch`, `/api/push`, `/api/agents/dispatch/[id]`,
  `/api/auth/password/change`) compile into the build.
- `pnpm test` — 14 files, **103 tests pass** (was 12 files / 94 tests). New files:
  `tests/delivery.test.ts` (E.164 phone normalisation, email masking, fail-closed without
  `RESEND_API_KEY`, currency parsing) and `tests/contract-document.test.ts` (lease/mandate/sale
  document lines, bilingual HTML, HTML escaping of user-controlled contract text).

**Schema** — `pnpm db:migrate` applied idempotently; 44 tables now exist (`app_settings`,
`push_subscriptions`, `dispatch_tasks`, plus `contracts.kind` and `contracts.meta`).

**API smoke (Node fetch script against the dev server, session cookies per role)**

| Flow | Result |
| --- | --- |
| `POST /api/contracts {kind:"mandate"}` as owner | 201 `REA-MANDATE-…`, agent notified |
| Agent `review` → `sign` (drawn) on the mandate | 200 `completed`; assignment activated (`agent_assignments`, commission 2.5%) |
| Mandate document `?format=html` | 200, `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'`, Amharic content present |
| `POST /api/contracts {kind:"lease", leaseId}` as owner | 201 `REA-LEASE-…`; owner review attempt → 403 (only the tenant may review/sign) |
| Tenant `review` → `otp` → `sign` (OTP) | 200 `completed`; OTP delivery reported as `demo` (no provider connected); `pay` → 409 “does not require a completion payment” |
| Lease document `?format=html` | 200 with CSP header and Amharic lease terms |
| `POST /api/agents/dispatch {action:"create"}` as owner (agent available in the property's neighbourhood) | 201, offered to the top-ranked agent (`u-agent`); a second request is created after the first is accepted |
| Agent `POST /api/agents/dispatch/[id] {action:"accept"}` | 200 `accepted` |
| Second dispatch → agent `decline` | 200 `exhausted` (single candidate) |
| `GET /api/cron/maintenance` | 200, `dispatchEscalated: 0`, `dispatchExhausted: 0`, `ok: true` |
| Agent tries to create a dispatch | 403 (owner/admin only) |
| Owner drafts a mandate/dispatch on another owner's property (`p-4`) | 403 “Only the property owner…” |
| Buyer drafts a mandate | 403 |
| Unauthenticated `POST /api/push`, `/api/contracts`, `/api/agents/dispatch/x`, `/api/auth/password/change`, `PATCH /api/auth/me` | 401 for all five |
| Lease contract for an unknown lease (`L-9999`) | 404 |
| `GET /api/push` (owner) | 200 with generated VAPID public key; `subscribed: false` |
| `POST /api/push` valid subscription → `GET` → `DELETE` | 201 / subscriptions 1 / 200 `subscribed:false` |
| `POST /api/push` with `http://` endpoint | 400 (subscription validation) |
| `PATCH /api/auth/me` valid phone → invalid phone | 200 / 400 |
| `POST /api/auth/password/change` wrong current → short new | 403 / 400 |

**Browser verification (agent-browser, Chromium, 1280×900)**

- `/agents` — live verified-agent directory renders (1 verified agent, 20 active listings, 10 areas
  covered); copy no longer claims ratings. `/agents/[id]` renders the live profile with the agent's
  published listings and coverage pills.
- Logged in as the demo owner: `/contracts` shows the “Draft a new agreement” panel (Agency mandate
  / Lease agreement tabs) and live contract cards with `Lease` / `Mandate` pills, kind-specific
  step labels (“Step 1 of 3”) and amounts (monthly rent for leases, agency fee % for mandates).
- `/owner/dispatch` (new sidebar item) lists the two dispatch requests created by the smoke run
  (Accepted, Exhausted) with agent position and timestamps.
- Logged in as the demo buyer: `/customer/settings` loads the live profile (Abebe Kebede, member
  since August 2026) with Save profile, change-password form and the push toggle; `/customer/notifications`
  shows the push toggle card above the stats.
- Currency preference: clicking USD in Settings writes `ee_currency=USD`; `/search` listing cards
  then render `$103,000` as the primary price with `≈ ETB 8,500,000` beneath, and the header switch
  reflects the selection.

**Not verified here (blocked on external providers)**

- Real email/SMS delivery: no `RESEND_API_KEY` or SMS provider credentials are connected, so only
  the fail-closed/demo branches were exercised. Code paths for Resend, Africa's Talking and Twilio
  are implemented but untested against the live services.
- Real push delivery: VAPID generation, subscription storage and pruning logic are verified, but
  no browser push service delivery (FCM/APNs) was observed in this sandbox.
- Timed escalation by clock: the cron path was invoked with nothing overdue; the decline path
  covers the escalation/exhaustion state machine. The timeout path shares that code.

---

## 0a. Ethiopian address fields on listings (26 Dec 2026)

**Commands**

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `pnpm typecheck` | **Pass** (0 errors) |
| Unit tests | `pnpm test` | **Pass** — 11 files, 79 tests (new `tests/ethiopian-address.test.ts`: 8 tests for region normalisation, chartered-city vs regional zone rules, house-number/control-char rejection, location parsing, locality/postal formatting, Amharic region labels) |
| Migration | `pnpm db:migrate` | **Pass** — idempotent `UPDATE` backfill infers `region` for legacy rows whose city is Addis Ababa or Dire Dawa; 41 tables unchanged (address fields live in the existing `properties.location` JSONB) |
| Demo data | one-off SQL backfill | **Pass** — 22/22 properties now carry `region` (21 Addis Ababa, 1 Oromia/Bishoftu); the 10 seeded listings + `p-3-bedroom-apartment-bole` + `p-land-plot-bishoftu` carry full region/zone/woreda/kebele/house-number data |

**API checks (curl against dev server, owner session)**

| Flow | Expected | Observed |
| --- | --- | --- |
| `POST /api/properties` with location missing `region` | 400 Ethiopian address error | **400** `Select a region or chartered city in Ethiopia.` |
| `POST /api/properties` with region `Oromia` and empty zone | 400 zone error | **400** `Enter the zone for this regional state.` |
| `POST /api/properties` with `region: "addis ababa"`, woreda `03`, kebele `05`, houseNumber `New` | 201, region normalised to `Addis Ababa` | **201** `{"region":"Addis Ababa","woreda":"03","kebele":"05","houseNumber":"New",...}` |
| `PATCH /api/properties/[id]` switching to `Oromia` without a zone | 400 zone error | **400** `Enter the zone for this regional state.` |
| `PATCH /api/properties/[id]` with `Oromia` / `East Shewa` / woreda `03` / kebele `07` / house `3/4` | 200, location replaced | **200** location stored, status stays `pending_review` |
| Cleanup `DELETE /api/properties/[id]` | 200 | **200** `{"success":true}` |

**Browser checks (agent-browser, dev server, 710×538 dark preview viewport)**

| Surface | Check | Observed |
| --- | --- | --- |
| `/properties/p-1` | Property Details rows + location card | Region `Addis Ababa`, Woreda `03`, Kebele `05`, House No. `New`, Street / landmark `Atlas Road`; location card line `Bole Atlas, Bole, Addis Ababa · House No. New, Kebele 05, Woreda 03`; heading locality `Bole Atlas, Bole, Addis Ababa` |
| `/owner/add-property` | Form fields (owner demo session) | Region / chartered city select lists all 14 Ethiopian regions; Zone, Woreda, City, Sub-city, Neighborhood, Kebele, House number, Street / landmark and the address-system hint render in EN (556-key dictionaries after dev-server cache refresh) |
| `/owner/add-property` | Selecting region `Addis Ababa` | Zone input disabled + not required, City auto-filled `Addis Ababa`, Sub-city datalist exposes the 11 Addis Ababa sub-cities (Bole, Yeka, Kirkos, … in EN/AM) |
| `/owner/add-property` | Switching region to `Oromia` | Zone input re-enabled + required, placeholder `e.g. East Shewa` |

---

## 0. Closing pass — live portals, off-plan pages, negotiation & freshness (26 Dec 2026)

**Commands**

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `pnpm typecheck` | **Pass** (0 errors) |
| Unit tests | `pnpm test` | **Pass** — 10 files, 71 tests (incl. new `tests/project-math.test.ts`: progress averaging, instalment plan, input validation) |
| Migration | `pnpm db:migrate` | **Pass** — 41 tables; additive columns `offers.counter_amount_etb`, `offers.updated_at`, `leads.agent_user_id`, `leads.referral_code`; new `project_milestones` table |
| Seed | `pnpm db:seed` | **Pass** — 18 construction milestones seeded; 3 pre-existing projects got public slugs (`entoto-green-villas`, `sheba-heights-residences`, `kazanchis-business-suites`) |
| Production build | `pnpm build` | **Not re-run in this pass** — a build overwrites `.next` and interrupts the preview dev server; CI runs typecheck + test + build. |

**Route smoke (dev server + role session cookies, all 200)**

| Surface | Routes checked |
| --- | --- |
| Public projects | `/projects`, `/projects/<slug>` (overview, units, progress, floor-plans, location, developer), unknown slug → 404 |
| Owner | `/owner`, `/owner/properties`, `/owner/add-property`, `/owner/agents`, `/owner/approvals`, `/owner/finance` + `offers`, `payments`, `payouts`, `reservations`, `transactions`, `/owner/security`, `/owner/verification`, `/owner/properties/[id]`, `.../edit` |
| Agent / agency | `/agent` + `applications`, `approvals`, `collaborations`, `finance`, `leads`, `offers`, `properties`, `viewings`, `/agent/properties/[id]`; `/agency`, `/agency/agents`, `/agency/leads`, `/agency/properties` |
| Admin | `/admin` + `listings`, `moderation`, `approvals`, `offers`, `appointments`, `leads`, `notifications`, `security`, `owners`, `agents`, `developers`, `customers`, `agencies` |
| Customer / tenant | `/customer` + `favorites`, `leads`, `notifications`, `offers`, `transactions`, `viewings`; `/tenant` |

**Behavioural API checks (curl)**

| Flow | Expected | Observed |
| --- | --- | --- |
| Buyer submits offer (`POST /api/offers`) | 201 | **201** |
| Buyer tries to accept own submitted offer | 403 | **403** |
| Owner counters (`PATCH /api/offers/[id] {action:"counter", counterAmountEtb}`) | 200, status `countered`, counter stored | **200** `countered 19500000` |
| Owner tries to accept a countered offer | 403 (buyer's decision) | **403** |
| Buyer accepts counter | 200, status `accepted` | **200** |
| Any further action on a closed offer | 409 | **409** |
| Buyer `POST /api/projects/pr-1/milestones` | 403 | **403** |
| Developer creates → completes → deletes a milestone | 201 → 200 (`completed`, `completedAt` set) → 200 | **Pass** |
| `GET /api/admin/users?role=agent` as admin / buyer | 200 / 403 | **200 / 403** |
| `POST /api/leads` with `agentUserId: u-agent` + `referralCode` | 201, attribution stored | **201** (`agent=u-agent`, `ref=AGENT-REF-01`), deleted afterwards |
| `POST /api/leads` with non-agent `agentUserId` | 400 | **400** "Choose a valid agent for attribution." |

**Browser evidence (`agent-browser`, 1280×900, light)**

| Page | Observed |
| --- | --- |
| `/projects` | Three DB-backed project cards with live progress (41% / 43% / 40%), unit counts, developer name, price from. |
| `/projects/sheba-heights-residences/progress` | 43% overall bar, seeded milestone timeline (2 of 6 completed), instalment calculator with price 18,500,000. |
| `/owner/finance/offers` (owner session) | Accepted offer row with counter amount ETB 19,500,000, status badges, stat tiles. |
| `/owner/properties` (owner session) | 21 live listings, 19 published, 2 pending review, freshness badges, Confirm available / Edit / Details / View live actions. |

Note: the demo seed rows created before this pass keep their original 90-day `proofOfLifeDueAt`; new listings and confirmations use the 14-day window, and the 30-day expiry keys off `lastVerifiedAt`.

---

## 1. Static checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **Pass** (0 errors) |
| Production build | `npx next build` | **Pass** — all routes compiled; `/dashboard/workspace` present; build completed in ~64 s. |

> Note: running `next build` while `next dev` is running overwrites `.next`. After the build the
> dev server returned 500 until the `preview` service was restarted; it was restarted and verified
> (`/` 200, `/login` 200, `/api/properties` 200).

---

## 2. Authentication and sessions

| Test | Expected | Observed |
| --- | --- | --- |
| Login with wrong password (`admin@demo.com`) | 401 | **401** |
| Login with `demo123` | 200, `ee_session` cookie set, no `passwordHash` in body | **200**, cookie present, no hash leak |
| Session used on other route handlers (`/api/audit`, `/api/properties?status=all`) | 200 | **200** |
| Register with `role: "admin"` | 400 | **400** "Choose a valid account type." |
| Register with malformed email | 400 | **400** "Enter a valid email address." |
| Register valid buyer | 201, cookie, user returned | **201** |
| Duplicate registration | 409 | **409** "Email already registered" |
| `/api/auth/me` with fresh session | 200 user | **200** `newbuyer2@example.com` |
| `POST /api/auth/logout` then `/api/auth/me` | 200 then 401 | **200 → 401** |
| Cross-route visibility of a newly registered user | `/api/auth/me` finds user | **Pass** (after moving collections to `globalThis`) |

---

## 3. Route guards (unauthenticated and role-based)

| Request | Expected | Observed |
| --- | --- | --- |
| `GET /admin` (no cookie) | redirect to login with `next=/admin` | **307** `/login?next=%2Fadmin` |
| `GET /owner` (no cookie) | redirect to login | **307** `/login?next=%2Fowner` |
| buyer → `/admin`, `/owner` | redirect `/dashboard` | **307** `/dashboard` |
| buyer → `/customer`, `/tenant` | 200 | **200**, **200** |
| owner → `/owner` | 200 | **200** |
| agent → `/agent`, `/agency` | 200 | **200**, **200** |
| developer → `/owner` | 200 | **200** |
| admin → `/admin` | 200 | **200** |

---

## 4. API authorization (negative and positive cases)

### KYC
| Test | Expected | Observed |
| --- | --- | --- |
| Buyer PATCH own submission `k-1` → `verified` (self-verify attempt) | 403 | **403** "Only moderators can review KYC submissions." |
| Owner PATCH `k-1` → `rejected` | 403 | **403** same message |
| Admin PATCH already-reviewed `k-1` | 409 | **409** "This KYC submission has already been reviewed." |
| New buyer submits KYC | 201 `pending` | **201** `pending` |
| Same buyer submits again while pending | 409 | **409** |
| Admin verifies submission | 200 `verified` | **200**; applicant `kycStatus: verified`, `isVerified: true` |
| Invalid document link / unknown ID type | 400 | covered by validation (see code) |

### Inquiries
| Test | Expected | Observed |
| --- | --- | --- |
| Buyer (requester) PATCH `i-1` → `closed` | 403 | **403** "Forbidden" |
| Agent of record for `p-1` PATCH `i-1` → `contacted` | 200 | **200** |
| Owner PATCH `i-1` with invalid status `hacked` | 400 | **400** "Choose a valid inquiry status." |
| Admin PATCH `i-1` → `contacted` | 200 | **200** |

### Appointments
| Test | Expected | Observed |
| --- | --- | --- |
| Owner of `p-1` PATCH `a-1` → `confirmed` | 200 | **200** |
| Buyer (requester) PATCH `a-1` → `completed` | 403 | **403** "Forbidden" |
| Buyer (requester) PATCH `a-1` → `cancelled` | 200 | **200** |
| Agent PATCH `a-1` with invalid status | 400 | **400** "Choose a valid appointment status." |

### Properties
| Test | Expected | Observed |
| --- | --- | --- |
| Public `GET /api/properties` | published only | **200**, 8 listings, all `published` |
| Public `GET /api/properties?status=pending_review` | 403 | **403** |
| Admin `GET /api/properties?status=all` | all statuses | **200**, 10 listings |
| Owner `GET /api/properties?mine=1` | own listings, any status | **200**, 9 listings (published + pending_review) |
| Buyer `GET /api/properties?mine=1` | 200 empty | **200**, 0 |
| Public `GET /api/properties/p-9` (pending) | 404 (not leaked) | **404** |
| Owner `GET /api/properties/p-9` | 200 | **200** `pending_review` |
| Owner PATCH `p-9` `{status: "published"}` | 403 | **403** "Only moderators can change listing status." |
| Owner PATCH `p-3` `{featured: true}` (was false) | 403 | **403** "Only moderators can feature a listing." |
| Owner PATCH `p-9` `{cartaVerified: true}` | 403 | **403** "Only moderators can verify a Carta title." |
| Owner PATCH `p-1` `{ownerId: "u-buyer"}` | 400 unknown field | **400** "These fields cannot be updated: ownerId" |
| Agent of record PATCH `p-1` content | 200, listing returns to `pending_review` | **200**, `status: pending_review`, `featured: false` |
| Buyer PATCH `p-1` | 403 | **403** |
| Buyer DELETE `p-1` | 403 | **403** |
| Admin PATCH `p-10` → `published` | 200 | **200** (visible in public list) |
| Admin reverts `p-10` → `pending_review` | 200 | **200** |
| Owner POST new listing | 201 `pending_review`, `cartaVerified: false`, `ownerId` = self | **201** |
| Public list/detail before approval | absent / 404 | **absent**, **404** |
| Owner tries to publish own new listing | 403 | **403** |
| Admin publishes + verifies Carta | 200 | **200** `published`, `cartaVerified: true`; appears in public list |
| Owner edits published listing | 200 → `pending_review` | **200** `pending_review` |
| Owner deletes own listing | 200 | **200** |

### Projects
| Test | Expected | Observed |
| --- | --- | --- |
| Buyer POST project | 403 | **403** "Only developers can create projects." |
| Developer POST with `totalUnits: -5` | 400 | **400** "Enter a valid number of units." |
| Developer POST valid | 201 | **201** (`unitsAvailable` = `totalUnits`) |
| `GET /api/projects/{id}` | 200 | **200** (previously no route existed) |
| Owner PATCH someone else's project | 403 | **403** |
| Owning developer PATCH | 200 | **200** updated fields |
| Owning developer DELETE | 200 | **200** |

---

## 5. Browser verification (agent-browser, Chromium, 863×844, light)

| Step | Result |
| --- | --- |
| Open `/admin` logged out | Redirected to `/login?next=%2Fadmin`; heading "Welcome Back" |
| Click "Administrator admin@demo.com", "Sign In" | Landed on `/admin`; heading "Welcome back, Admin" |
| Open `/dashboard/workspace`, reload | Session persisted from cookie; numbers loaded (10 listings, 2 needs review, 2 inquiries, 1 pending KYC) |
| "Listing review" tab | Two `pending_review` listings with Approve/Reject actions |
| Click "Approve and publish" on "Duplex in Summit with Roof Terrace" | Toast "Approve and publish"; item moved to PUBLISHED; queue count 2 → 1; `GET /api/properties/p-10` returned `published`; reverted to `pending_review` afterwards |
| Restart dev server, `/login` → Administrator → Sign In | Landed on `/dashboard/workspace`; heading "Welcome back, Admin User" (new default post-login path) |
| Public home `/` | Title "EthioEstate | Ethiopia's Real Estate Marketplace", H1 "Premium Properties Across Ethiopia" (rendered normally) |
| Error console | No application errors during the flows above (React DevTools info and a Next.js smooth-scroll warning only) |

Screenshot: `/tmp/v0-workspace/browser/screenshots/dashboard-moderation.png` (session artifact).

---

## 6. Known limitations of the earlier verification (pre-Neon)

- No automated assertions; the same cases should be captured as API integration tests.
- That session ran on the in-memory store, which reset on server restart.
- Not exercised in that session: contracts API flow, offers API, favorites API, inquiry/appointment
  creation via the UI (creation paths were reviewed statically), static portal pages, mobile.
- The static marketing/portal pages were not re-verified page by page.

---

## 7. Current build — scope cleanup and mobile shells (26 Dec 2026, Neon Postgres)

| Check | Command / action | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **Pass** (0 errors) |
| Database tables | `information_schema.tables` query | 17 tables remain: users, sessions, properties, projects, units, inquiries, appointments, notifications, kyc_submissions, audit_logs, offers, leads, agent_applications, agent_assignments, collaborations, leases, favorites* — `maintenance_requests` and `maintenance_events` **dropped** |
| Removed pages | `GET /tenant/maintenance`, `/tenant/maintenance/new`, `/admin/maintenance` | **404** |
| Removed API | `GET /api/maintenance` | **404** |
| Public pages | `GET /`, `/mobile`, `/mobile/tenant` | **200**, no "maintenance" text rendered |
| Guards | `GET /tenant`, `/admin` without cookie | **307** redirect to `/login?next=…` |
| Admin login + portals | login `admin@demo.com`, then `/admin`, `/tenant`, `/owner/intelligence`, `/admin/rentals`, `/admin/settings` | **200** each, **0** "maintenance" mentions in the HTML |
| Mobile tenant showcase | `GET /mobile/tenant` | Renders "Rent Payments" frame; maintenance frames removed |
| Repo scan | `grep -rni maintenance` across `src`, `scripts`, `*.md` | No matches outside this report and the scope note in `PROJECT_STATUS.md` |

*Table list read from the live database after the drop; `favorites` is created by the store on first use.

Not re-run in this pass: production `next build` (no build/config changes beyond page deletions;
run it before deploying).

---

## 8. Known limitations of the current verification

- No automated assertions or CI; every table above is manual evidence.
- Native Android/iOS builds (Gradle / Xcode) cannot run in the sandbox; only the web app and the
  Capacitor project configuration were verified — see `documentation/MOBILE_APPS.md`.
- Remaining static portal pages and the contracts/offers/favorites APIs were not re-exercised.

---

## 9. Recommended next test work

1. ~~API integration tests (Vitest + fetch) covering the auth, RBAC and lifecycle cases in §2–4.~~
   Unit tests and the API smoke suite are now in place (§10); converting the smoke suite into a
   committed DB-backed integration test is the next step.
2. Playwright happy paths: register → KYC → listing submit → admin approve → public visibility;
   search → inquiry → viewing → offer; tenant lease and rent payment screens.
3. ~~Add `pnpm test` and a CI workflow that runs typecheck + tests + build.~~ Done (§10).

---

## 10. Phase-completion pass (26 Dec 2026, Neon Postgres + S3 storage)

### 10.1 Static and automated checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | **Pass** (0 errors) |
| Unit tests | `pnpm test` (Vitest) | **Pass** — 4 files, **25/25** tests (TOTP RFC vector, audit chain + key-order canonicalisation, fingerprints/distance, rate limiter, commission rounding, rent schedule, agent score, valuation/yield) |
| CI workflow | `.github/workflows/ci.yml` | Runs `pnpm typecheck`, `pnpm test`, `pnpm build` on push/PR |
| Schema | `pnpm db:migrate` | **Pass** — 36 tables created/updated idempotently |
| Demo data | `pnpm db:seed:modules` | **Pass** — lease + 13 instalments, availability/check-in, referral, wallets, split, subscription, boost, credits, badges, reviews, conversation, reservation |

### 10.2 End-to-end API smoke suite — 36/36 pass

Executed against the running dev server (`http://localhost:3000`):

- **Auth/security:** admin login; register temp user; forgot → dev reset link; reset password;
  old password rejected (401); new password accepted; MFA enrol → verify (8 recovery codes) →
  login returns `mfaRequired` → login with TOTP succeeds → wrong code rejected (401) → MFA disable;
  audit chain `valid: true`.
- **Uploads:** PNG upload (201) → GET returns `image/png`; text/plain upload rejected (400).
- **Buyer:** lease with payments; tenant payment list; pay next instalment (status `paid`);
  conversations + thread; send masked message; submit review → admin publishes.
- **Agent:** set availability; GPS check-in; dispatch plan; create referral; record referral click;
  wallet; performance score.
- **Admin/finance:** commission split created (entries sum exactly to 250,000); settle → settled;
  second settle rejected (409).
- **Payments:** intent returns 503 `blocked` without credentials; webhook refused (503) for
  unconfigured provider.

### 10.3 Page route checks (HTTP + error markers)

All returned **200** with no error boundary output:

- Admin: `/admin/rentals`, `/admin/commissions`, `/admin/subscriptions`, `/admin/reports`,
  `/admin/payments`, `/admin/reviews`, `/admin/messages`.
- Agent: `/agent/availability`, `/agent/dispatch`, `/agent/finance/{leases,payments,commissions,reservations,referrals}`,
  `/agent/credits`, `/agent/subscription`, `/agent/reports`, `/agent/messages`.
- Tenant/customer: `/tenant/{lease,payments,market-intelligence,messages}`,
  `/customer/{reservations,reviews}`, `/messages`.
- Owner: `/owner/intelligence`, `/owner/messages`, `/owner/finance/leases`.
- Public: `/forgot-password`, `/reset-password?token=abc`, `/offline`.

### 10.4 Browser verification (agent-browser, Chromium, 966×636, light)

| Flow | Result |
| --- | --- |
| Buyer demo login → `/tenant/lease` | Live lease card (Bole Apartment · Unit 302), Ethiopian + Gregorian dates, 9/13 instalments progress; screenshot `tenant-lease.png` |
| `/tenant/payments` | Paid ETB 350,000 · Outstanding ETB 140,000 · 13 instalments; screenshot `tenant-payments.png` |
| `/messages` | Masked conversation thread rendered ("Buyer #… with Owner #…"), seeded + smoke messages; screenshot `messages.png` |
| Admin cookie session → `/admin/rentals` | Live lease stats + schedule; screenshot `admin-rentals.png` |
| `/admin/payments` | Four provider cards "awaiting credentials" with missing env names; screenshot `admin-payments.png` |
| Page errors | None reported by `agent-browser errors` |

### 10.5 Defects found and fixed during verification

| Defect | Fix |
| --- | --- |
| Audit chain verification failed on the first hashed row because Postgres `jsonb` reorders object keys | `auditHash` now canonicalises JSON (recursively sorted keys); `pnpm db:rechain-audit` recomputed 54 rows; chain verified `valid: true`, and live inserts continue the chain |
| Commission split API returned `entries: []` although rows were inserted | Missing `.returning()` on the entry inserts; now awaited per entry; response sums to the exact gross |
| Masked chat aliases showed fragments of user ids (`#UYER`) | Aliases now use a SHA-256 prefix (`Buyer #A3F9`) |

### 10.6 Known limitations of this pass

- Payment gateways remain **blocked** on merchant credentials — verified only that the intent is
  recorded as `blocked` and webhooks are refused when unconfigured.
- Native Android/iOS builds were not run (no Android Studio/Xcode in sandbox).
- Service worker offline caching and the production CSP report are only active in a production
  build; verified by configuration and code review, not by a deployed run.
- `pnpm build` was run in CI configuration; locally the dev server is used for preview. Run
  `pnpm build` before deploying.

---

## 11. Phase 1 completion pass (26 Dec 2026)

Scope: enforcing nonce-based CSP, listing media uploads (photos, 360° panoramas, video
walkthroughs), and bilingual EN/AM coverage of the public marketing and discovery pages.

### 11.1 Static and automated checks

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `pnpm typecheck` | **Pass** (0 errors) |
| Unit tests | `pnpm test` (Vitest) | **Pass** — 7 files, **43/43** tests. New: `tests/property-media.test.ts` (5 — media parsing, panorama/video validation, payload limits) and `tests/locales.test.ts` (3 — EN/AM key parity, no empty values, identical `{{placeholder}}` sets) |
| Production build | `pnpm build` | **Pass** — middleware compiled (34.4 kB); route table unchanged |
| Locale parity | `tests/locales.test.ts` | 556 EN keys / 556 AM keys, 0 missing |

### 11.2 Enforcing CSP verification (production build)

Started `next start` against the production build with the project env file and inspected
responses with `curl` and Chromium (`agent-browser`):

| Check | Result |
| --- | --- |
| `Content-Security-Policy` on `/` | Enforcing header: `default-src 'self'; script-src 'self' 'nonce-…' 'strict-dynamic'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' blob: https:; font-src 'self' data:; connect-src 'self' https: wss:; worker-src 'self' blob:; frame-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'` |
| `unsafe-eval` / `unsafe-inline` in `script-src` (production) | **Absent** (dev-only `'unsafe-eval'` + `ws:` are scoped to `NODE_ENV=development`) |
| Script nonces vs header nonce on `/` | All 17 `<script>` tags carry the same nonce as the header; the inline theme script is nonce-tagged |
| Routes with `generateStaticParams` (`/agencies/abyssinia-realty`, `/agents/mekdes-tesfaye`, `/developers/ethiobuild-developments`) | `200`, response header nonce == body nonce (rendered dynamically with the request nonce) |
| Chromium on `/` (prod) | Hydrated, language toggle works repeatedly, **0 CSP violations**, no console errors |
| Chromium on `/search` and `/properties/3-bedroom-apartment-bole` (prod) | Map (MapLibre, blob workers) loads; 360° Tour and Video Tour tabs switch; 0 CSP violations |

### 11.3 Listing media upload API checks (live storage + Neon)

| Check | Result |
| --- | --- |
| `POST /api/uploads` panorama (`category=tour`, JPEG) | `201` → `{upload:{key:"uploads/u-owner/…jpg", url:"/api/uploads/uploads/u-owner/…jpg"}}` |
| `POST /api/uploads` video (`category=video`, MP4) | `201`, stored as `video/mp4` |
| `POST /api/uploads` `category=video` with JPEG | `400` `{"error":"Choose an MP4 or WebM video file for video uploads."}` |
| `POST /api/uploads` `text/plain` | `400` `{"error":"Only JPEG, PNG, WebP images, PDF documents and MP4/WebM videos are accepted."}` |
| `POST /api/uploads` without session | `401` `{"error":"Unauthorized"}` |
| `GET /api/uploads/<video>` | `200`, `Accept-Ranges: bytes`, `Content-Disposition: inline`, `Content-Type: video/mp4` |
| `GET /api/uploads/<video>` with `Range: bytes=0-1023` | `206`, `Content-Range: bytes 0-1023/16762`, `Content-Length: 1024` |
| `POST /api/properties` with `media.panoramas` + `media.video` | `201`; stored `pano: 1`, video URL saved |
| Admin publish → `GET /properties/<slug>` in Chromium | **360° Tour** tab lists the uploaded scene ("Living room"); **Video Tour** tab shows the poster, `720p`, `0:02`, `0.02 MB` |
| `DELETE /api/properties/<id>` cleanup | `200`, both temporary verification listings removed |

### 11.4 Dashboard listing form (browser, Chromium 1366×900)

- Owner demo login → `/dashboard/workspace` → **Listings** → **Add a listing** shows the media
  manager: **Upload photos**, image-URL fallback, **Upload panorama**, **Upload poster**,
  **Upload video**, with cover badge, scene list and video preview.
- Uploaded photo, panorama, poster and video (dispatched through the real file inputs, in
  parallel) → cover thumbnail, "living-room" scene and **Video ready to publish** state, no
  validation errors. Saving the form created a listing with `images: 1`, `panoramas: 1`, video
  stored (verified through `GET /api/properties?mine=1`), then deleted.

### 11.5 Bilingual checks

- `ee_lang=am` cookie → SSR returns `lang="am"` with Amharic hero/headings; `/projects`, `/map`,
  `/agents`, `/agencies`, `/developers`, `/search` all 200 with Amharic copy.
- Chromium: EN↔አማ toggle in the header switches rendered text, sets `document.documentElement.lang`,
  and the choice survives reload and navigation (cookie + `localStorage`).
- Amharic renders with Noto Sans Ethiopic at body sizes (no missing-glyph boxes) after adding
  `--font-ethiopic` to the Tailwind `sans`/`display` fallback stacks.

### 11.6 Defects found and fixed during verification

| Defect | Fix |
| --- | --- |
| Inline theme script triggered a hydration mismatch because browsers clear the `nonce` content attribute after applying CSP | Added `suppressHydrationWarning` to the nonce-tagged script (dev overlay clean) |
| Amharic text fell back to missing glyphs at body sizes because `font-sans` overrode the body Ethiopic fallback | Added `var(--font-ethiopic)` to Tailwind `sans`/`display`/`amharic` stacks |
| Uploading a poster and a video concurrently could drop one of them (stale state closures) | Video draft now merges through a ref (`draftRef`) before committing |
| Clearing the file input immediately after `change` invalidated the `File` before `fetch` read it (in browsers that release the blob on reset) | Input is reset only after the upload completes |

### 11.7 Notes and limitations of this pass

- Nonces are set per request in `src/middleware.ts`; root layout reads `headers()`/cookies, so
  documents are dynamically rendered (no edge-cached HTML). If middleware is stripped by a proxy
  the nonce would be missing and hydration would break — keep it in the request path.
- `agent-browser upload` cannot pass host `/tmp` files into the browser process (`NotFoundError`);
  UI upload verification therefore used in-memory `File` objects dispatched to the real inputs.
  The API path was verified with real JPEG/MP4 files via `curl`.
- Test media objects remain in the S3 bucket under `uploads/u-owner/`; the two temporary listings
  were deleted from the database.
- Long-form detail pages (`/properties/[id]`, `/projects/[slug]`, agency/developer/agent
  profiles) still contain curated English fixture copy; translating them is a follow-up.

---

## 12. Contract persistence pass (26 Dec 2026, Neon Postgres)

Scope: moving e-contracts from the in-memory `globalThis` store into Postgres, drafting contracts
from converted reservations, scoping contract pages to real sessions, and hardening one-time-code
delivery.

### 12.1 Static and automated checks

| Check | Command | Result |
| --- | --- | --- |
| Migration | `pnpm db:migrate` | **Pass** — "migrate complete — 39 tables" (adds `contracts`, `contract_events`). |
| TypeScript | `pnpm typecheck` | **Pass** (0 errors). |
| Unit tests | `pnpm test` | **Pass** — 8 files, 50 tests (new `tests/contracts.test.ts`: commission sums, deposit credit, phone masking). |

### 12.2 End-to-end API flow (curl, buyer session, live Neon)

| Step | Expected | Observed |
| --- | --- | --- |
| `PATCH /api/reservations/res-… {action:"convert"}` (held unit reservation) | 200 + contract id | **200**, `REA-SALE-2026-5069`; reservation → `converted` |
| Repeat `convert` | Same contract, no duplicate | **200**, same id (single row in `contracts`) |
| `GET /api/contracts` | Draft terms | Title "Sheba Heights Residences — Unit B-B-0202", location "Addis Ababa, Bole", price 29,010,000, deposit 50,000, due 28,960,000, seller Yohannes Bekele, commission 97/0/1/2, 3 documents, 1 event; `ownerId`/`listingAgentId` absent from list rows |
| `POST action:"review"` | `signature` | **200**, status `signature`, 2 events |
| Repeat `review` | 409 | **409** "This contract has already moved past review." |
| `POST action:"otp"` | Masked phone + demo code (dev) | **200**, `phoneMasked: "+25191 •• ••• 67"`, 6-digit code, 5-minute expiry |
| `sign` with wrong code | 400 | **400** "The one-time code is incorrect." |
| `sign` with another person's name | 400 | **400** "The signer name must match the buyer named on the contract." |
| `sign` via OTP with the issued code | `payment` + 24 h window | **200**, signature `{method:"otp"}`, `paymentDueAt` set |
| `pay {method:"Cash"}` | 400 | **400** "Choose one of the supported payment methods." |
| `pay {method:"Telebirr"}` | `completed` + reference | **200**, `{method:"Telebirr", amountEtb: 28960000, reference:"EE-…"}`, 4 timeline events |
| Repeat `pay` | 409 | **409** "This contract is not awaiting payment." |
| `GET /api/contracts/[id]/document?doc=terms` | PDF | **200** `application/pdf` (2,752 bytes) |

### 12.3 Draft from a property reservation (second path)

A reservation created on a published property (`p-modern-apartment-gerji`, deposit 500,000) was
converted from the **reservations page UI** (Convert button): message "Reservation converted.
Contract REA-SALE-2026-4396 is ready to review." with a working "Review contract" link. The
contract resolved property terms (title, "Addis Ababa, Gerji", 3 bed / 2 bath / 190 m², listing
image, seller Meron Tadesse), price 24,500,000, due 24,000,000, commission 97/0/1/2 (no active
listing-agent assignment).

### 12.4 Authorization boundaries

| Actor | `GET /api/contracts/[id]` | `GET /api/contracts` count | `POST action:"pay"` | Page |
| --- | --- | --- | --- | --- |
| Buyer of record | **200** | 1 | **200** (verified in §12.2 while payable; 409 once completed) | `/contracts` **200**, `/contracts/[id]` **200** |
| Seller (project developer) | **200** | 1 | **403** | `/contracts/[id]` **200** |
| Other owner | **404** | 0 | **403** | `/contracts/[id]` **404** |
| Agent not of record | **404** | 0 | **403** | — |
| Admin | **200** | 1 | **403** | `/admin/contracts` **200** (lists both contracts) |
| Unauthenticated | **401** | — | — | `/contracts` **307 → /login?next=%2Fcontracts** |
| Buyer on `/admin/contracts` | — | — | — | **307 → /dashboard** |

### 12.5 Browser verification (agent-browser, Chromium, 1280×800, dark)

- `/contracts` (buyer): both live contracts render with property image, id, location, status pill
  ("Awaiting review", "Completed"), amount due/paid and completion date in both calendars.
- `/contracts/REA-SALE-2026-5069`: completed flow shows summary (price, deposit, amount to pay),
  OTP-signed signature, "Payment Received" badge, Telebirr reference, disabled payment step.
- `/customer/reservations`: Convert click returns the contract id and shows the "Review contract"
  link in the result strip; rows update to `Converted`.
- `/admin/contracts` (admin session): live metrics (active 1, completed 1, awaiting signature 0,
  payment pending 0) and both contracts with buyer/seller names; non-buyers see "View contract".
- No client console errors were observed on the visited pages.

### 12.6 Notes and limitations of this pass

- Dev/preview keeps the labelled in-app demo hand-off for one-time codes. Production refuses to
  issue codes (`503`) because no SMS/email provider is configured; that branch was verified by
  inspection only (the dev server runs with `NODE_ENV=development`). Drawn-signature signing is
  unaffected and remains the production path until a provider is connected.
- The OTP rate limit (5 requests / 10 minutes per user) uses the existing in-memory limiter
  (single-instance only; see PROJECT_STATUS §6).
- Demo data now holds `REA-SALE-2026-5069` (completed, from the seeded unit reservation) and
  `REA-SALE-2026-4396` (awaiting review, from a property reservation created during this pass) for
  `buyer@demo.com`.

## 13. Masked calls & live co-touring pass (26 Dec 2026, Neon Postgres)

Scope: completing the "Masked in-app chat/calls, live video co-touring" requirement with
browser-to-browser WebRTC calls inside masked conversations (server-relayed signalling only).

### 13.1 Static and automated checks

| Check | Command | Result |
| --- | --- | --- |
| Migration | `pnpm db:migrate` | **Pass** — "migrate complete — 40 tables" (adds `call_sessions` + 3 indexes). |
| TypeScript | `pnpm typecheck` | **Pass** (0 errors). |
| Unit tests | `pnpm test` | **Pass** — 9 files, 63 tests (new `tests/calls.test.ts`: 13 tests for kinds/statuses, ring + stale-active expiry, SDP/candidate sanitisers incl. CRLF re-termination, duration helpers). |

### 13.2 Calls API smoke (`node scripts/smoke-calls.mjs`, dev server on Neon)

30/30 checks pass: conversation created → invalid kind 400 → start call 201 ringing → caller sees
masked peer alias (no email) → second call in the same conversation 409 → callee sees incoming
ringing call without contact details → third user (admin) gets 404 → callee cannot offer (403) →
caller offer accepted and sanitised to `type`+`sdp` (unknown fields dropped, trailing CRLF
restored) → mismatched offer type 400 → caller cannot answer/decline (403) → empty candidate 400
→ callee answer activates the call with `acceptedAt` → both sides post candidates → caller sees
callee candidate + answer, callee sees caller candidate + offer → ended call: `end` 200 "Ended",
idempotent repeat, candidate on ended call 409 → fresh call: caller cannot decline (403), callee
decline 200 → history lists calls with masked aliases only.

### 13.3 Browser verification (two isolated Chromium sessions, 1280×800, dev server)

Camera/microphone were stubbed with a canvas `captureStream` + WebAudio destination (the sandbox
has no real media devices); signalling, peer connections and media flow are the real
implementations.

| Step | Observed |
| --- | --- |
| Buyer `/messages` → **Video co-tour** | Overlay opens on the `Call API smoke` thread: "Ringing — waiting for an answer…", masked peer `Member #69DA`, local preview track published, offer PATCHed. |
| Agent `/agent/messages` (within one poll) | Incoming banner: "Buyer #9691 is inviting you to a live video co-tour · Contact details stay hidden" with Decline/Accept. |
| Agent **Accept** | Both overlays flip to **Live** (`Live · 0:05`, timer advancing); each side renders two `<video>` elements playing (480×360, `currentTime` advancing, `paused: false`) — remote stream + local PiP. Mute button `aria-pressed` flips to `true` and disables the audio track. |
| Buyer **End call** | Buyer overlay closes immediately; agent's overlay shows "Ended" within one poll and offers **Close**; `call_sessions` row is `ended`/`Ended`. |
| Caller cancel / reload | Cancelling while ringing sets `ended`/"Cancelled"; an unanswered ring expires to `missed`/"No answer" after 45 s; unmounting the overlay (route change) or closing the tab sends `end` so no orphaned active call remains. |
| `/customer/cotour` and `/agency/cotour` | Live panels: conversation list with **Co-tour** / **Voice**, recent calls as Outgoing/Incoming with duration (`0:07`, `0:41`) and status (Ended/Missed/Declined), how-it-works notes; no console errors. |
| Phase 3 re-check | `/tenant/market-intelligence` (buyer) and `/owner/intelligence` (owner) render the live sub-city price/m² + gross-yield table and valuation panel from `/api/valuation`. |

### 13.4 Defect found and fixed during this pass

- Requesting a video call initially failed with `OperationError … Invalid SDP line` on the callee:
  the SDP sanitiser trimmed the description, removing the terminating CRLF that Chromium's SDP
  parser requires. `sanitizeSessionDescription` now re-terminates the description, the unit test
  and smoke assertion cover it, and the live call completed on the next run.

### 13.5 Notes and limitations of this pass

- The sandbox has no camera/microphone hardware, so media was supplied by a synthetic stream;
  device-permission denial (`NotAllowedError`) was verified by code path review only (the overlay
  shows "Camera and microphone access was blocked…" and a caller ends the call it could not set
  up).
- The in-memory rate limits (20 call starts / 5 min, 600 signals / 10 min) are per instance, like
  the existing limiters.
- Public STUN is used for NAT traversal; add a TURN service to `ICE_SERVERS` in
  `src/components/live/call-panel.tsx` for restrictive networks (tracked in PROJECT_STATUS §6).

### 13.6 Mobile pass (26 Dec 2026, agent-browser, dark theme)

Viewports: 390×844 portrait, 320×568 (narrow phone), 844×390 landscape. Pages checked as buyer
(`/customer/cotour`, `/messages`) and agent (`/agency/cotour`, `/agency/messages`); overlay states
checked: device-missing error, ringing with synthetic camera, ended, voice and video.

| Step | Observed |
| --- | --- |
| Call pages (portrait + narrow) | No horizontal overflow (`scrollWidth === clientWidth` at 390 and 320); conversation rows with **Co-tour** / **Voice** wrap cleanly; recent-calls rows fit. |
| Error state overlay (no devices) | Alias, status, badge and **Close** visible at 390×844 and 320×568; sandbox has no camera so this is the real permission/error path. |
| Ringing overlay (synthetic camera, buyer + agent side) | Self-view thumbnail, status copy, Mute / camera / **End call** all visible; header badge no longer wraps at 320px. |
| Landscape overlay (844×390) | Previously the card was 473px tall in a 390px viewport — header and **End call** were clipped. Now the card fits (top 24 → bottom 366) and the media area shrinks instead of pushing the controls off-screen. |
| Agency `/agency/messages` after ending the call | Overlay closes on **End call**; the "Calling … is in progress" banner clears on the next poll once `/api/calls?active=1` returns empty. |

Defects found and fixed on the call pages in mobile view:

- `CallOverlay` (`src/components/live/call-panel.tsx`): the overlay is now a scroll-safe flex
  container with `max-h-full` card and a `flex-grow/shrink` media area `basis-[300px]`
  (`sm:basis-[420px]`, `min-h-[180px]`) so header and footer (End call) stay inside short
  viewports; self-view PiP is smaller (`h-20 w-16`, `sm:h-28 sm:w-20`) and the placeholder copy
  reserves right padding while it is visible; the "Masked video/voice" badge no longer wraps.
- `CotourPanel` (`src/components/live/cotour-panel.tsx`): recent-call meta line wraps instead of
  truncating, so the call duration (e.g. `0:41`) is no longer hidden on phones.

Re-ran after the fixes: `pnpm typecheck` (0 errors) and `pnpm test` (9 files, 63 tests pass).

---

## 14. Chapa hosted checkout pass (26 Dec 2026, Neon Postgres)

Implemented the live Chapa checkout redirect that Phase 2 left open: `src/lib/chapa.ts`
(initialize + verify, dependency-free), `src/lib/app-origin.ts` (public origin from proxy
headers), payment-store changes (`createPaymentIntent` returns `checkoutUrl`; `syncChapaPayment`
verifies before marking paid; `wallet_topup` intents credit the wallet in the `paid`
transaction), routes `/api/payments/[reference]`, `/api/payments/chapa/callback`,
`/api/wallet/topup`, `/payments/return` page, wallet top-up panel and admin panel updates
(`checkout live` badge, purpose column). Schema: `payment_intents.purpose` (migration applied,
41 tables).

### 14.1 Static and automated checks

| Check | Result |
| --- | --- |
| `pnpm typecheck` | 0 errors |
| `pnpm exec vitest run` | **12 files, 94 tests pass** — 15 new in `tests/chapa.test.ts` (payload shape, bearer key, gateway message surfacing, non-chapa checkout URL rejected, network failure, verify matching/mismatch/failed/pending, live key vs test payment mismatch, unpaid 400 → pending, origin resolution from proxy headers) |
| `pnpm db:migrate` | Applied; 41 tables, `payment_intents.purpose` present |
| `pnpm build` | Production build succeeds; `/payments/return` is dynamic (ƒ) |

### 14.2 API behaviour against the live gateway (dev server, buyer session)

| Probe | Result |
| --- | --- |
| `GET /api/payments` (buyer) | Providers list includes `checkoutReady`; Chapa `configured:false, checkoutReady:false` (no key yet) |
| `POST /api/wallet/topup {amountEtb:5}` | 400 "Enter a whole amount between 10 and 500,000 ETB." |
| `POST /api/wallet/topup {amountEtb:100}` (no Chapa key) | **503** `blocked`, "Chapa checkout is not connected yet — missing CHAPA_SECRET_KEY." (fail-closed) |
| `POST /api/payments` bad reference (`bad ref!`) | 400 reference-format error |
| `POST /api/payments {provider:"chapa", reference:"cli-test-1"}` | **503** blocked, same missing-key message |
| `createPaymentIntent` with a throwaway `CHASECK_TEST-…` key | Intent row created → real `POST https://api.chapa.co/v1/transaction/initialize` reached (HTTP 401 "Invalid API Key…") → surfaced as `PaymentCheckoutError` with Chapa's message, intent stored as `failed` with `checkoutError`; probe rows and probe audit entry removed afterwards |
| `GET /api/payments/<own intent>` / other user's / unknown / no session | 200 / **404** / 404 / **401** |
| `GET /payments/return?reference=…` without session | **307** → `/login?next=%2Fpayments%2Freturn%3Freference%3D…` |

### 14.3 Browser verification (`agent-browser`, 710×538, dark for portal pages)

| Page | Observed |
| --- | --- |
| `/customer/transactions` (buyer) | New "Add funds with Chapa" panel renders in the portal card style; with no key it shows the honest "Chapa checkout is not connected yet" state, balance/stat tiles unchanged. |
| `/payments/return?reference=smoke-pay-…` (buyer, blocked intent) | "Payment unavailable — the payment gateway is not connected yet… Nothing was charged.", reference line, "Back to wallet" in the AuthShell card. |
| `/admin/payments` (admin) | Updated copy (verify-before-paid, HMAC webhooks), Purpose column showing "General", gateway badges "0/4 set" unchanged. |

### 14.4 Notes and limitations of this pass

- No real Chapa merchant secret key is configured in this project, so a successful redirect and
  paid transition against Chapa's sandbox were not run end to end. The request to Chapa's live
  initialize endpoint was verified (401 path), and success/failure handling is covered by unit
  tests with mocked gateway responses plus the live 401 probe.
- Chapa's server callback and webhook need a public HTTPS origin; in local dev only the return
  page poll (`GET /api/payments/[reference]`) reconciles the payment, which is sufficient because
  the return page verifies with Chapa directly.
- The dev server was restarted after `pnpm build` (the build replaces `.next`), as noted in
  AGENTS.md.

---

## 15. Final proposal audit (31 December 2026)

`node scripts/final-audit.mjs` ran against `http://127.0.0.1:3000` with local Postgres 16.
Full log: `documentation/FINAL_AUDIT_2026-12-31.log`.

| Check | Result |
| --- | --- |
| Final audit script | **PASS=118 FAIL=0**, exit 0 |
| TypeScript (`tsc --noEmit`) | exit 0 |
| Vitest | 15 files / 109 tests pass |
| Audit chain after the run | `valid: true`, 319 rows checked |
| Android debug APK | Exists at `android/app/build/outputs/apk/debug/app-debug.apk` |

What the audit covered: RBAC denials, payment fail-closed checks and no secret leak,
audit chain, MFA round trip, property create → moderate → publish, hybrid agent application
and assignment, collaboration, KYC, projects/units, referrals, reservations → contract,
leases and rent payments, subscriptions, boosts, credits, badges, dispatch and timed
escalation, cron, valuation, rental yield, masked chat, calls, health, and all role pages
(buyer 13, owner 17, agent 20, admin 24) plus public pages.

Fixes made during this pass:

- `createAudit` now assigns the next `seq` inside the advisory lock. Before this, new rows had
  a null `seq`, so the chain could break after the next append. `rechain-audit.ts` orders null
  rows last. 204 rows were re-chained, then verified valid.
- `decideAgentApplication` stored the listing slug as `agent_assignments.property_id`; it now
  stores the listing id, matching the contract and listing checks.
- `scripts/final-audit.mjs` page lists were corrected: removed `/admin/users` and `/properties`
  (no such pages; the real routes are `/admin/customers`, `/api/admin/users` and `/search`).

Not covered by this audit: real gateway checkout, real SMS/email delivery, signed store
builds, production deployment.

---

## 16. Milestone-based commission payouts (31 December 2026)

| Check | Result |
| --- | --- |
| `pnpm db:migrate` | Applied; 47 tables; `commission_entries.paid_etb` present |
| `tsc --noEmit` | exit 0 |
| Vitest | 15 files / 112 tests pass (3 new tests for `milestoneReleaseTarget`) |
| Live DB test, project `pr-1` (6 milestones) | 2/6 → ETB 333,333 released; 3/6 → 500,000; 6/6 → 1,000,000, split settled, wallet credited 1,000,000 |
| Test data cleanup | Split, entries, test contract, wallet transaction and audit rows removed; milestone statuses and wallet balance restored; audit chain valid (319 rows) |

Behavior: off-plan/project sale contracts pay the four commission parties in tranches as
construction milestones complete. The final milestone releases the remaining balance. Deals
not tied to a project settle in one payout. Repeat calls never pay twice.

---

## 17. Final independent proposal compliance audit (31 December 2026)

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `tsc --noEmit` | Exit 0 |
| Unit tests | `vitest run` | 16 files / 117 tests pass |
| Production build | `next build` | Exit 0 |
| Commission engine audit | `node scripts/commission-audit.mjs http://127.0.0.1:3100` | **66/66 pass** |
| Full proposal audit | `node scripts/final-audit.mjs http://127.0.0.1:3200` (dev, OTP demo) | **121/121 pass**, exit 0 |
| Offline / low-bandwidth | `scripts/low-bandwidth-check.mjs` | 9/9 pass |
| Amharic portal chrome | HTTP with `ee_lang=am` | Amharic sidebar, role, promo and offline page rendered |

Commission engine checks proved: percentage totals 100; exact largest-remainder split; platform
share credited to the admin wallet; four-party manual split credits all four wallets; milestone
tranches partial then settled; 12 simultaneous milestone updates pay the target once; release
capped by received funds; milestone reversal clawback; rollback on insufficient wallet balance
(409, milestone unchanged); admin refund/cancel reversal; non-admin 403; re-settle 409; payout
request reserved pending and admin paid/rejected separation; blocked gateway payment does not
credit a wallet; audit chain valid after the run.

Full audit log: `documentation/FINAL_AUDIT_2026-12-31.log`.
Exact completion counts: `documentation/PROPOSAL_COMPLIANCE_MATRIX.md`.
Readiness decision: `documentation/PRODUCTION_READINESS_REPORT.md` — not ready for production until
external credentials, store builds and client UAT/sign-off close.
