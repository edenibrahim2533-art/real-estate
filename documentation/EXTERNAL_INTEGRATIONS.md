# External Integrations — Setup Instructions

This file lists every integration that needs external accounts or credentials.
Each item says clearly: **code ready** or **not built**, and gives exact steps.

Status date: 29 December 2026.

## Update after code review (29 Dec 2026)

- **Android and iOS shells exist on `main`** (commit `dca8ea8`: `android/`, `ios/`, `capacitor.config.ts`).
  They load `CAPACITOR_SERVER_URL` (default `https://ethioestate.vercel.app`). No native Gradle/Xcode
  build was run here (no JDK/Android Studio/Xcode on this machine).
- **Payment framework exists:** `src/lib/payment-providers.ts`, `src/lib/payments.ts`,
  `src/app/api/payments/*` (intents, credentials admin, `webhook/[provider]` signed route, Chapa
  callback + verify). Chapa is implemented end to end. Telebirr, CBE Birr and SantimPay have provider
  definitions and credential fields only; their initialize/verify clients are not built because the
  official merchant specs are not in the repo. Exact env names are in `payment-providers.ts`:
  `TELEBIRR_MERCHANT_ID`, `TELEBIRR_APP_KEY`, `TELEBIRR_API_URL`, `TELEBIRR_WEBHOOK_SECRET`;
  `CBE_BIRR_MERCHANT_ID`, `CBE_BIRR_API_KEY`, `CBE_BIRR_API_URL`, `CBE_BIRR_WEBHOOK_SECRET`;
  `SANTIMPAY_MERCHANT_ID`, `SANTIMPAY_PRIVATE_KEY`, `SANTIMPAY_WEBHOOK_SECRET`;
  `CHAPA_SECRET_KEY`, `CHAPA_WEBHOOK_SECRET`.
- **Email/SMS:** `src/lib/delivery.ts` implements Resend email (`RESEND_API_KEY`, `EMAIL_FROM`) and
  SMS via Africa's Talking (`AT_USERNAME`, `AT_API_KEY`, `AT_SENDER_ID`) or Twilio
  (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`).
- **Push:** `src/lib/push-store.ts` and `src/app/api/push/route.ts` exist for in-app/web push records.
- **UAT checklist:** see `documentation/TRAINING_GUIDE.md` and the test plan.

## Status summary

| Integration | Code status | What is missing |
| --- | --- | --- |
| Chapa | **Code complete** (init + verify + webhook) | `CHAPA_SECRET_KEY` |
| SantimPay | **Partial** — payment record flow exists; provider client not built | Merchant account, API keys, provider spec |
| Telebirr | **Partial** — provider hook exists; signature/encryption not built | Merchant number, app ID, private key, public key, spec from Ethio Telecom |
| CBE Birr | **Partial** — provider hook exists; provider client not built | Merchant ID, API credentials, provider spec |
| Email (Resend) | **Code complete** (Otp + notification helpers); fails closed in production without key | `RESEND_API_KEY`, verified sender domain |
| SMS (Africa's Talking / Twilio) | **Code complete** (provider adapter); fails closed in production without key | Provider username / API key / sender ID |
| Live video (Jitsi Meet) | **Code complete** (link sent in appointment flow) | Public `JITSI_DOMAIN` (default is a public instance) |
| Android build | **Capacitor shell exists** in `android/` (commit `dca8ea8`) | No JDK/Android Studio on this machine; no `.aab`/`.apk` build run |
| iOS build | **Capacitor shell exists** in `ios/` (commit `dca8ea8`) | No macOS/Xcode; no `.ipa` build run |
| UAT / acceptance | **Not started** | Client testers and sign-off |

## 1. Chapa

Code: `src/lib/payments/chapa.ts` (or the provider referenced by `/api/payments/*`), env keys below.

1. Create a merchant account at https://dashboard.chapa.co.
2. Open **Developer → API Keys** and copy the secret key.
3. Set in `.env.development.local` and in the production host:
   ```env
   CHAPA_SECRET_KEY=CHASECK-xxxxxxxxxxxxxxxx
   PAYMENT_CALLBACK_URL=https://<your-domain>/api/payments/chapa/callback
   PAYMENT_WEBHOOK_URL=https://<your-domain>/api/payments/webhook
   ```
4. Restart the server. Run a test payment with the Chapa test card under **Transactions**.

## 2. Telebirr

Code: a payment provider entry exists; the HMAC/RSA signature and payload encryption
must be finished against the current Telebirr merchant spec.

1. Sign the merchant agreement with Ethio Telecom and get:
   `TELEBIRR_MERCHANT_NUMBER`, `TELEBIRR_APP_ID`, `TELEBIRR_PRIVATE_KEY`, `TELEBIRR_PUBLIC_KEY`, `TELEBIRR_API_URL`.
2. Add those values to the server env file.
3. Finish the provider adapter (sign request, verify callback) against the spec PDF from Ethio Telecom.
4. Test with the sandbox endpoint before switching `TELEBIRR_API_URL` to production.

## 3. CBE Birr

Code: a provider entry exists; the provider client is not built.

1. Apply for CBE Birr merchant API access at the Commercial Bank of Ethiopia.
2. Collect `CBE_MERCHANT_ID`, `CBE_API_KEY`, `CBE_API_URL`, callback URL rules.
3. Implement the adapter (payment request + callback verification) when the spec arrives.
4. Test in the sandbox with a CBE Birr test wallet.

## 4. SantimPay

Code: payments are recorded in the ledger; the SantimPay client is not built.

1. Create a merchant account at https://santimpay.com and request API access.
2. Collect `SANTIMPAY_MERCHANT_ID`, `SANTIMPAY_PRIVATE_KEY`, `SANTIMPAY_API_URL`.
3. Implement the adapter and webhook verification from the SantimPay developer docs.
4. Test a sandbox payment and confirm the ledger marks the order paid.

## 5. Email notifications (Resend)

Code: email helpers exist; production sends fail closed without a key.

1. Create a Resend account at https://resend.com and verify a sending domain (add DNS records).
2. Create an API key.
3. Set:
   ```env
   RESEND_API_KEY=re_xxxxxxxx
   EMAIL_FROM="EthioEstate <no-reply@your-domain>"
   ```
4. Restart and trigger a registration OTP or an inquiry to confirm delivery in the Resend log.

## 5b. Sent.dm SMS (integrated, 29 December 2026)

Sent.dm is now the primary SMS provider for EthioEstate. Code: `src/lib/sentdm.ts` (REST v3 client
+ Svix-style webhook verifier), `src/lib/sms-templates.ts` (EN/AM templates), `src/lib/sms-delivery.ts`
(delivery log, reminders, phone OTP), `src/app/api/webhooks/sentdm/route.ts`,
`src/app/api/otp/route.ts`, `src/app/api/admin/messaging/route.ts`, admin page `/admin/messaging`.
Legacy Africa's Talking / Twilio code is kept as a fallback in `src/lib/delivery.ts`.

Environment variables (server only, never commit them):
```env
SENTDM_API_KEY=sntdm_live_xxxxxxxx
SENTDM_WEBHOOK_SECRET=whsec_xxxxxxxx
# optional
SENTDM_BASE_URL=https://api.sent.dm
SENTDM_SANDBOX=true   # force sandbox sends (no delivery, no charge)
```

Setup after you receive the key:
1. In Sent.dm create an API key (starts with `sntdm_live_`). Set `SENTDM_API_KEY` in the server env.
2. Register the webhook endpoint `https://<your-domain>/api/webhooks/sentdm` with event types
   `message` (delivered, failed, blocked, filtered, cancelled, scheduled, read), copy the
   `whsec_` signing secret into `SENTDM_WEBHOOK_SECRET`.
3. Confirm an active SMS sender/number and SMS coverage for Ethiopia (+251, Ethio Telecom and
   Safaricom Ethiopia) in the Sent dashboard. If free-form SMS is not enabled on the account,
   ask Sent to approve the EthioEstate templates or enable free-form SMS.
4. Open `/admin/messaging` as an admin, keep **Sandbox** ticked, send a test OTP in English and
   Amharic to a +251 9… / +251 7… number. Uncheck Sandbox for a real delivery test.
5. Trigger the webhook by checking the delivery log status changes from `sent` to `delivered`.

Code status: delivery tracking, signature verification (tested live against the local route:
valid 200, duplicate flagged, tampered 400, missing headers 400), EN/AM templates, OTP, contract
OTP, appointment reminders (maintenance cron), reservation and payment SMS hooks, admin page.
Awaiting: real `SENTDM_API_KEY` and `SENTDM_WEBHOOK_SECRET` for live sandbox and +251 delivery tests.

## 6. SMS notifications

Code: SMS provider adapter exists; it fails closed without credentials.

1. Open an account with Africa's Talking (https://africastalking.com) or Twilio.
2. For Africa's Talking set `SMS_PROVIDER=africastalking`, `AFRICASTALKING_USERNAME`, `AFRICASTALKING_API_KEY`, `SMS_SENDER_ID`.
3. For Twilio set `SMS_PROVIDER=twilio`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`.
4. Restart and send a test OTP to an Ethiopian number.

## 7. Android build

The Capacitor shell already exists in `android/` (app id `et.ethioestate.app`). Do not re-create it.

1. Set `CAPACITOR_SERVER_URL=https://<your-production-domain>` before syncing.
2. Run `npx cap sync android` (dependencies `@capacitor/android` etc. are in `package.json`).
3. On a machine with Android Studio (JDK 17), open `android/` and set the app URL, icon and splash screen.
3. Create a signing keystore:
   ```bash
   keytool -genkey -v -keystore ethioestate-release.keystore -alias ethioestate -keyalg RSA -keysize 2048 -validity 10000
   ```
4. Build: `./gradlew bundleRelease`. Upload the `.aab` to Google Play Console.
5. Keep the keystore password in the team password manager — it is required for every update.

## 8. iOS build

1. On a Mac with Xcode 15+, install CocoaPods.
2. Run `CAPACITOR_SERVER_URL=https://<your-production-domain> npx cap sync ios`, then `npx cap open ios`.
3. In Xcode set the bundle ID, team, icons, launch screen and the production URL.
4. TestFlight: archive, upload, add internal testers, then submit for App Store review.
5. An Apple Developer Program membership (99 USD/year) is required.

## 9. User Acceptance Testing (UAT)

1. Deploy the staging build to the staging URL with real Postgres and the keys above.
2. Load demo data and create one user per role: buyer, owner, agent, developer, admin.
3. Use the UAT script in `documentation/UAT_CHECKLIST.md` (or the test cases in `documentation/TEST_PLAN.md`).
4. Record pass/fail per case, attach screenshots for failures, log defects in the tracker.
5. Client signs the acceptance sheet. Only then schedule production cutover.

## What is ready now without credentials

- All core marketplace flows run on the local Postgres seed data: register/login, search,
  property detail, masking, inquiries, viewings, offers, e-contracts (sale/lease/offer), payments
  ledger with manual/bank-transfer confirmation, projects, wallets/admin, bilingual UI.
- Health endpoint `/api/health` and uptime workflow are live.
- Test suite: 14 files / 103 tests passing; production build passes.
