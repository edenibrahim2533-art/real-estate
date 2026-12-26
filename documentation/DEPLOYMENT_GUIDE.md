# EthioEstate — Deployment Guide

Target platform: **Vercel** (Next.js 15) + **Neon Postgres** + optional S3-compatible storage.

## 1. Prerequisites

| Item | Notes |
| --- | --- |
| Vercel project | Linked to the GitHub repository, Production Branch `main`. |
| Neon database | Provisioned (Development/Preview/Production branches as needed). `DATABASE_URL` injected by the integration. |
| Environment variables | `DATABASE_URL`, optional `CRON_SECRET`, optional S3 upload variables, optional `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` for the admin gateway credential vault. |
| Custom domain | Add in Vercel → Domains; update `NEXT_PUBLIC_SITE_URL` if used by metadata. |

## 2. Pre-deploy checklist

1. `pnpm install --frozen-lockfile`
2. `pnpm typecheck`
3. `pnpm test`
4. `pnpm build`
5. Run migrations against the target database: `DATABASE_URL=<prod> pnpm db:migrate`
6. Decide whether to seed demo data (`pnpm db:seed`, `pnpm db:seed:modules`) — **do not seed a
   production database that should contain only real data.**
7. Confirm `CRON_SECRET` is set in Vercel; Vercel Cron sends `Authorization: Bearer $CRON_SECRET`
   to `/api/cron/*` automatically.
8. Confirm the upload bucket exists (`ethioestate-uploads` or `S3_UPLOAD_BUCKET`) when uploads are used.

## 3. Deploy

- Push to `main` (or open a PR for preview) or run `vercel --prod` with the project linked.
- Build command: `pnpm build` · Install: `pnpm install` · Output: Next.js default.

## 4. Post-deploy verification

| Check | Expected |
| --- | --- |
| `GET /` | 200, home page renders. |
| `GET /api/properties` | 200, published listings. |
| `POST /api/auth/login` (admin demo, if seeded) | 200 + `ee_session` cookie. |
| `GET /api/reports` (admin cookie) | 200 summary JSON. |
| `GET /api/audit` (admin cookie) | `chain.valid === true`. |
| `GET /api/payments` | Provider list; configured flags reflect env vars. |
| `GET /api/cron/maintenance` (no secret) | 200 only when `CRON_SECRET` unset; 401 when set and no bearer. |
| Response headers | `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `X-Frame-Options`, `Permissions-Policy`, and an enforcing `Content-Security-Policy` whose `script-src 'nonce-…'` matches the `nonce` attribute on the document's `<script>` tags (set per request in `src/middleware.ts`; no `unsafe-inline`/`unsafe-eval` in production). Expect `500`/blank pages only if the middleware is bypassed while the layout still expects `x-nonce`. |
| `/api/uploads/<key>` with `Range: bytes=0-1023` | `206 Partial Content` with `Content-Range` (video seeking works). |
| `/sw.js` | Served with JS content type; service worker registers in production. |

## 5. Cron jobs

`vercel.json` defines:

| Path | Schedule (UTC) | Work |
| --- | --- | --- |
| `/api/cron/maintenance` | `0 1 * * *` | Proof-of-life flags, lease reminders/overdue, reservation expiry, boost expiry, session pruning. |
| `/api/cron/proof-of-life` | `0 2 * * *` | Legacy sweep (stale listings, expired unit holds, sessions). |

## 6. Payments go-live (merchant credentials still required)

1. Obtain merchant credentials and webhook secrets from Telebirr / CBE Birr / Chapa / SantimPay.
2. Set `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` in Vercel → Settings → Environment Variables (32+
   characters, e.g. `openssl rand -base64 32`). This unlocks the credential vault; without it the
   vault stays locked and gateways remain blocked.
3. Run `pnpm db:migrate` to create `payment_gateway_credentials`.
4. Sign in as an administrator and open **Admin → Payments → Payment gateway credentials**. Enter
   each gateway's fields (or keep using provider env vars such as `CHAPA_SECRET_KEY`; a stored
   vault value takes precedence). Values are sealed with AES-256-GCM, only a masked hint is
   returned to the browser, and every save/removal is written to the audit log.
5. Implement/verify the provider-specific checkout redirect inside `createPaymentIntent`
   (`src/lib/payments.ts`) — the intent ledger, idempotency and HMAC webhook verification are
   already in place and resolve credentials from the vault or environment; adapters fail closed
   until every field exists.
6. Point the provider webhook at `https://<domain>/api/payments/webhook/<provider>` (shown with a
   copy button in the setup form).

## 7. Mobile builds

Capacitor shells are committed under `android/` and `ios/`. Store builds require Android Studio
(or CI with JDK) and macOS/Xcode with signing certificates — see `documentation/MOBILE_APPS.md`.
Set `CAPACITOR_SERVER_URL` to the production domain before `pnpm mobile:sync`.

## 8. Rollback

- Application: promote the previous Vercel deployment (Instant Rollback).
- Database: Neon point-in-time restore to a branch; migrations are additive and idempotent, so
  rolling back the app does not require rolling back the schema.
