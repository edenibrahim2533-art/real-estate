# EthioEstate — API Documentation

Base URL: `/api`. All endpoints accept and return JSON unless noted. Authentication uses the
HttpOnly `ee_session` cookie (set by login) or `Authorization: Bearer <session-token>`.
Errors are `{ "error": string }` with `400` validation, `401` unauthenticated, `403` forbidden,
`404` not found, `409` conflict, `429` rate-limited (with `Retry-After`), `503` provider blocked.

## Auth & security

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/auth/register` | – | Rate-limited. Body `{firstName,lastName,email,phone?,password,role,referralCode?}`. Roles: buyer/owner/agent/developer. Records referral sign-up. |
| POST | `/auth/login` | – | Rate-limited (10/15 min per IP+email). Returns `{success, token, user}` or `{success:false, mfaRequired:true}` when MFA is on. With MFA send `mfaCode` (TOTP or recovery code). |
| POST | `/auth/logout` | session | Revokes the current session. |
| GET | `/auth/me` | session | Current public user. |
| GET/POST | `/auth/mfa` | session | `GET` status; `POST` start enrolment → `{secret, otpauthUrl}`. |
| PUT | `/auth/mfa` | session | Body `{code}` confirms enrolment → `{recoveryCodes[]}`. |
| DELETE | `/auth/mfa` | session | Body `{code}` (TOTP or recovery) disables MFA. |
| POST | `/auth/password/forgot` | – | Rate-limited (5/15 min). Always generic message; returns `devResetUrl` outside production. |
| GET | `/auth/password/reset?token=` | – | `{valid:boolean}`. |
| POST | `/auth/password/reset` | – | Body `{token, password}` (min 8 chars). Revokes sessions. |
| GET | `/audit` | admin | `{logs, chain:{valid,checked,brokenAtId}}`. |
| POST | `/uploads` | session | Multipart `file` (+ optional `category` ∈ `listing`, `tour`, `video`, `kyc`, `contract`, `avatar`). JPEG/PNG/WebP ≤5 MB, PDF ≤10 MB, MP4/WebM video ≤60 MB (`video` category accepts video MIME only). Returns 201 `{upload:{key,url,size,contentType}}`. |
| GET | `/uploads/<key>` | – | Streams the stored object inline with `Accept-Ranges: bytes`; honors `Range` headers with `206 Partial Content` + `Content-Range` (video seeking). |

## Catalogue, listings, projects

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST | `/properties` | public / session | Public lists published rows; `mine=1`, `status=all` gated to owner/agent/admin. Filters: `q, location, minPrice, maxPrice, minBedrooms, propertyType, purpose, featured, cartaVerified, sortBy, sortDir, limit`. `POST` accepts `images[]` (≥1, ≤20) and an optional `media` object (`panoramas[]`, `video{poster, durationSeconds, qualities[]}`, `floorPlans[]`, `model{width, depth, rooms[]}`) validated by `parseMediaInput`. |
| GET/PATCH/DELETE | `/properties/[id]` | scoped | Field allowlist; status/featured/carta changes are moderator-only. Content edits return listing to `pending_review`. |
| POST | `/properties/[id]/proof-of-life` | owner/agent | Refreshes `lastVerifiedAt`, sets `proofOfLifeDueAt` +90 days. |
| GET/POST | `/projects` | public / developer | Off-plan projects. |
| GET/PATCH/DELETE | `/projects/[id]` | scoped | Owning developer or admin. |
| GET/POST | `/projects/[id]/units` | public / developer | Unit inventory. |
| PATCH | `/units/[id]` | scoped | `action: hold | reserve | release | sell` or field patch. |
| GET | `/valuation` | – | `?propertyId=` valuation analysis; otherwise `{summary, yield?}` (optional `annualRent`, `price`). |

## Interactions

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST/PATCH/DELETE | `/favorites` | session | Save/unsave listings. |
| GET/POST | `/inquiries`, `/inquiries/[id]` (PATCH) | scoped | Status changes restricted to agent-of-record/admin; buyer can close own. |
| GET/POST | `/appointments`, `/appointments/[id]` (PATCH) | scoped | Duplicate slots rejected. |
| GET/POST | `/offers` (+ PATCH status) | session/scoped | One submitted offer per user+property. |
| GET/POST/PATCH | `/notifications` | session | List, mark read. |
| GET/POST | `/kyc`, PATCH `/kyc/[id]` | session / admin | One pending submission per user; moderator review only. |
| GET | `/contracts`, `/contracts/[id]` | session | Postgres-backed e-contracts (`src/lib/contract-store.ts`); buyer, owner of record, listing agent and admin only (others 404). List rows omit `ownerId`/`listingAgentId`. |
| POST | `/contracts/[id]` | buyer | `{action}`: `review` (review → signature), `otp` (issues a 6-digit one-time code, 5 requests / 10 min per user; 503 in production when no SMS/email provider is configured), `sign` (drawn `image` or `code`, signer name must match the buyer, consent required → payment with 24 h window), `pay` (`method` ∈ Telebirr/CBE Birr/Bank Transfer/Card, amount from server → completed). Conditional updates return 409 on a stale state. |
| GET | `/contracts/[id]/document?doc=sale-agreement\|title-deed\|terms` | session | Generated PDF (title, parties, price, commission split, audit timeline). |
| GET/POST/PATCH | `/leads`, `/leads/[id]` | scoped | CRM pipeline; owners see own leads, admin all. |

## Rentals

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/leases?status=&include=payments` | session | Admin all; owner own; agent assigned; buyer (tenant) own. |
| POST | `/leases` | owner/agent/admin | Body `{propertyId, propertyTitle, unitLabel, tenantEmail|tenantId, rentEtb, depositEtb, startDate, endDate, noticeDays?, renewalOption?, ownerName?}`. Generates deposit + monthly schedule. |
| GET | `/leases/[id]` | participant/admin | Lease + payments. |
| PATCH | `/leases/[id]` | scoped | `action`: `pay` (tenant/admin) `{method}`; `request_renewal` (tenant); `renew` (owner/agent/admin) `{months?, rentEtb?}`; `status` `{status}` (owner/admin). |
| GET | `/leases/payments` | session | All instalments for the signed-in tenant with property labels. |

## Agent operations & referrals

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/agents/availability` | session | Own availability; `?available=1&area=&lat=&lng=` lists available agents. |
| PUT | `/agents/availability` | agent/admin | `{status: available|busy|offline, areas?, lat?, lng?}`. |
| GET/POST | `/agents/checkins` | agent | GPS check-ins `{lat, lng, accuracyM?, propertyId?, kind?, note?}`; updates last check-in and revives offline status. |
| GET | `/agents/dispatch?propertyId=&fallbackMinutes=` | agent/owner/admin | Ranked candidates + timed fallback note. |
| GET | `/agents/performance` | session | Own score; admin `?all=1` for the league table. |
| GET/POST | `/agents/applications`, PATCH `/agents/applications/[id]` | agent / owner/admin | Hybrid-agent applications. |
| GET/POST | `/agents/assignments`, PATCH `/agents/assignments/[id]` | owner/admin | Explicit owner-approved assignments. |
| GET/POST/PATCH | `/collaborations`, `/collaborations/[id]` | agent | Cross-company collaboration with split percent. |
| GET/POST | `/referrals` | session (create: agent/owner/admin) | List + create referral codes. |
| POST | `/referrals/event` | public | `{code}` click tracking (rate-limited 60/min per IP). |
| GET | `/agents/directory`, `/agents` | session/public | Directory listings. |

## Finance

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST | `/wallet` | session | `{wallet, transactions}`; `POST {amountEtb}` payout (rejects insufficient balance). |
| GET/POST | `/commissions` | session / admin | Admin sees all splits; others see own entries. `POST` `{dealId, propertyTitle, salePriceEtb, commissionPercent (≤25), parties?[{role,name,userId?,percent}]}` (default 30/35/20/15; custom must total 100%). |
| PATCH | `/commissions/[id]` | admin | `{action:"settle"}` credits linked wallets once; repeat returns 409. |
| GET/POST | `/reservations` | session | List (admin all). `POST {unitId|propertyId, amountEtb?, holdHours? (1–168)}` — holds the unit and notifies. |
| PATCH | `/reservations/[id]` | owner/admin | `{action:"convert"|"cancel"|"expire"}`; `convert` drafts the sale contract from the hold (idempotent per reservation) and returns `{reservation, contract:{id}}`; cancel/expire release the unit. |
| GET/POST | `/payments` | session | Providers status (`configured`, `checkoutReady`) + intents (`purpose`, `checkoutUrl`); `POST {provider, reference, amountEtb}` idempotent by reference (3–60 chars, `[A-Za-z0-9._:-]`). Chapa intents initialize a hosted checkout and return `checkoutUrl`. 503 `blocked` when required credentials are missing, 502 when Chapa rejects/fails the checkout, 409 for a previously failed reference. |
| GET | `/payments/[reference]` | owner/admin | One intent; a pending Chapa intent is reconciled against Chapa's verify endpoint before answering. Unknown or other users' references return 404. |
| POST | `/wallet/topup` | session | `{amountEtb}` whole number 10–500,000. Starts a `wallet_topup` Chapa intent (server-generated `wt-…` reference) and returns `{intent}` with `checkoutUrl`; the wallet is credited only after Chapa confirms. 503 blocked, 502 checkout failure, 429 after 10 starts / 10 min. |
| GET | `/payments/chapa/callback` | public (Chapa) | Chapa `callback_url`; reads `trx_ref`/`tx_ref` from the query or JSON body, then calls Chapa verify via `syncChapaPayment`. Always 200 `ok` unless the verify call throws. |
| POST | `/payments/webhook/[provider]` | HMAC | Verifies `x-ee-signature`, `x-chapa-signature` or `chapa-signature` HMAC-SHA256; idempotent state change. Chapa payloads (`data.tx_ref`) trigger the authoritative verify call instead of trusting the body; 503 unconfigured, 401 bad signature. |

## Monetisation, reviews, chat

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET/POST/PATCH | `/subscriptions` | session | Plans + subscriptions; `POST {plan}`, `PATCH {id}` cancels. Admin sees all. |
| GET/POST | `/boosts` | session / owner+ | Tiers + boosts; `POST {propertyId, tier: basic|premium|spotlight, days 1–60}` sets listing featured. |
| GET/POST | `/credits` | session | Balance/ledger/packs; `POST {packId}` buys pack, admin `{userId, delta, reason}` adjusts. |
| GET/POST/DELETE | `/badges` | session / admin | `POST {userId, badge}`, `DELETE ?id=`. |
| GET/POST | `/reviews` | public/session | `?targetType=&targetId=` published + summary; `?mine=1`; admin `?status=pending`. `POST {targetType, targetId, rating 1–5, title?, body 10–2000}`. One review per author+target. |
| PATCH | `/reviews/[id]` | admin | `{decision:"published"|"rejected"}`. |
| GET/POST | `/conversations` | session | List threads; `POST {participantId?|propertyId?, subject?}` creates/reuses a masked thread. |
| GET/POST | `/conversations/[id]` | participant | Messages (marks received as read); `POST {body}` sends + notifies. |
| GET/POST | `/calls` | session | `GET ?active=1` returns live calls, otherwise history with masked aliases. `POST {conversationId, kind:"voice"\|"video"}` rings the other participant (201) and notifies them; 409 if a call is already live in the conversation or the caller is on another call. Rate limit 20 starts / 5 min. |
| GET/PATCH | `/calls/[id]` | caller or callee | Poll the call state. `PATCH {action}`: `offer` (caller only, `{offer:{type:"offer",sdp}}`), `answer` (callee only, activates the call with `acceptedAt`), `candidate` (`{candidate}` from either side, capped at 80 per side), `decline` (callee while ringing), `end` (either side, idempotent). SDP and ICE candidates are sanitised to allowlisted fields; non-participants get 404. Rate limit 600 signals / 10 min. |

## Reporting, cron, mobile

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| GET | `/reports` | admin/agent/owner/developer | JSON summary + pipeline by stage. `?format=csv&dataset=listings|leads|leases` for exports. |
| GET/POST | `/cron/proof-of-life` | CRON_SECRET/admin | Flag stale listings, release expired unit holds, prune sessions. |
| GET | `/cron/maintenance` | CRON_SECRET | 14-day proof-of-life flags, 30-day freshness expiry (`expireStaleListings`), 24h lead auto-fallback (`escalateUnansweredLeads`), lease reminders/overdue, reservation expiry, boost expiry, session pruning. |
| GET | `/mobile/apple-app-site-association`, `/mobile/assetlinks` | – | Deep-link well-known files (also rewritten under `/.well-known/`). |

## Closing-pass additions (26 Dec 2026)

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| PATCH | `/offers/[id]` | offer owner or listing side | `{action}`: `withdraw` (buyer, submitted/countered), `counter` (listing side, submitted; requires `counterAmountEtb` 10,000–100,000,000,000), `accept`/`decline` (listing side on submitted, buyer on countered). Closed offers → 409; wrong side → 403. Notifies the counterparty and writes an audit entry. |
| GET | `/admin/users` | admin | Directory of accounts (`?role=buyer|owner|agent|developer|admin|all`, `?q=`). Never returns password hashes or MFA secrets; includes `mfaEnabled` and role counts. |
| GET/POST | `/projects/[id]/milestones` | GET public; POST project developer or admin | Construction milestones: `{title, description?, status: planned|in_progress|completed, plannedDate?, progressPercent?, sortOrder?}`. |
| PATCH/DELETE | `/projects/[id]/milestones/[milestoneId]` | project developer or admin | Update title/description/status/plannedDate/progressPercent/sortOrder or delete. Completing a milestone sets `completedAt` and 100%. |
| POST | `/leads` (extended) | owner/agent/developer/admin | Accepts optional `agentUserId` (must be an agent account) and `referralCode` for lead attribution. |
| PATCH | `/leads/[id]` (extended) | lead owner or admin | Accepts `agentUserId` (`null` clears) to assign or release a lead; validated to an agent account. |

`GET /api/projects` now returns rows whose `slug` is backfilled (previously `null` for seeded projects), and the public project pages read `projects`, `units`, `project_milestones` and the developer account directly on the server.
