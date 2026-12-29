# EthioEstate — Training Guide

**Audience:** client staff, trainers and role owners.
**Built:** 29 December 2026.
**Companion:** `USER_MANUAL.md` (screen-by-screen reference), `RUN_PROJECT.md` (local setup).

## 1. Training plan

Five sessions of about 45 minutes each. Each session has a short walkthrough, a hands-on task and
a checklist the client signs off.

| # | Session | Roles | Main topics |
| --- | --- | --- | --- |
| 1 | Marketplace basics | All staff | Languages, currency, search, map, listing page, inquiries, saved listings |
| 2 | Owner portal | Owners, developers | KYC, Carta request, listing create/edit/media, agents and approvals, offers, leases |
| 3 | Agent and agency portal | Agents, agencies | Availability, dispatch, check-in, leads, offers, commissions, referrals, subscription and credits |
| 4 | Admin and compliance | Admin, moderators | Moderation, KYC review, users, projects and units, contracts, payments, audit chain, reports |
| 5 | Operations and handover | Operations, IT | Crons, health endpoint, backups, payment credentials, email/SMS setup, smoke tests |

## 2. Demo accounts (local and staging)

Password for all demo accounts: `demo123`.

| Role | Email |
| --- | --- |
| Buyer / tenant | `buyer@demo.com` |
| Owner | `owner@demo.com` |
| Agent | `agent@demo.com` |
| Developer | `developer@demo.com` |
| Admin | `admin@demo.com` |

Change or remove demo accounts before production.

## 3. Session 1 — Marketplace basics

1. Open the home page. Switch language (EN / አማ) and currency (ETB / USD) in the header. Show that
   the choice stays after reload.
2. Open **Search**, apply filters and open a listing. Show the address in Ethiopian format, the
   Ethiopian date, the 360° tour tab, the video tab and the map.
3. Send an inquiry as a guest or buyer. Show the confirmation.
4. Save a listing, then sign in and show that the saved list merges.
5. Open **Map** and move the map.

**Checklist:** language, currency, search, map, listing media, inquiry, saved listing.

## 4. Session 2 — Owner portal

1. Sign in as owner. Open **Owner → Verification** and submit KYC. Show the pending status.
2. Open **Owner → Add property**. Fill the listing form, choose the Ethiopian address (region,
   zone, woreda, kebele, house number), upload photos, a 360° panorama and a video walkthrough.
3. Show that the new listing is `pending review` and is not public yet.
4. Open **Owner → Agents / Approvals**. Approve or reject an independent agent application and
   assign an agent to a property.
5. Open **Owner → Offers**. Accept, decline or counter an offer.
6. Open **Owner → Dispatch** and start a timed viewing offer.
7. Open **Owner → Finance** to show reservations, payments, leases and payouts.

**Checklist:** KYC, listing create with media and address, agent approval, offer answer, dispatch,
finance screens.

## 5. Session 3 — Agent and agency portal

1. Sign in as agent. Set **Availability** areas and send a **GPS check-in**.
2. Open **Dispatch** and accept a viewing offer.
3. Work a lead in **Leads**: change stage, add a note, assign or unassign.
4. Open **Messages**: send a masked message, start a voice or video call, and start a co-tour.
5. Open **Finance**: reservations, leases, commissions, payouts, referrals and reports (CSV export).
6. Open **Subscription** and **Credits** to show boosts, badges and lead credits.

**Checklist:** availability, check-in, dispatch, leads, chat/call, finance, exports.

## 6. Session 4 — Admin and compliance

1. Sign in as admin. Open **Admin → Moderation** and approve, reject or feature a listing.
2. Open **Admin → Approvals** and review KYC submissions. Set the Carta verification flag.
3. Open **Admin → Users** and filter by role and search text.
4. Open **Admin → Contracts** and show contract states; open a contract PDF and its Amharic HTML
   copy.
5. Open **Admin → Payments** and show the gateway credential vault and blocked gateways (until real
   merchant credentials are entered).
6. Open **Admin → Security** and verify the audit hash chain.
7. Open **Admin → Reports** and export CSV files.
8. Show **Projects** and **Units** (off-plan inventory and construction milestones).

**Checklist:** moderation, KYC/Carta, users, contracts, payments, audit chain, reports, projects.

## 7. Session 5 — Operations and handover

1. Run `pnpm db:migrate`, `pnpm db:seed`, `pnpm db:seed:modules` on a fresh database.
2. Run `pnpm typecheck`, `pnpm test`, `pnpm build`.
3. Start the app and run `node scripts/smoke-calls.mjs` against it.
4. Open `GET /api/health` and show the JSON response. Set up the uptime monitor
   (`SLA_MONITORING.md`).
5. Explain cron routes: `/api/cron/maintenance` and `/api/cron/proof-of-life`, protected by
   `CRON_SECRET`.
6. Explain provider setup: `RESEND_API_KEY` for email, Africa's Talking or Twilio for SMS, Chapa
   (and later Telebirr, CBE Birr, SantimPay) for payments, S3 credentials for uploads, and
   `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` for the vault.
7. Walk through backup and restore notes in `DEPLOYMENT_GUIDE.md` and record one restore drill.
8. Explain mobile shells: `pnpm mobile:sync`, then build in Android Studio or Xcode
   (`MOBILE_APPS.md`).

**Checklist:** local run, tests, health check, crons, provider env vars, restore drill, mobile
build steps.

## 8. Known limitations to state in training

- Payment gateways Telebirr, CBE Birr and SantimPay wait for merchant credentials. Chapa checkout
  works once `CHAPA_SECRET_KEY` is set.
- Email and SMS delivery need provider keys. In production, contract signing codes refuse to issue
  until a provider is set; the drawn signature always works.
- Mobile apps need Android Studio or Xcode (and signing keys) to produce store builds.
- Calls use public STUN. Add a TURN relay for strict networks.
- The tenant maintenance portal is out of scope by client instruction; confirm against the
  proposal in writing.
- Demo accounts and seed data must not be used in production.

## 9. Sign-off record

| Session | Date | Trainer | Client attendee | Result |
| --- | --- | --- | --- | --- |
| 1 Market basics | | | | |
| 2 Owner portal | | | | |
| 3 Agent / agency | | | | |
| 4 Admin / compliance | | | | |
| 5 Operations / handover | | | | |
