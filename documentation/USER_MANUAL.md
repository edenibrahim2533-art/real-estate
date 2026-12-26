# EthioEstate — User Manual

EthioEstate is Ethiopia's real-estate marketplace: search verified listings, tour properties,
message agents with masked contact details, sign contracts, manage rentals and track commissions.
The website and the Android/iOS apps share one account and one backend.

## 1. Getting started

1. Open the site and choose **Create account**. Pick the account type that fits you — Buyer
   (also used for tenants), Property Owner, Agent or Developer — and complete the form.
   If someone shared a referral link (`/register?ref=CODE`), it is applied automatically.
2. Sign in at **Login**. Existing accounts can use **Forgot password?** to receive a reset link
   (in demo/preview mode the link is shown on screen).
3. Turn on two-factor authentication from any portal's **Settings** page: choose **Set up
   authenticator**, scan/add the key in Google Authenticator, Authy or 1Password, then enter the
   6-digit code. Save the 8 one-time recovery codes shown afterwards.

## 2. Buyers & tenants

| Task | Where |
| --- | --- |
| Search, filters, map | `/search`, `/map` — filter by price, bedrooms, type, purpose; map pins cluster nearby results. |
| Property details | `/properties/<id>` — photos, 360° tours, video, 3D model, map, agent contact, offer/inquiry/viewing actions. |
| Save favourites | Heart icon on any listing; view them in `/customer/favorites`. |
| Inquiries, viewings, offers | `/customer/leads`, `/customer/viewings`, `/customer/offers`. |
| Reservations | `/customer/reservations` — holds show an expiry time; **Convert** turns a hold into a sale reservation, **Cancel** releases it. |
| Contracts | `/customer/contracts` — review, OTP, draw your signature, pay within the window. |
| Reviews | `/customer/reviews` — rate a listing 1–5★; reviews appear after moderation. |
| Messages | `/messages` or any portal **Messages** — masked chat; your phone and email stay hidden. Use **Voice** or **Video co-tour** at the top of a conversation to call the other side; accept or decline an incoming call from the banner above the inbox. |
| Live video co-touring | `/customer/cotour` — pick a conversation and press **Co-tour** to watch a live walk-through from the agent's camera (or **Voice** to talk only). Allow camera and microphone access when your browser asks; mute/camera buttons sit under the video and **End call** closes it. Past calls show duration and status under Recent calls. Calls are browser-to-browser and are not recorded. |
| Tenant portal | `/tenant` — lease terms and schedule (`/tenant/lease`), rent instalments and receipts (`/tenant/payments`), market intelligence (`/tenant/market-intelligence`). Use **Pay next instalment** to record a rent payment (Telebirr/CBE Birr). |

## 3. Property owners

- **List a property** from `/owner/add-property` (or **Properties → Add Property**). New listings
  start in `pending_review`; an administrator approves, publishes or features them. Editing a
  published listing sends it back to review.
- **Photos, 360° tours & video** (dashboard **Listings → Add a listing / Edit**): upload gallery
  photos (JPEG/PNG/WebP ≤5 MB; the first is the cover), equirectangular 360° panorama images
  (2:1, up to 12 scenes) and a walkthrough video (MP4/WebM ≤60 MB) with a poster image. Uploaded
  media is stored in the listing and appears automatically as the **360° Tour** and **Video Tour**
  tabs on the public property page.
- **Proof of life**: confirm a listing is still available when prompted (notifications) or from
  the listing page; the timer extends 90 days. Stale listings are flagged nightly.
- **Agents**: review agent applications under `/owner/agents`, approve or decline; approved
  agents can manage listings and share commissions.
- **Leases & rentals**: `/owner/finance/leases` shows live leases with rent schedules and lets
  you renew 12 months (rent defaults to +5%) or end a lease.
- **Intelligence**: `/owner/intelligence` shows price per m², comparable medians and rental yield
  by sub-city, plus a valuation check for each listing.
- **KYC & verification**: submit ID documents under `/owner/verification`; moderators verify them.

## 4. Agents & agencies

- **Availability & GPS**: `/agent/availability` — set Available/Busy/Offline, list service areas
  and record GPS check-ins (allow location permission when prompted).
- **Dispatch**: `/agent/dispatch` ranks available agents for a listing by area match, distance,
  check-in freshness and track record, with a timed fallback note.
- **Leads & reports**: `/agent/leads`, `/agent/reports` (performance score + CSV exports).
- **Rentals**: `/agent/finance/leases` for leases you manage.
- **Wallet & commissions**: `/agent/finance/payments` (balance, payout, history);
  `/agent/finance/commissions` shows each four-party split and settlement state.
- **Referrals**: `/agent/finance/referrals` — generate codes, share `/register?ref=CODE`, track
  clicks, sign-ups and deals.
- **Subscription & credits**: `/agent/subscription` switches plans; `/agent/credits` buys lead
  credit packs.
- **Boosts** (agency): `/agency/boosts` — choose a listing, tier (Basic/Premium/Spotlight) and
  duration; the listing becomes featured until expiry.
- **Agency reviews**: `/agency/reviews` shows published customer feedback.
- **Live co-touring**: `/agency/cotour` (or the **Video co-tour** button in any message thread)
  starts a masked video/voice call with the client; walk the property with your phone camera while
  they watch live. Incoming calls ring for 45 seconds and appear as a banner in Messages and on
  the co-tour page.

## 5. Administrators

| Area | Page |
| --- | --- |
| Moderation queue | `/admin/moderation`, `/admin/listings` |
| Review moderation | `/admin/reviews` — publish or reject pending reviews |
| KYC & approvals | `/admin/approvals` |
| Rentals | `/admin/rentals` — all leases, renewals, end-of-term |
| Commissions | `/admin/commissions` — create splits via API, settle pending splits (credits wallets once) |
| Subscriptions | `/admin/subscriptions` |
| Payments | `/admin/payments` — gateway credential status and payment intents |
| Reports | `/admin/reports` — platform summary, pipeline, agent league, CSV exports |
| Messages | `/admin/messages` — masked conversations |
| Audit | `/api/audit` (JSON) — audit log with chain verification |

## 6. Notifications & preferences

- The bell icon in the portal header links to your notifications. Lease, payment, reservation,
  review, chat, commission and subscription events create notifications automatically.
- **Settings** (any portal) shows language (EN/አማ), currency (ETB with USD), Ethiopian calendar
  dates (shown alongside Gregorian, e.g. `26 Dec 2026 · 17/04/2019`) and the MFA panel.
- **Language** can also be switched from the EN/አማ button in the public header. The choice is
  remembered (cookie + device) and applies to the header/footer, landing page, hero search,
  search, map, agents, projects, agencies and developers pages, plus the dashboard panels.

## 7. Offline & low bandwidth

The installed app/PWA caches the app shell and recently loaded public listings. If you lose
connectivity, navigation falls back to cached pages or the **You're offline** screen; public
catalogue results update automatically when you reconnect.

## 8. Support notes

- Payment gateways (Telebirr, CBE Birr, Chapa, SantimPay) show **awaiting credentials** until the
  merchant accounts are connected; reserving, paying rent and contracts are recorded in the app
  ledger in the meantime.
- If a page shows "Unauthorized" or you are redirected to login, your session expired — sign in
  again. If MFA is enabled you will be asked for your authenticator code.
