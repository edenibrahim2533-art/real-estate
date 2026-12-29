# User Acceptance Test (UAT) Cases — EthioEstate

Use these cases with the client before sign-off. Record Pass / Fail and a note for each case.
Test both languages (English and አማርኛ) where the case says so.

Environment: staging URL with real Postgres, seeded demo data and the provider keys listed in
`documentation/EXTERNAL_INTEGRATIONS.md`. Demo password for seeded accounts: `demo123`.

## A. Accounts and access

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| A1 | Buyer | Register a buyer account. Log in. | Account is created and the buyer dashboard opens. |
| A2 | Owner | Register with account type "Company", enter a company name. | Company owner account is created and company name is shown on the profile. |
| A3 | Owner | Try to register as buyer with a company name. | Request is rejected with a clear message. |
| A4 | Any | Enable MFA. Log in with the 6-digit code. | Login asks for the code and accepts a valid one. |
| A5 | Admin | Open `/admin/settings` and `/admin/messaging`. | Both pages load; only admins can open them. |
| A6 | Buyer | Call `/api/admin/messaging` as buyer. | Request returns 403 Forbidden. |

## B. Property lifecycle

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| B1 | Owner | Create a listing and submit it for review. | Listing is saved and enters moderation. |
| B2 | Admin | Approve the listing. | Listing becomes published and visible in search. |
| B3 | Buyer | Search and filter by city, price and type. | Matching listings are shown. |
| B4 | Buyer | Open a property detail page. | Gallery, details, map, agent panel and similar listings load. |
| B5 | Owner | Check KYC status and Carta/title deed upload. | Documents upload and status shows pending/verified. |
| B6 | Admin | Mark a listing as stale through the proof-of-life job. | Owner gets a "confirm your listing" notice. |

## C. Agent and viewing workflow

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| C1 | Buyer | On a property page, press "Submit Inquiry" and send a message. | Inquiry is saved; agent sees it in messages. |
| C2 | Buyer | Press "Book a Viewing", pick a date and time slot. | Viewing is created; owner gets a notification. |
| C3 | Buyer | Press "Request live video tour". | Virtual viewing is created with type `virtual-tour`. |
| C4 | Owner | Approve an agent request to represent a listing. | Agent is authorized for that property and sees leads. |
| C5 | Agent | Add a co-agent from another company to a listing. | Both agents can work the listing; audit log shows the action. |

## D. Offers and contracts

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| D1 | Buyer | Submit an offer below ETB 10,000. | Validation error is shown. |
| D2 | Buyer | Submit a valid offer (cash or financing plan). | Offer is created; owner is notified. |
| D3 | Owner | Accept the offer. | Offer status becomes accepted. |
| D4 | Buyer | Draft an offer agreement from the accepted offer. | Contract `REA-OFFER-…` is created with EN and AM documents and PDF. |
| D5 | Buyer | Review and sign a sale/lease/offer contract with OTP. | OTP is sent by email/SMS (Sent.dm), code verifies, contract is signed. |
| D6 | Buyer | Enter a wrong OTP 5 times. | Further attempts are blocked and a new code is needed. |

## E. Payments, wallet and commissions

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| E1 | Buyer | Start a wallet top-up with Chapa in test mode. | Checkout URL opens; after payment the intent is verified and wallet is credited. |
| E2 | Buyer | Send a forged webhook or wrong amount. | Intent does not become paid. |
| E3 | Owner/Buyer | Reserve a project unit. | Unit is held for 72 hours; reservation shows "held"; SMS/notification is sent. |
| E4 | System | Run the maintenance cron after a hold expires. | Expired reservation is released. |
| E5 | Admin | Complete a sale with commission split. | Four-party split (platform, agency, listing agent, selling agent) is recorded. |
| E6 | Finance | Settle a commission milestone. | Wallet is credited and an audit row is written. |

## F. Rentals and tenant portal

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| F1 | Owner | Create a lease and generate the rent schedule. | Instalments are listed with dates and amounts. |
| F2 | Tenant | Pay a rent instalment (manual/bank transfer confirmation). | Payment is recorded and receipt shows. |
| F3 | Tenant | Open `/tenant`, `/tenant/payments`, `/tenant/lease`. | Tenant dashboard shows lease and payment status. |
| F4 | System | Run lease reminders cron. | One reminder is produced per due instalment. |
| F5 | User | Open owner valuation and tenant market intelligence pages. | Valuation and gross rental yield are shown from live data. |

## G. Off-plan projects

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| G1 | Buyer | Open `/projects/<slug>`. | Hero, overview, tabs, progress and calculator load. |
| G2 | Buyer | Open each tab: Units, Floor plans, Progress, Developer, Location. | Each sub-page loads with data. |
| G3 | Buyer | Change price, down payment, term and rate in the calculator. | Monthly instalment and total update; invalid input shows an error. |
| G4 | Developer | Publish a milestone update. | Progress and timeline change and an audit row is written. |

## H. Messaging (Sent.dm)

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| H1 | Admin | Open `/admin/messaging`. | Env status, templates and delivery log load. |
| H2 | Admin | Send sandbox test SMS in English and Amharic to +251 number. | Request is accepted; log shows sandbox row, no real SMS. |
| H3 | Admin | Send a live test SMS to Ethio Telecom and Safaricom numbers. | Test numbers receive the message. |
| H4 | System | Trigger `message.delivered` webhook from Sent. | Log status changes to delivered; wrong signature is rejected with 400. |
| H5 | System | Repeat the same webhook. | Duplicate is detected and nothing changes. |
| H6 | Buyer | Request phone OTP via `/api/otp`. | SMS code arrives; correct code verifies; wrong code fails. |

## I. Bilingual UI and accessibility

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| I1 | Any | Switch language to አማ on the header. | Interface changes to Amharic; user data (titles, names) stays as entered. |
| I2 | Any | Go to another page. | Amharic stays selected (`ee_lang=am` cookie). |
| I3 | Any | Open pages at 390×844 mobile width. | No horizontal overflow; language switch reachable. |
| I4 | Any | Open property page, project pages, agent/agency/developer profiles. | Header, tabs, buttons and forms are in the selected language. |

## J. Mobile shells

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| J1 | Tester | Install the Android debug/release build. | App opens the hosted site with splash screen. |
| J2 | Tester | Browse property, log in, send inquiry, add favourite, book appointment. | All flows work inside the shell. |
| J3 | Tester | Test back button and deep link `ethioestate://properties/...`. | Navigation behaves correctly. |
| J4 | Tester | Repeat J1–J3 on an iOS build (TestFlight). | Same results on iOS. |

## K. Security and audit

| ID | Role | Steps | Expected result |
| --- | --- | --- | --- |
| K1 | Other user | Try to open another user's contract, offer or notification by ID. | Request returns 403/404. |
| K2 | Admin | Open the audit log after key actions. | Each action is listed with actor, time and target. |
| K3 | Tester | Check that no secret appears in browser network responses. | API keys, webhook secrets and passwords are never returned. |

## Sign-off

| Item | Name | Date | Result |
| --- | --- | --- | --- |
| Client representative | | | |
| Project lead | | | |
| Notes / defects | | | |
