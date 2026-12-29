# EthioEstate — Uptime Monitoring & SLA Reporting

**Target:** ≥ 99.5% monthly uptime (proposal §06 — measurable SLAs).
**Built:** 29 December 2026.

## 1. Health endpoint

`GET /api/health` is a public, read-only probe. It checks the app and Postgres with a 3-second
timeout and returns JSON with no secrets or user data:

```json
{
  "status": "ok",
  "service": "ethioestate",
  "version": "dev",
  "checkedAt": "2026-12-29T17:00:00.000Z",
  "uptimeSec": 3600,
  "database": { "ok": true, "latencyMs": 12 }
}
```

| Condition | HTTP status | `status` |
| --- | --- | --- |
| App answers and `SELECT 1` succeeds | 200 | `ok` |
| Database does not answer within 3 s | 503 | `degraded` |

The route is `force-dynamic` and sends `Cache-Control: no-store`, so monitors never get a cached
answer. The version field shows the Vercel commit SHA prefix (`dev` locally).

## 2. Built-in probe

`.github/workflows/uptime.yml` runs every 10 minutes (and on manual dispatch). It calls
`$HEALTH_URL` (repository variable, default `https://ethioestate.vercel.app/api/health`) and
fails the job when the answer is not HTTP 200. GitHub keeps the run history, and a failed run
emails the repository admins.

To change the URL: **GitHub → Settings → Secrets and variables → Actions → Variables →
`HEALTH_URL`**.

This gives about 4,300 checks per month. A 99.5% target allows about 3.6 hours of downtime in a
30-day month.

## 3. External monitor (recommended)

For alerting when GitHub Actions is slow or delayed, add a free external monitor:

1. Create an HTTP(s) monitor for `https://<domain>/api/health`.
2. Check every 1–5 minutes, alert when the status is not 200.
3. Send alerts to the operations email or SMS.

Any monitor that accepts a URL works (UptimeRobot, Better Stack, Pingdom, Vercel Monitoring).
No credentials are needed because the endpoint is public and read-only.

## 4. Monthly report

At the end of each month, count checks and failures:

- **GitHub Actions:** number of failed `Uptime probe` runs ÷ total runs.
- **External monitor:** use the monthly uptime percentage from its report.

Keep the result in the project handover log. Do not claim 99.5% from a partial month; report the
measured figure with the sample size.

## 5. What this does not cover

- Checkout, calls (WebRTC/STUN/TURN) and uploads depend on third-party services and are not
  included in the health probe.
- A single-instance in-memory rate limiter is not shared across Vercel instances (see
  `PROJECT_STATUS.md` §6).
- Database backups and restore drills are documented in `DEPLOYMENT_GUIDE.md`; a restore drill
  record is still pending client sign-off.
