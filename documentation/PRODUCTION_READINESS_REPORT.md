# Production Readiness Report

**Date:** 31 December 2026
**Code baseline:** `053050c` plus the final audit corrections.
**Decision:** **Not ready for production cutover.** Internal development and internal testing are
complete for the items below; external accounts, store builds and client sign-off remain open.

## 1. Verification evidence in this pass

| Check | Command / script | Result |
| --- | --- | --- |
| TypeScript | `tsc --noEmit` | Exit 0 |
| Unit tests | `vitest run` | 16 files / 117 tests pass |
| Production build | `next build` | Exit 0 |
| Commission engine audit | `node scripts/commission-audit.mjs http://127.0.0.1:3100` (production build) | **66/66 pass** |
| Full proposal audit | `node scripts/final-audit.mjs http://127.0.0.1:3200` (dev, OTP demo flow) | **121/121 pass**, exit 0 (`FINAL_AUDIT_2026-12-31.log`) |
| Offline / low-bandwidth | `scripts/low-bandwidth-check.mjs` (production build) | 9/9 pass; payload budgets met |
| Amharic portal chrome | HTTP check with `ee_lang=am` | Amharic sidebar, role, promo and offline page rendered |

Note on the full audit: 9 checks depend on the labelled development OTP demo (`contract OTP
issued (demo)` and the steps that follow it). On a production server those steps correctly return
503 fail-closed, so the full script must run against the dev server. The production build was
separately audited with the commission engine script and the offline check.

## 2. Commission engine audit — what was proved

The proposal (page 5) requires "automated milestone-based four-party commission splitting" together
with "reservation holding wallet, verified payments". The proposal gives no fixed percentages or
milestone allocation ratios. The implementation uses documented, tested rules:

- Default contract percentages total 100% (95/2/1/2 with a listing agent; 97/0/1/2 without).
  Shares are split in whole birr with largest-remainder rounding, so the parts equal the price exactly.
- Platform share is credited to the platform admin wallet. A buyer-agent share is split out when
  `contract.meta.buyerAgentId` names a registered agent; otherwise that share stays with the owner
  so no money is recorded as settled without a wallet credit.
- Project/off-plan unit contracts create one split on completion payment. Payouts release
  `floor(share × completed / total)` per construction milestone; the final milestone releases the
  whole remaining balance and marks the split settled. Non-project sale deals settle in one payout.
- Releases are capped by recorded received funds (`payment_amount_etb + reservation_etb` against
  the price). Completing more milestones cannot release more than the received proportion.
- Each release runs in one Postgres transaction with a per-split advisory lock and `FOR UPDATE`
  row locks. Credits, entry `paid_etb`, split status and wallet balance commit together.
- Simultaneous milestone updates (12 parallel PATCHes) paid the target once; no duplicate wallet
  credit reference existed.
- A milestone set back to a lower state claws back the excess from the party wallets. If a wallet
  cannot cover the clawback, the whole transaction rolls back, the milestone change returns 409 and
  the milestone stays unchanged.
- Admin `reverse` returns all released shares to the wallets, marks the split `reversed`, and no
  later milestone update credits it again. Deleting milestones after release is refused (409).
- Milestone update authorization: only the project developer or an admin. Commission create,
  settle and reverse: admin only (403 for other roles).
- Wallet payout is separated from wallet credit: a payout request reserves the amount in
  `pending_etb` and creates a `pending` `payout_request` ledger row. An admin must confirm the
  external transfer with a reference (`paid`) or reject it (`cancelled` with funds returned). No
  external payout is simulated.

### Honest limits of the commission engine

- **Contract completion payment is an internal recorded receipt, not a gateway-verified payment.**
  The buyer confirms `pay` with a payment method and the server records `payment_amount_etb`.
  Gateway verification exists for payment intents (Chapa, blocked on credentials), but contract
  payments are not yet linked to a verified gateway intent. Until that link exists, "verified
  received funds" means recorded ledger receipts. This is a genuine gap against "verified payments".
- **Buyer-agent identity is not captured by the standard reservation/contract UI.** The engine
  supports a buyer-agent party (tested with a four-party manual split), and a contract can carry
  `meta.buyerAgentId`, but the UI does not set it; the share otherwise stays with the owner.
- **Refunds/cancellations of paid deals have no dedicated UI flow.** The admin reversal endpoint and
  wallet clawback are tested; a buyer-facing cancellation/refund request flow is not built, and
  gateway refunds are blocked with the payment gateways.

## 3. Proposal completion (exact counts)

Full row-by-row matrix and formula: `documentation/PROPOSAL_COMPLIANCE_MATRIX.md`.

| Phase | In-scope rows | Implemented | Tested | Implementation % | Tested % |
| --- | --- | --- | --- | --- | --- |
| Phase 1 | 26 | 19 | 13 | 73.1% | 50.0% |
| Phase 2 | 20 | 14 | 7 | 70.0% | 35.0% |
| Phase 3 | 13 | 8 | 5 | 61.5% | 38.5% |
| **All phases** | **59** | **41** | **25** | **69.5%** | **42.4%** |

These are counts, not estimates. `OUT` rows are excluded. `PARTIAL`, `BLOCKED` and `EXTERNAL` rows
count as 0 for both percentages. "Implemented" = code exists. "Tested" = a passing automated or live
functional test in this repository covers it.

## 4. Open items before production cutover

### External credentials and accounts (cannot be closed by code)
1. Chapa merchant key + webhook secret → real checkout and verified contract payment link.
2. Telebirr, CBE Birr, SantimPay official specs and credentials → initialize/verify clients.
3. Sent.dm API key, webhook secret, sender and +251 coverage → live SMS/OTP.
4. Resend API key + verified sender domain → password reset and signing code email.
5. Production S3-compatible storage credentials.
6. Production Postgres/Neon URL and a restore drill from a backup branch.
7. Production host/domain, DNS, `APP_ORIGIN`, `CRON_SECRET`, `OTP_PEPPER`,
   `PAYMENT_CREDENTIALS_ENCRYPTION_KEY`.

### Mobile and store releases
8. Android release keystore, signed AAB, Play Console upload and device test.
9. iOS build on macOS/Xcode with Apple Developer account, TestFlight and device test.

### Authority and client sign-off
10. Carta registry API access and legal authority.
11. Client UAT with `UAT_TEST_CASES.md`, training with `TRAINING_GUIDE.md`, and signed approval per phase.
12. SLA ≥ 99.5% acceptance, production uptime monitor and status page.
13. Expanded-scope pricing and written confirmation that the tenant maintenance portal is out of scope.

### Internal follow-ups (code, not blocked)
14. Link contract completion payments to gateway-verified payment intents (after Chapa is live).
15. Localise remaining English copy in live panel bodies and page titles (portal chrome is localised).
16. Add buyer-agent and deal cancellation/refund UI flows.
17. Real browser service-worker offline navigation test on staging.
18. Replace the in-memory rate limiter with a shared store for multi-instance deployment.
19. Run the CI workflow for this commit and confirm it is green on GitHub.

## 5. Go-live gate

Cutover is approved only when:
- every external item in §4 is closed with a live sandbox/live test;
- `final-audit` and `commission-audit` pass against the staging deployment;
- the client signs the UAT acceptance sheet;
- rollback and backup restore are demonstrated on production.

Single consolidated external checklist with registration links, credentials, configuration and
owners: `documentation/EXTERNAL_INTEGRATIONS.md`.
