# External Dependency Checklist — Registration, Credentials, Configuration and Owners

**Status date:** 31 December 2026
**Rule:** The application never fakes a payment, message or verification. Missing credentials fail
closed and show an honest error. No secret belongs in the repository or in a frontend bundle.

## Responsible parties

| Short name | Owner |
| --- | --- |
| **Client owner** | Client business owner / authorised signatory |
| **Client finance** | Client finance/admin team that approves merchant accounts and external payouts |
| **Client IT** | Client IT/DevOps team that controls the production domain, hosting and DNS |
| **Developer** | EthioEstate development team (code, configuration and test) |

## Master checklist

| # | Dependency | Registration / start link | Required credentials or account | Configuration steps | Responsible | Status in code |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Chapa (payments) | https://dashboard.chapa.co (docs: https://developer.chapa.co) | `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`, `PAYMENT_CALLBACK_URL`, `PAYMENT_WEBHOOK_URL` | Register merchant → API keys → set env or `/admin/payments` vault → webhook URL `https://<domain>/api/payments/webhook/chapa` → test payment with Chapa test card → confirm intent becomes `paid` only after verify | Client owner + Client finance (account); Developer (config/test) | Code complete; live audit proves 503 fail-closed; no live payment tested |
| 2 | Telebirr | https://telebirr.et (merchant onboarding through Ethio Telecom) | Merchant ID, app key, API base URL, signing key, webhook secret, official API specification | Sign merchant agreement → obtain official spec → set `TELEBIRR_*` → build initialize/verify client in `src/lib/payments.ts` → sandbox test | Client owner + Client finance (agreement); Developer (client build) | Adapter + vault + signed webhook only; initialize/verify client not built |
| 3 | CBE Birr | https://www.combanketh.et (Commercial Bank of Ethiopia merchant API) | Merchant ID, API key, API base URL, webhook secret, official spec | Request merchant API access → receive spec and credentials → set `CBE_BIRR_*` → implement request/callback verify → test wallet payment | Client owner + Client finance; Developer | Adapter + vault + signed webhook only; client not built |
| 4 | SantimPay | https://santimpay.com | Merchant ID, private key, API base URL, webhook secret, official docs | Create merchant account → request API access → set `SANTIMPAY_*` → implement checkout and webhook verify → sandbox test | Client owner + Client finance; Developer | Adapter + vault + signed webhook only; client not built |
| 5 | Sent.dm (SMS primary) | https://sent.dm | `SENTDM_API_KEY` (`sntdm_live_…`), `SENTDM_WEBHOOK_SECRET` (`whsec_…`), active sender ID, Ethiopia +251 coverage | Create API key → register webhook `https://<domain>/api/webhooks/sentdm` → confirm sender and +251 coverage → set env → test EN/AM OTP from `/admin/messaging` in sandbox, then live → confirm delivery log `sent` → `delivered` | Client owner (account/coverage); Developer (config/test) | Code complete: REST v3 send, webhook verify, templates, delivery log; live SMS not tested |
| 6 | SMS fallback: Africa's Talking / Twilio | https://africastalking.com or https://www.twilio.com | `AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID` or `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | Create account → buy/alphanumeric sender → set env → test OTP to +251 number | Client owner; Developer | Code complete fallback in `src/lib/delivery.ts`; optional |
| 7 | Resend (email) | https://resend.com | `RESEND_API_KEY`, `EMAIL_FROM` (verified domain) | Create account → verify sending domain (DNS) → create API key → set env → test password reset and signing code email → check Resend log | Client IT (DNS/domain); Client owner (account); Developer (test) | Code complete; fails closed in production without key; live email not tested |
| 8 | Web Push (VAPID) | No account needed; optional `VAPID_SUBJECT` | Production HTTPS origin | Use production HTTPS URL → allow notification permission → confirm subscription row and real browser push | Client IT (HTTPS); Developer (test) | Code complete; real browser push not tested |
| 9 | File storage (S3-compatible) | https://console.aws.amazon.com/s3 or compatible provider (e.g. https://dash.cloudflare.com) | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT_URL_S3`, `S3_BUCKET` | Create bucket `ethioestate-uploads` → scoped IAM user/key → set env → upload photo, panorama and ≤60 MB video → verify `/api/uploads/<key>` and Range seek | Client IT (cloud account/bucket); Developer (config/test) | Code complete: upload allowlist, streaming Range GET; production keys pending |
| 10 | Database (Postgres / Neon) | https://console.neon.tech | `DATABASE_URL` (production branch), backup/PITR settings | Create production project/branch → set `DATABASE_URL` → run `pnpm db:migrate`, `db:seed`, `db:seed:modules` as agreed → perform restore drill from a backup branch | Client IT; Developer (migration/drill support) | Local Postgres verified; production Neon restore drill pending |
| 11 | Hosting (Vercel or equivalent) | https://vercel.com/new | Hosting account, production domain, DNS access; server env vars | Import repository → set all environment variables in project settings → set `APP_ORIGIN`, `CRON_SECRET`, `OTP_PEPPER` → attach domain → deploy → run `final-audit` and `low-bandwidth-check` against production | Client IT (account/domain); Developer (deploy config) | `vercel.json`, deploy guide and CI config exist; production deploy not performed in audit |
| 12 | Android release | https://play.google.com/console | Play Console account, release keystore (`.jks` + passwords), `CAPACITOR_SERVER_URL`, `ANDROID_SHA256_CERT_FINGERPRINTS` | Generate release keystore → set `CAPACITOR_SERVER_URL` → `pnpm mobile:sync` → build signed AAB → upload to Play Console → test deep links and store listing | Client owner (Play account); Client IT (keystore custody); Developer (build) | Debug APK built; release build, signing and store upload not done |
| 13 | iOS release | https://developer.apple.com/programs/ | Apple Developer account, Team ID, signing certificate/provisioning, macOS + Xcode (or macOS CI such as Codemagic) | Enrol Apple Developer → configure bundle ID/signing → build on macOS/CI → TestFlight → App Store review → test deep links | Client owner (Apple account); Developer (build) | Shell configured; never built or tested; blocked without macOS/Xcode |
| 14 | Carta / title registry | Client's registry or authority contact (no public API identified) | Registered API access, credential, field rules, legal authority | Obtain registry access and specification → implement lookup in moderator flow → verify a title | Client owner (authority/access); Developer (integration) | Manual moderator flag `cartaVerified` only; blocked |
| 15 | Live video meeting link (optional) | https://meet.jit.si (or self-hosted) | Optional `JITSI_DOMAIN` | Set domain if a private instance is required → test appointment link | Client IT; Developer | Code complete with public default |
| 16 | UAT, training and sign-off | No link | Client testers, per-case pass/fail record, signed acceptance, training attendees | Deploy staging with real keys → run `UAT_TEST_CASES.md` → record results → deliver `TRAINING_GUIDE.md` → sign acceptance per phase | Client owner (sign-off); Client IT (testers); Developer (support) | Not started (external) |
| 17 | Expanded-scope pricing and maintenance-portal confirmation | Commercial | Signed change request / scope confirmation | Agree expanded-scope price (Phase 1 apps/KYC/off-plan; Phase 2 dispatch/wallet/contracts; Phase 3 valuation) and confirm tenant maintenance is out of scope | Client owner; Developer | Pending (commercial) |

## Server environment variables (summary)

```env
DATABASE_URL=postgres://...
CRON_SECRET=...
OTP_PEPPER=...
APP_ORIGIN=https://<your-domain>

# Payments
CHAPA_SECRET_KEY=CHASECK-...
CHAPA_WEBHOOK_SECRET=...
PAYMENT_CALLBACK_URL=https://<your-domain>/api/payments/chapa/callback
PAYMENT_WEBHOOK_URL=https://<your-domain>/api/payments/webhook
TELEBIRR_MERCHANT_ID=... TELEBIRR_APP_KEY=... TELEBIRR_API_URL=... TELEBIRR_WEBHOOK_SECRET=...
CBE_BIRR_MERCHANT_ID=... CBE_BIRR_API_KEY=... CBE_BIRR_API_URL=... CBE_BIRR_WEBHOOK_SECRET=...
SANTIMPAY_MERCHANT_ID=... SANTIMPAY_PRIVATE_KEY=... SANTIMPAY_WEBHOOK_SECRET=...

# SMS
SENTDM_API_KEY=sntdm_live_...
SENTDM_WEBHOOK_SECRET=whsec_...
# optional fallback
AT_USERNAME=... AT_API_KEY=... AT_SENDER_ID=...
# or TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM=...

# Email
RESEND_API_KEY=re_...
EMAIL_FROM="EthioEstate <no-reply@your-domain>"

# Storage
AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... AWS_REGION=...
AWS_ENDPOINT_URL_S3=https://... S3_BUCKET=ethioestate-uploads

# Mobile
CAPACITOR_SERVER_URL=https://<your-domain>
ANDROID_SHA256_CERT_FINGERPRINTS=...
APPLE_TEAM_ID=...
```

Payment credentials can also be entered at `/admin/payments`. They are stored encrypted
(AES-256-GCM) in `payment_gateway_credentials`; `PAYMENT_CREDENTIALS_ENCRYPTION_KEY` must be set
for the vault. Values are never returned to the browser.

## Setup notes per provider

- **Chapa:** create merchant → Developer → API Keys → copy secret key → set env or vault → restart →
  test card payment → confirm intent moves `blocked` → `pending` → `paid` only after server verify.
- **Telebirr / CBE Birr / SantimPay:** do not enable in production before the official spec and a
  passing sandbox transaction. The fail-closed adapter and signed webhook route are ready; the
  initialize/verify client must be built from each provider's current specification.
- **Sent.dm:** register the webhook for `message` events; confirm sender and Ethiopia (+251)
  coverage; test sandbox EN and AM OTP before live. Webhook signature handling is already tested
  locally (valid 200, duplicate flagged, tampered 400, missing headers 400).
- **Resend:** verify the sending domain first; production refuses contract OTP when no provider
  can deliver, and drawn signature remains available.
- **Wallet payouts:** an admin must confirm the external transfer
  (`PATCH /api/wallet/payouts/[id]` with `{action:"paid", externalReference}`). Until then the
  amount stays reserved in `pending_etb`. Rejection with `{action:"rejected"}` releases the reserve.

## Internal verification status

- Automated: `tests/chapa.test.ts` (15), `tests/sentdm.test.ts` (6), `tests/delivery.test.ts` (5),
  `tests/payment-credentials.test.ts` (10); live audit confirms fail-closed gateway responses and
  no secret leak.
- Not verified live: real Chapa/Telebirr/CBE Birr/SantimPay payments, Sent.dm SMS delivery,
  Resend email, browser Web Push, production S3 uploads, signed mobile store builds, Carta registry.
