# External Integrations — Consolidated Setup and Readiness

**Status date:** 31 December 2026
**Scope:** every service that needs an external account, credential or authority.
The application never fakes a successful payment, message or verification. Missing
credentials fail closed and show an honest error in the UI.

## 1. Readiness summary

| Integration | Code status | Missing to go live | Where to configure |
| --- | --- | --- | --- |
| Chapa (payments) | **Code complete**: hosted checkout, return page, server verify, signed webhook, wallet top-up | `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`, `PAYMENT_CALLBACK_URL`, `PAYMENT_WEBHOOK_URL` | Env + `/admin/payments` vault |
| Telebirr | **Adapter only**: provider entry, credential fields, signed webhook route. No initialize/verify client | Merchant ID, app key, API base URL, webhook secret, official Ethio Telecom spec | Env + `/admin/payments` vault |
| CBE Birr | **Adapter only**: provider entry, credential fields, signed webhook route. No initialize/verify client | Merchant ID, API key, API base URL, webhook secret, CBE spec | Env + `/admin/payments` vault |
| SantimPay | **Adapter only**: provider entry, credential fields, signed webhook route. No client | Merchant ID, private key, webhook secret, SantimPay spec | Env + `/admin/payments` vault |
| Sent.dm (SMS, primary) | **Code complete**: REST v3 send, Svix-style webhook verify, delivery log, EN/AM templates, OTP, reminders, admin page | `SENTDM_API_KEY`, `SENTDM_WEBHOOK_SECRET`, active sender, Ethiopia +251 coverage confirmation | Server env + Sent.dm dashboard |
| Africa's Talking / Twilio (SMS fallback) | **Code complete** fallback adapter in `src/lib/delivery.ts` | `AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID` or `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | Server env |
| Resend (email) | **Code complete** email adapter; fails closed in production without key | `RESEND_API_KEY`, `EMAIL_FROM` (verified domain) | Server env |
| Web Push (VAPID) | **Code complete**: VAPID keys auto-generated and stored in `app_settings`, `push_subscriptions`, `/api/push`, service worker handlers | Production HTTPS origin; real browser delivery test | Server env `VAPID_SUBJECT` (optional) |
| S3-compatible uploads | **Code complete**: `/api/uploads`, MIME/size allowlist, byte-range GET | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `AWS_ENDPOINT_URL_S3`, bucket | Server env |
| Live video (Jitsi link) | **Code complete**: meeting link in appointment flow | Public `JITSI_DOMAIN` (default public instance) | Server env |
| Android release | **Debug APK built**; shell configured | Release keystore, Play Console account, `assembleRelease` / `.aab` upload | Build workstation or CI |
| iOS release | **Shell configured**; no build run on Windows | macOS + Xcode, Apple Developer account, signing, TestFlight / App Store | Mac or CI (e.g. Codemagic) |
| UAT and sign-off | **Not started** | Client testers, per-case pass/fail record, signed acceptance | `UAT_TEST_CASES.md` |

## 2. Server environment variables

Set these in the production host (Vercel project settings) and in
`.env.development.local` for local tests. Never commit real values.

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
TELEBIRR_MERCHANT_ID=...
TELEBIRR_APP_KEY=...
TELEBIRR_API_URL=https://...
TELEBIRR_WEBHOOK_SECRET=...
CBE_BIRR_MERCHANT_ID=...
CBE_BIRR_API_KEY=...
CBE_BIRR_API_URL=https://...
CBE_BIRR_WEBHOOK_SECRET=...
SANTIMPAY_MERCHANT_ID=...
SANTIMPAY_PRIVATE_KEY=...
SANTIMPAY_WEBHOOK_SECRET=...

# SMS — Sent.dm primary
SENTDM_API_KEY=sntdm_live_...
SENTDM_WEBHOOK_SECRET=whsec_...
# optional: SENTDM_BASE_URL=https://api.sent.dm, SENTDM_SANDBOX=true

# SMS fallback (optional)
AT_USERNAME=... AT_API_KEY=... AT_SENDER_ID=...
# or TWILIO_ACCOUNT_SID=... TWILIO_AUTH_TOKEN=... TWILIO_FROM=...

# Email
RESEND_API_KEY=re_...
EMAIL_FROM="EthioEstate <no-reply@your-domain>"

# Storage
AWS_ACCESS_KEY_ID=... AWS_SECRET_ACCESS_KEY=... AWS_REGION=...
AWS_ENDPOINT_URL_S3=https://... S3_BUCKET=ethioestate-uploads

# Mobile links
CAPACITOR_SERVER_URL=https://<your-domain>
ANDROID_SHA256_CERT_FINGERPRINTS=...
APPLE_TEAM_ID=...
```

Payment credentials can also be entered at `/admin/payments`. They are stored
encrypted (AES-256-GCM) in `payment_gateway_credentials` and are never returned to
the browser. Environment values take precedence as the default source.

## 3. Chapa

Code: `src/lib/chapa.ts`, `src/lib/payments.ts`, `src/app/api/payments/*`.

1. Create a merchant account at https://dashboard.chapa.co.
2. Open **Developer → API Keys** and copy the secret key.
3. Set `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`, `PAYMENT_CALLBACK_URL` and
   `PAYMENT_WEBHOOK_URL` (or enter them at `/admin/payments`).
4. Restart the server. Run a test payment with the Chapa test card.
5. Confirm the intent moves `blocked` → `pending` → `paid` only after server verify.

## 4. Telebirr

Code: provider entry and credential fields in `src/lib/payment-providers.ts`;
signed webhook route exists. The initialize and verify client is **not built**.

1. Sign the merchant agreement with Ethio Telecom and get the merchant ID, app
   key, API base URL, signing keys and the current API specification.
2. Set `TELEBIRR_MERCHANT_ID`, `TELEBIRR_APP_KEY`, `TELEBIRR_API_URL`,
   `TELEBIRR_WEBHOOK_SECRET` (or enter them at `/admin/payments`).
3. Implement the initialize request, callback verification and payload rules
   from the official spec in `src/lib/payments.ts`.
4. Test against the sandbox endpoint before switching to production.

## 5. CBE Birr

Code: provider entry and credential fields only. The client is **not built**.

1. Request CBE Birr merchant API access from the Commercial Bank of Ethiopia.
2. Collect merchant ID, API key, API base URL, callback rules and the spec.
3. Set `CBE_BIRR_MERCHANT_ID`, `CBE_BIRR_API_KEY`, `CBE_BIRR_API_URL`,
   `CBE_BIRR_WEBHOOK_SECRET` (or enter them at `/admin/payments`).
4. Implement the request and callback verification from the spec.
5. Test with a CBE Birr test wallet.

## 6. SantimPay

Code: provider entry and credential fields only. The client is **not built**.

1. Create a merchant account at https://santimpay.com and request API access.
2. Collect merchant ID, private key, API base URL, webhook secret and the spec.
3. Set `SANTIMPAY_MERCHANT_ID`, `SANTIMPAY_PRIVATE_KEY`,
   `SANTIMPAY_WEBHOOK_SECRET` (or enter them at `/admin/payments`).
4. Implement the request and webhook verification from the SantimPay docs.
5. Test a sandbox payment and confirm the ledger marks the order paid.

## 7. Sent.dm SMS (primary)

Code: `src/lib/sentdm.ts` (REST v3 send + Svix-style webhook verifier),
`src/lib/sms-templates.ts` (EN/AM templates), `src/lib/sms-delivery.ts`
(delivery log, reminders, OTP), `src/app/api/webhooks/sentdm/route.ts`,
`src/app/api/otp/route.ts`, `src/app/api/admin/messaging/route.ts`, admin page
`/admin/messaging`. Africa's Talking / Twilio code stays in `src/lib/delivery.ts`
as fallback.

1. In Sent.dm create an API key (starts with `sntdm_live_`). Set `SENTDM_API_KEY`.
2. Register the webhook `https://<your-domain>/api/webhooks/sentdm` for
   `message` events. Copy the `whsec_` secret to `SENTDM_WEBHOOK_SECRET`.
3. Confirm an active SMS sender and confirm coverage for Ethiopia (+251,
   Ethio Telecom and Safaricom Ethiopia) in the Sent dashboard. If free-form SMS
   is not enabled, ask Sent to approve the EthioEstate templates.
4. Open `/admin/messaging` as admin. Keep **Sandbox** ticked, send an English and
   an Amharic test OTP to a +251 9… / +251 7… number.
5. Uncheck Sandbox for a live delivery test.
6. Confirm the delivery log moves from `sent` to `delivered` after the webhook.

Locally verified: webhook signature valid 200, duplicate flagged, tampered 400,
missing headers 400. Awaiting real key, webhook secret and +251 test sends.

## 8. Email (Resend)

Code: `src/lib/delivery.ts`; fails closed in production without a key.

1. Create an account at https://resend.com and verify a sending domain.
2. Create an API key.
3. Set `RESEND_API_KEY` and `EMAIL_FROM`.
4. Restart and trigger a registration OTP or password reset. Confirm delivery in
   the Resend log.

## 9. SMS fallback (Africa's Talking / Twilio)

1. Open an account with Africa's Talking or Twilio.
2. Set the matching env variables (§2).
3. Restart and send a test OTP to an Ethiopian number.

## 10. UAT and acceptance

1. Deploy a staging build with real Postgres and the keys above.
2. Create one account per role: buyer, owner, agent, developer, admin.
3. Run `documentation/UAT_TEST_CASES.md` (sections A–K) with the client.
4. Record pass/fail per case, attach screenshots for failures, log defects.
5. The client signs the acceptance sheet. Only then schedule production cutover.

## 11. Ready without external credentials

- Core marketplace flows on seeded Postgres data: register/login, search, listing
  detail, contact masking, inquiries, viewings, offers, e-contracts (sale, lease,
  offer), payments ledger with manual confirmation, projects, wallet/admin,
  bilingual UI, ETB/USD switch.
- Health endpoint `/api/health`, uptime workflow, backup/restore drill.
- Tests: 15 files / 109 tests pass; typecheck clean; production build passes.
