# EthioEstate — Run the Project Locally

## Requirements

- Node.js 24 (Node 22+ works), pnpm 10
- A Neon Postgres database (`DATABASE_URL`)
- Optional: S3-compatible object storage for uploads (`AWS_ENDPOINT_URL_S3`, `AWS_REGION`,
  `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, optional `S3_UPLOAD_BUCKET`)

## 1. Install

```bash
pnpm install
```

## 2. Environment

Create `.env.development.local` (or set variables in the Vercel project):

```dotenv
DATABASE_URL=postgres://…neon.tech/neondb?sslmode=require
# Optional — cron protection (Vercel Cron sends this automatically)
CRON_SECRET=change-me
# Optional — uploads
S3_UPLOAD_BUCKET=ethioestate-uploads
# Optional — unlocks the admin payment credential vault (32+ chars, e.g. `openssl rand -base64 32`)
# PAYMENT_CREDENTIALS_ENCRYPTION_KEY=
# Optional — payment gateways set as env vars instead of through Admin → Payments (all absent = adapters report blocked)
# TELEBIRR_MERCHANT_ID= TELEBIRR_APP_KEY= TELEBIRR_API_URL= TELEBIRR_WEBHOOK_SECRET=
# CBE_BIRR_MERCHANT_ID= CBE_BIRR_API_KEY= CBE_BIRR_API_URL= CBE_BIRR_WEBHOOK_SECRET=
# CHAPA_SECRET_KEY= CHAPA_WEBHOOK_SECRET=
# SANTIMPAY_MERCHANT_ID= SANTIMPAY_PRIVATE_KEY= SANTIMPAY_WEBHOOK_SECRET=
```

## 3. Database

```bash
pnpm db:migrate        # idempotent schema (40 tables)
pnpm db:seed           # base demo users + catalogue
pnpm db:seed:modules   # phase 2/3 demo data (leases, availability, wallet, reviews, chat…)
```

Only run the seed scripts on a fresh/demo database; they skip tables that already have data.

## 4. Develop

```bash
pnpm dev               # http://localhost:3000
```

Demo accounts (password `demo123` for all):

| Role | Email |
| --- | --- |
| Buyer / tenant | `buyer@demo.com` |
| Owner | `owner@demo.com` |
| Agent | `agent@demo.com` |
| Developer | `developer@demo.com` |
| Admin | `admin@demo.com` |

## 5. Quality checks

```bash
pnpm typecheck         # tsc --noEmit
pnpm test              # Vitest unit tests (9 files, 63 tests)
pnpm build             # production build
node scripts/smoke-calls.mjs   # API smoke for masked calls (server must be running; 30 checks)
```

> Calls need HTTPS (or localhost) plus camera/microphone permission; media is peer-to-peer
> (WebRTC) so the tunnel/proxy must allow UDP or TCP/STUN traffic.

> Running `pnpm build` while `pnpm dev` is running replaces `.next`; restart the dev server
> afterwards if pages return 500 in dev.

## 6. Mobile shells

```bash
pnpm mobile:sync         # copy web assets/config into android/ and ios/
pnpm mobile:open:android # requires Android Studio + JDK
pnpm mobile:open:ios     # requires macOS + Xcode
```

See `documentation/MOBILE_APPS.md`.

## 7. Scheduled jobs

`vercel.json` schedules `/api/cron/maintenance` (01:00 UTC) and `/api/cron/proof-of-life`
(02:00 UTC). Locally you can trigger them with an admin session:

```bash
curl -b admin-cookie.txt http://localhost:3000/api/cron/maintenance
```

## 8. Troubleshooting

| Symptom | Fix |
| --- | --- |
| `DATABASE_URL is not set` | Add the variable to `.env.development.local` and re-run. |
| `/api/uploads` returns 500 "not configured" | Add the S3 `AWS_*` variables. |
| `/api/payments` returns 503 `blocked` | Expected until merchant credentials are added. |
| Audit verification fails after manual DB edits | `pnpm db:rechain-audit` (recomputes the chain). |
| Call shows "Camera and microphone access was blocked" | Allow camera/mic for the site in the browser (calls need a secure context: HTTPS or localhost). |
| Call rings but never connects | Both browsers need to reach the STUN servers; with strict/symmetric NAT add a TURN relay to `ICE_SERVERS` in `src/components/live/call-panel.tsx`. |
